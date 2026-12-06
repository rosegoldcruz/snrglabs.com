import hashlib
import json
import os
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import urlsplit

import jwt
from jwt.exceptions import PyJWTError

from aeon_core.config import required_env


@dataclass(frozen=True)
class Principal:
    member_key: str
    expires_at: int


class InvalidToken(Exception):
    pass


def member_key(issuer: str, subject: str) -> str:
    return hashlib.sha256(json.dumps([issuer, subject]).encode()).hexdigest()


class Authentication:
    def __init__(self) -> None:
        self.issuer = required_env("AEON_AUTH_ISSUER")
        self.audience = required_env("AEON_AUTH_AUDIENCE")
        jwks_url = os.getenv("AEON_AUTH_JWKS_URL")
        jwks_file = os.getenv("AEON_AUTH_JWKS_FILE")
        if bool(jwks_url) == bool(jwks_file):
            raise ValueError(
                "Set exactly one AEON_AUTH_JWKS_URL or AEON_AUTH_JWKS_FILE"
            )
        if jwks_url:
            parsed = urlsplit(jwks_url)
            if (
                parsed.scheme != "https"
                or not parsed.hostname
                or parsed.username
                or parsed.password
                or parsed.query
                or parsed.fragment
            ):
                raise ValueError(
                    "AEON_AUTH_JWKS_URL must be HTTPS without credentials, query or fragment"
                )
            self.remote = jwt.PyJWKClient(jwks_url, timeout=4, lifespan=300)
            self.local = None
        else:
            self.remote = None
            self.local = jwt.PyJWKSet.from_json(Path(jwks_file).read_text())

    def authenticate(self, token: str) -> Principal:
        try:
            header = jwt.get_unverified_header(token)
            kid = header.get("kid")
            if header.get("alg") != "RS256" or not isinstance(kid, str) or not kid:
                raise InvalidToken()
            if self.remote:
                key = self.remote.get_signing_key(kid)
            else:
                key = self.local[kid]
            if key.algorithm_name != "RS256" or key.public_key_use not in (None, "sig"):
                raise InvalidToken()
            claims = jwt.decode(
                token,
                key.key,
                algorithms=["RS256"],
                audience=self.audience,
                issuer=self.issuer,
                options={"require": ["exp", "iat", "iss", "aud", "sub"]},
            )
            if not 0 < len(claims["sub"]) <= 255:
                raise InvalidToken()
            return Principal(member_key(self.issuer, claims["sub"]), int(claims["exp"]))
        except (PyJWTError, KeyError, TypeError, ValueError, OverflowError) as exc:
            raise InvalidToken() from exc
