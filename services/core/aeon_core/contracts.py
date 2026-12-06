from collections.abc import Callable
from dataclasses import dataclass
from importlib import import_module
from typing import Any, Literal, Protocol

from jsonschema import Draft202012Validator
from pydantic import BaseModel

JsonObject = dict[str, Any]
Tier = Literal["routine", "advanced"]
MODULE_CONTRACT_VERSION = 1


@dataclass(frozen=True)
class Tool:
    name: str
    description: str
    parameters: JsonObject
    execute: Callable[[JsonObject], JsonObject]

    def definition(self) -> JsonObject:
        return {
            "type": "function",
            "function": {
                "name": self.name,
                "description": self.description,
                "parameters": self.parameters,
            },
        }

    def invoke(self, arguments: JsonObject) -> JsonObject:
        Draft202012Validator(self.parameters).validate(arguments)
        return self.execute(arguments)


class Execution(Protocol):
    def call_tool(self, messages: list[dict[str, str]]) -> JsonObject: ...


@dataclass(frozen=True)
class Operation:
    name: str
    input_model: type[BaseModel]
    tools: tuple[Tool, ...]
    run: Callable[[BaseModel, Execution], JsonObject]
    credits: int


@dataclass(frozen=True)
class Module:
    name: str
    version: int
    operations: tuple[Operation, ...]
    contract_version: int = MODULE_CONTRACT_VERSION

    @property
    def identifier(self) -> str:
        return f"{self.name}.v{self.version}"


class Registry:
    def __init__(self, module_paths: list[str]):
        self.operations: dict[tuple[str, str], Operation] = {}
        for path in module_paths:
            module: Module = import_module(path).MODULE
            if module.contract_version != MODULE_CONTRACT_VERSION:
                raise ValueError(
                    f"Unsupported Core module contract for {module.identifier}"
                )
            for operation in module.operations:
                key = (module.identifier, operation.name)
                names = {tool.name for tool in operation.tools}
                if (
                    key in self.operations
                    or not names
                    or len(names) != len(operation.tools)
                ):
                    raise ValueError(f"Duplicate operation or invalid tools for {key}")
                if operation.credits <= 0:
                    raise ValueError(f"Invalid credit price for {key}")
                for tool in operation.tools:
                    Draft202012Validator.check_schema(tool.parameters)
                self.operations[key] = operation
