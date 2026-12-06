# AEON Core reference module

The `reference.v1` module registers one operation, `note`. Its harness calls the Core model gateway, then returns the result of the allowlisted `create_note` tool. The job records one persistent JSON artifact and consumes one credit on success.

The operation accepts a `brief` of 1 to 800 characters. The artifact contains `format` (`aeon.note.v1`), `title`, `summary` and `category`. Valid categories are `maintenance`, `planning` and `verification`.

Run its tests independently from `services/core`:

```sh
PYTHONPATH=.:../../modules/reference uv run --frozen python -m unittest discover -s ../../modules/reference/tests -v
```
