import asyncio
import json
import time
from typing import Annotated
from uuid import UUID

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.encoders import jsonable_encoder
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, ConfigDict, Field, ValidationError
from starlette.concurrency import run_in_threadpool

from aeon_core.auth import Authentication, InvalidToken, Principal
from aeon_core.config import load_catalog, load_module_paths, required_env
from aeon_core.contracts import JsonObject, Registry, Tier
from aeon_core.store import Store, StoreError


class Submission(BaseModel):
    model_config = ConfigDict(extra="forbid")
    module: str = Field(pattern=r"^[a-z][a-z0-9_-]*\.v[1-9][0-9]*$", max_length=64)
    operation: str = Field(pattern=r"^[a-z][a-z0-9_-]*$", max_length=64)
    tier: Tier = "routine"
    input: JsonObject


def create_app() -> FastAPI:
    auth = Authentication()
    store = Store(required_env("AEON_DATABASE_URL"))
    registry = Registry(load_module_paths())
    catalog = load_catalog()
    app = FastAPI(
        title="AEON Core",
        version="1.0.0",
        docs_url=None,
        redoc_url=None,
        openapi_url=None,
    )

    def identity(authorization: Annotated[str | None, Header()] = None) -> Principal:
        scheme, _, token = (authorization or "").partition(" ")
        if scheme.lower() == "bearer" and 0 < len(token) <= 8192:
            try:
                return auth.authenticate(token)
            except InvalidToken:
                pass
        raise HTTPException(
            401, "invalid_access_token", headers={"WWW-Authenticate": "Bearer"}
        )

    Auth = Annotated[Principal, Depends(identity)]

    @app.exception_handler(StoreError)
    async def store_error(_: Request, error: StoreError) -> JSONResponse:
        return JSONResponse({"detail": error.code}, status_code=error.status)

    @app.get("/healthz")
    def health() -> JSONResponse:
        ready = store.ready()
        return JSONResponse({"ready": ready}, status_code=200 if ready else 503)

    @app.post("/v1/tenants/{tenant}/jobs", status_code=202)
    async def submit(
        tenant: UUID,
        principal: Auth,
        request: Request,
        key: Annotated[
            str, Header(alias="Idempotency-Key", min_length=1, max_length=128)
        ],
    ) -> JsonObject:
        body = bytearray()
        async for chunk in request.stream():
            if len(body) + len(chunk) > 8192:
                raise HTTPException(413, "request_too_large")
            body.extend(chunk)
        try:
            data = Submission.model_validate_json(body)
        except ValidationError as exc:
            raise HTTPException(422, "invalid_job_request") from exc
        operation = registry.operations.get((data.module, data.operation))
        if operation is None:
            raise HTTPException(404, "operation_not_registered")
        model = catalog.choose(data.tier)
        if model is None:
            raise HTTPException(503, "model_tier_unconfigured")
        try:
            payload = operation.input_model.model_validate(data.input).model_dump(
                mode="json"
            )
        except ValidationError as exc:
            raise HTTPException(422, "invalid_module_input") from exc
        job = await run_in_threadpool(
            store.submit,
            tenant,
            principal.member_key,
            data.module,
            data.operation,
            data.tier,
            key,
            payload,
            operation.credits,
            model,
        )
        return {"id": str(job)}

    @app.get("/v1/tenants/{tenant}/jobs/{job}")
    def status(tenant: UUID, job: UUID, principal: Auth) -> JsonObject:
        return store.status(tenant, principal.member_key, job)

    @app.get("/v1/tenants/{tenant}/jobs/{job}/events")
    async def events(
        tenant: UUID,
        job: UUID,
        principal: Auth,
        request: Request,
        after: Annotated[int, Header(alias="Last-Event-ID", ge=0, le=2**63 - 1)] = 0,
    ):
        page, terminal = await run_in_threadpool(
            store.events, tenant, principal.member_key, job, after
        )

        async def stream():
            rows, done, cursor = page, terminal, after
            deadline = time.monotonic() + 60
            heartbeat = time.monotonic() + 10
            while time.monotonic() < deadline and time.time() < principal.expires_at:
                for row in rows:
                    cursor = row["id"]
                    data = json.dumps(jsonable_encoder(row), separators=(",", ":"))
                    yield f"id: {cursor}\nevent: {row['kind']}\ndata: {data}\n\n"
                if done or await request.is_disconnected():
                    return
                if len(rows) < 100:
                    await asyncio.sleep(1)
                if time.monotonic() >= heartbeat:
                    yield ": keep-alive\n\n"
                    heartbeat = time.monotonic() + 10
                try:
                    rows, done = await run_in_threadpool(
                        store.events, tenant, principal.member_key, job, cursor
                    )
                except StoreError:
                    return

        return StreamingResponse(
            stream(),
            media_type="text/event-stream",
            headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
        )

    @app.get("/v1/tenants/{tenant}/artifacts/{artifact}")
    def artifact(tenant: UUID, artifact: UUID, principal: Auth) -> JsonObject:
        return store.artifact(tenant, principal.member_key, artifact)

    @app.get("/v1/tenants/{tenant}/credits")
    def balance(tenant: UUID, principal: Auth) -> JsonObject:
        return store.balance(tenant, principal.member_key)

    return app
