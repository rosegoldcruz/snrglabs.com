import unittest
from dataclasses import replace
from types import SimpleNamespace
from unittest.mock import patch

from aeon_reference.module import MODULE, NOTE, NoteRequest
from jsonschema import ValidationError
from pydantic import ValidationError as InputError

from aeon_core.contracts import Registry


class ReferenceTests(unittest.TestCase):
    def test_unknown_contract_version_is_rejected(self):
        future = SimpleNamespace(MODULE=replace(MODULE, contract_version=2))
        with (
            patch("aeon_core.contracts.import_module", return_value=future),
            self.assertRaisesRegex(ValueError, "Unsupported Core module contract"),
        ):
            Registry(["future.module"])

    def test_operation_contract(self):
        operation = MODULE.operations[0]
        self.assertEqual(MODULE.identifier, "reference.v1")
        result = {
            "title": "Quarterly review",
            "summary": "Verify the configuration.",
            "category": "verification",
        }

        class FixtureExecution:
            def call_tool(self, messages):
                if messages[-1]["content"] != "Review core":
                    raise ValueError("Unexpected brief")
                return NOTE.invoke(result)

        actual = operation.run(NoteRequest(brief="Review core"), FixtureExecution())
        self.assertEqual(actual, {"format": "aeon.note.v1", **result})

    def test_rejects_invalid_inputs(self):
        with self.assertRaises(InputError):
            NoteRequest(brief=" ")
        with self.assertRaises(ValidationError):
            NOTE.invoke(
                {
                    "title": "Unexpected category",
                    "summary": "Invalid",
                    "category": "unknown",
                }
            )
