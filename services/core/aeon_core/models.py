import json
import os
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Literal

import httpx
from pydantic import BaseModel, ConfigDict, Field, field_validator

from aeon_core.contracts import JsonObject, Tool


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid")
    provider: str = Field(pattern=r"^[a-z][a-z0-9_-]+$")
    model: str = Field(min_length=1, max_length=128)
    endpoint: str
    credential_env: str | None = Field(default=None, pattern=r"^[A-Z][A-Z0-9_]+$")
    input_nanos_per_token: int = Field(ge=0)
    output_nanos_per_token: int = Field(ge=0)
    cached_input_nanos_per_token: int | None = Field(default=None, ge=0)
    completion_limit_parameter: Literal["max_tokens", "max_completion_tokens"] = (
        "max_tokens"
    )
    thinking: Literal["enabled", "disabled"] | None = None

    @field_validator("endpoint")
    @classmethod
    def validate_endpoint(cls, value: str) -> str:
        url = httpx.URL(value)
        if (
            url.scheme != "https"
            and not (
                url.scheme == "http" and url.host in {"127.0.0.1", "::1", "localhost"}
            )
        ) or not url.host:
            raise ValueError("Provider endpoint requires HTTPS or loopback HTTP")
        if (
            url.userinfo
            or url.query
            or url.fragment
            or not url.path.endswith("/chat/completions")
        ):
            raise ValueError(
                "Expected a chat completions endpoint without credentials, query or fragment"
            )
        return str(url)

    def credential(self) -> str | None:
        if self.credential_env is None:
            return None
        credentials_dir = os.getenv("CREDENTIALS_DIRECTORY")
        token = (
            (Path(credentials_dir) / self.credential_env).read_text().strip()
            if credentials_dir
            else os.getenv(self.credential_env)
        )
        if not token:
            raise ValueError(f"Missing provider credential {self.credential_env}")
        return token


@dataclass(frozen=True)
class Usage:
    input_tokens: int
    output_tokens: int
    cached_tokens: int
    estimate_usd_nanos: int
    latency_ms: int
    request_id: str | None


@dataclass(frozen=True)
class Completion:
    message: JsonObject
    usage: Usage | None
    request_id: str | None = None


class ProviderFailure(Exception):
    def __init__(
        self,
        code: str,
        *,
        rejected: bool = False,
        usage: Usage | None = None,
        request_id: str | None = None,
    ):
        super().__init__(code)
        self.code = code
        self.rejected = rejected
        self.usage = usage
        self.request_id = request_id


class InvalidToolCall(Exception):
    pass


def parse_tool_call(
    message: JsonObject, tools: tuple[Tool, ...]
) -> tuple[Tool, JsonObject]:
    calls = message.get("tool_calls")
    if not isinstance(calls, list) or len(calls) != 1:
        raise InvalidToolCall("expected_one_tool_call")
    try:
        if calls[0]["type"] != "function":
            raise InvalidToolCall("invalid_tool_type")
        function = calls[0]["function"]
        tool = next(item for item in tools if item.name == function["name"])
        arguments = json.loads(function["arguments"])
    except (KeyError, TypeError, StopIteration, ValueError) as exc:
        raise InvalidToolCall("invalid_tool_call") from exc
    if not isinstance(arguments, dict):
        raise InvalidToolCall("invalid_tool_arguments")
    return tool, arguments


def measure_usage(
    model: Model, body: JsonObject, latency: int, request_id: str | None
) -> Usage | None:
    usage = body.get("usage")
    if not isinstance(usage, dict):
        return None
    input_tokens = usage.get("prompt_tokens")
    output_tokens = usage.get("completion_tokens")
    details = usage.get("prompt_tokens_details") or {}
    cached = usage.get("prompt_cache_hit_tokens")
    if cached is None:
        cached = details.get("cached_tokens", 0) if isinstance(details, dict) else 0
    if any(
        type(value) is not int or not 0 <= value <= 10_000_000
        for value in (input_tokens, output_tokens, cached)
    ):
        return None
    if cached > input_tokens:
        return None
    cache_rate = model.cached_input_nanos_per_token
    if cache_rate is None:
        cache_rate = model.input_nanos_per_token
    cost = (
        (input_tokens - cached) * model.input_nanos_per_token
        + cached * cache_rate
        + output_tokens * model.output_nanos_per_token
    )
    return Usage(
        input_tokens,
        output_tokens,
        cached,
        cost,
        latency,
        request_id,
    )


class ModelGateway:
    def __init__(self, client: httpx.Client):
        self.client = client

    def complete(
        self, model: Model, messages: list[dict[str, str]], tools: tuple[Tool, ...]
    ) -> Completion:
        token = model.credential()
        headers = {"Authorization": f"Bearer {token}"} if token else {}
        payload = {
            "model": model.model,
            "messages": messages,
            "tools": [tool.definition() for tool in tools],
            "tool_choice": "auto",
            model.completion_limit_parameter: 512,
        }
        if model.thinking is not None:
            payload["thinking"] = {"type": model.thinking}
        start = time.monotonic()
        try:
            response = self.client.post(model.endpoint, headers=headers, json=payload)
        except httpx.HTTPError as exc:
            raise ProviderFailure("provider_transport") from exc
        latency = round((time.monotonic() - start) * 1000)
        header_id = response.headers.get("x-request-id") or response.headers.get(
            "request-id"
        )
        try:
            body = response.json()
        except ValueError as exc:
            if response.is_success:
                raise ProviderFailure(
                    "provider_invalid_json",
                    request_id=header_id[:200] if header_id else None,
                ) from exc
            body = None
        body_id = body.get("id") if isinstance(body, dict) else None
        request_id = body_id if isinstance(body_id, str) and body_id else header_id
        request_id = request_id[:200] if request_id else None
        usage = (
            measure_usage(model, body, latency, request_id)
            if isinstance(body, dict)
            else None
        )
        if not response.is_success:
            rejected = response.status_code in {400, 401, 402, 403, 404, 422, 429}
            raise ProviderFailure(
                f"provider_http_{response.status_code}",
                rejected=rejected,
                usage=usage,
                request_id=request_id,
            )
        if not isinstance(body, dict):
            raise ProviderFailure("provider_invalid_response", request_id=request_id)
        try:
            message = body["choices"][0]["message"]
        except (KeyError, IndexError, TypeError):
            message = {}
        return Completion(
            message if isinstance(message, dict) else {}, usage, request_id
        )
