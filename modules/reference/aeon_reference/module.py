from pydantic import BaseModel, ConfigDict, Field

from aeon_core.contracts import Execution, JsonObject, Module, Operation, Tool


class NoteRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    brief: str = Field(min_length=1, max_length=800)


def create_note(arguments: JsonObject) -> JsonObject:
    return {"format": "aeon.note.v1", **arguments}


def note_messages(data: BaseModel) -> list[dict[str, str]]:
    brief = NoteRequest.model_validate(data.model_dump()).brief
    return [
        {
            "role": "system",
            "content": "Turn the brief into one note using a tool. Preserve exact values when specified.",
        },
        {"role": "user", "content": brief},
    ]


def run_note(data: BaseModel, execution: Execution) -> JsonObject:
    return execution.call_tool(note_messages(data))


NOTE = Tool(
    name="create_note",
    description="Store a concise note with a title, summary, and category.",
    parameters={
        "type": "object",
        "properties": {
            "title": {"type": "string", "minLength": 1, "maxLength": 80},
            "summary": {"type": "string", "minLength": 1, "maxLength": 240},
            "category": {
                "type": "string",
                "enum": ["maintenance", "planning", "verification"],
            },
        },
        "required": ["title", "summary", "category"],
        "additionalProperties": False,
    },
    execute=create_note,
)

MODULE = Module(
    "reference", 1, (Operation("note", NoteRequest, (NOTE,), run_note, credits=1),)
)
