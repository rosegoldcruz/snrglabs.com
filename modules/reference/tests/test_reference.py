import unittest

from aeon_reference.module import MODULE, NOTE, NoteRequest
from jsonschema import ValidationError
from pydantic import ValidationError as InputError


class ReferenceTests(unittest.TestCase):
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
