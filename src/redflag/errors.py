"""Errors for the local RED FLAG apparatus."""

from __future__ import annotations


class RedFlagError(Exception):
    """Base error. Callers should catch a specific subclass."""


class SourceMissing(RedFlagError):
    """A live session was requested without a local framework file."""


class FrameworkInvalid(RedFlagError):
    """The local framework file does not match the apparatus schema."""


class CatalogError(RedFlagError):
    """An airframe or job id is not in the training catalog."""
