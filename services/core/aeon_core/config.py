import json
import os
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, ConfigDict

from aeon_core.models import Model


def required_env(name: str) -> str:
    value = os.environ.get(name)
    if not value:
        raise ValueError(f"Missing configuration {name}")
    return value


class ModelCatalog(BaseModel):
    model_config = ConfigDict(extra="forbid")
    routine: Model
    advanced: Model | None = None

    def choose(self, tier: Literal["routine", "advanced"]) -> Model | None:
        return self.routine if tier == "routine" else self.advanced


def load_catalog() -> ModelCatalog:
    return ModelCatalog.model_validate_json(
        Path(required_env("AEON_MODELS_FILE")).read_text()
    )


def load_module_paths() -> list[str]:
    paths = json.loads(required_env("AEON_MODULES"))
    if (
        not isinstance(paths, list)
        or not paths
        or any(not isinstance(path, str) or not path for path in paths)
    ):
        raise ValueError(
            "AEON_MODULES must be a non-empty JSON array of installed module paths"
        )
    return paths
