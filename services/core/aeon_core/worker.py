import json
import logging
import signal
from threading import Event

import httpx
import psycopg
from jsonschema import ValidationError
from pydantic import ValidationError as InputError

from aeon_core.config import load_catalog, load_module_paths, required_env
from aeon_core.contracts import JsonObject, Operation, Registry
from aeon_core.models import (
    InvalidToolCall,
    Model,
    ModelGateway,
    ProviderFailure,
    parse_tool_call,
)
from aeon_core.store import Store

logger = logging.getLogger(__name__)


class ExecutionUnavailable(Exception):
    """The job has lost its lease or a provider call has already been dispatched."""


class JobExecution:
    def __init__(
        self,
        store: Store,
        gateway: ModelGateway,
        model: Model,
        operation: Operation,
        job: JsonObject,
    ):
        self.store = store
        self.gateway = gateway
        self.model = model
        self.operation = operation
        self.job = job
        self.called = False
        self.tool = None

    def call_tool(self, messages: list[dict[str, str]]) -> JsonObject:
        if (
            self.called
            or not 0 < len(messages) <= 8
            or sum(len(item["content"]) for item in messages) > 8192
        ):
            raise InvalidToolCall("execution_limits_exceeded")
        self.called = True
        if not self.store.begin_provider(self.job, self.model):
            raise ExecutionUnavailable()
        try:
            response = self.gateway.complete(self.model, messages, self.operation.tools)
        except ProviderFailure as exc:
            self.store.save_usage(
                self.job,
                exc.usage,
                "rejected" if exc.rejected else "unknown",
                exc.request_id,
            )
            raise
        if not self.store.save_usage(
            self.job, response.usage, "unknown", response.request_id
        ):
            raise ExecutionUnavailable()
        if response.usage is None:
            raise ProviderFailure("provider_usage_missing")
        tool, arguments = parse_tool_call(response.message, self.operation.tools)
        self.tool = tool.name
        return tool.invoke(arguments)


def execute(
    store: Store, registry: Registry, gateway: ModelGateway, job: JsonObject
) -> None:
    operation = registry.operations.get((job["module"], job["operation"]))
    if operation is None:
        store.finish(job, failure="operation_unavailable")
        return
    try:
        model = Model.model_validate(job["model_config"])
        model.credential()
        inputs = operation.input_model.model_validate(job["input"])
    except (InputError, OSError, ValueError):
        store.finish(job, failure="invalid_execution_configuration")
        return
    execution = JobExecution(store, gateway, model, operation, job)
    try:
        result = operation.run(inputs, execution)
        if (
            not isinstance(result, dict)
            or len(json.dumps(result, allow_nan=False).encode()) > 262144
        ):
            raise InvalidToolCall("invalid_artifact")
    except ProviderFailure as exc:
        store.finish(job, failure=exc.code)
        return
    except ExecutionUnavailable:
        return
    except (InvalidToolCall, ValidationError, ValueError, TypeError):
        store.finish(job, failure="invalid_tool_result")
        return
    store.finish(job, artifact=result, tool=execution.tool)


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s %(message)s")
    # Keep outbound paths and request identifiers out of routine logs.
    logging.getLogger("httpx").setLevel(logging.WARNING)
    catalog = load_catalog()
    for model in (catalog.routine, catalog.advanced):
        if model:
            model.credential()
    store = Store(required_env("AEON_DATABASE_URL"))
    registry = Registry(load_module_paths())
    stop = Event()
    signal.signal(signal.SIGTERM, lambda *_: stop.set())
    signal.signal(signal.SIGINT, lambda *_: stop.set())
    with httpx.Client(timeout=30, trust_env=False) as client:
        gateway = ModelGateway(client)
        while not stop.is_set():
            try:
                store.expire()
                job = store.claim()
                if job is None:
                    stop.wait(1)
                    continue
                try:
                    execute(store, registry, gateway, job)
                except psycopg.Error:
                    raise
                except Exception as exc:  # noqa: BLE001 - isolate failures in installed modules
                    logger.error(
                        "job=%s execution_error=%s", job["id"], type(exc).__name__
                    )
                    store.finish(job, failure="execution_error")
            except psycopg.Error as exc:
                logger.error("database_unavailable error=%s", type(exc).__name__)
                stop.wait(3)


if __name__ == "__main__":
    main()
