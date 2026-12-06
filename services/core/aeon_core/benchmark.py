"""Measure the reference operation against candidate models without writing jobs."""

import argparse
import json
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import httpx
from aeon_reference.module import note_messages
from jsonschema import ValidationError

from aeon_core.config import load_module_paths
from aeon_core.contracts import Operation, Registry
from aeon_core.models import (
    InvalidToolCall,
    Model,
    ModelGateway,
    ProviderFailure,
    parse_tool_call,
)

CASES = (
    (
        "Use title COOLING-27, category maintenance, and summary exactly Replace the north fan.",
        {
            "title": "COOLING-27",
            "category": "maintenance",
            "summary": "Replace the north fan.",
        },
    ),
    (
        "Save a verification note. Title P-013. Summary exactly Counted 17 squares, with zero missing.",
        {
            "title": "P-013",
            "category": "verification",
            "summary": "Counted 17 squares, with zero missing.",
        },
    ),
    (
        "Category planning. Use title Q4 outline. Copy this summary exactly: Keep phase 2 distinct from phase 3.",
        {
            "title": "Q4 outline",
            "category": "planning",
            "summary": "Keep phase 2 distinct from phase 3.",
        },
    ),
)


def run_model(model: Model, operation: Operation) -> dict:
    results = []
    with httpx.Client(timeout=30, trust_env=False) as client:
        gateway = ModelGateway(client)
        for number, (prompt, expected) in enumerate(CASES, 1):
            started = time.monotonic()
            result = {
                "case": number,
                "tool_selected": False,
                "schema_valid": False,
                "exact": False,
                "estimated_cost_usd_nanos": None,
            }
            try:
                inputs = operation.input_model.model_validate({"brief": prompt})
                response = gateway.complete(
                    model, note_messages(inputs), operation.tools
                )
                if response.usage:
                    result["estimated_cost_usd_nanos"] = (
                        response.usage.estimate_usd_nanos
                    )
                tool, arguments = parse_tool_call(response.message, operation.tools)
                result["tool_selected"] = True
                tool.invoke(arguments)
                result["schema_valid"] = True
                result["exact"] = arguments == expected
            except (ProviderFailure, InvalidToolCall, ValidationError) as exc:
                result["error"] = (
                    exc.code if isinstance(exc, ProviderFailure) else type(exc).__name__
                )
            result["latency_ms"] = round((time.monotonic() - started) * 1000)
            results.append(result)
    return {"provider": model.provider, "model": model.model, "runs": results}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "candidates", type=Path, help="JSON array of provider model configurations"
    )
    args = parser.parse_args()
    models = [
        Model.model_validate(item) for item in json.loads(args.candidates.read_text())
    ]
    for model in models:
        model.credential()
    operation = Registry(load_module_paths()).operations[("reference.v1", "note")]
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(lambda model: run_model(model, operation), models))
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
