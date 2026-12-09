"""Deterministic MemoryBank-style time decay for Graphiti facts."""

from __future__ import annotations

import math
from datetime import datetime, timezone
from typing import Any, Literal

from graphiti_core.edges import EntityEdge

MemoryType = Literal[
    'session',
    'temporary_tool_output',
    'bug_hypothesis',
    'procedure',
    'project_config',
    'entity_fact',
    'bug_root_cause',
    'decision',
    'preference',
]

MEMORY_TYPES: set[str] = {
    'session',
    'temporary_tool_output',
    'bug_hypothesis',
    'procedure',
    'project_config',
    'entity_fact',
    'bug_root_cause',
    'decision',
    'preference',
}

DEFAULT_MEMORY_TYPE: MemoryType = 'entity_fact'

BASE_STRENGTH_DAYS: dict[MemoryType, float] = {
    'session': 0.25,
    'temporary_tool_output': 1,
    'bug_hypothesis': 2,
    'procedure': 90,
    'project_config': 120,
    'entity_fact': 180,
    'bug_root_cause': 180,
    'decision': 365,
    'preference': 365,
}

PLATEAU_DAYS: dict[MemoryType, float] = {
    'session': 0,
    'temporary_tool_output': 0,
    'bug_hypothesis': 0,
    'procedure': 14,
    'project_config': 30,
    'entity_fact': 30,
    'bug_root_cause': 30,
    'decision': 90,
    'preference': 90,
}

RETENTION_FLOOR: dict[MemoryType, float] = {
    'session': 0,
    'temporary_tool_output': 0,
    'bug_hypothesis': 0,
    'procedure': 0.15,
    'project_config': 0.15,
    'entity_fact': 0.10,
    'bug_root_cause': 0.20,
    'decision': 0.30,
    'preference': 0.30,
}


def normalize_memory_type(memory_type: str | None) -> MemoryType:
    if memory_type == 'temporary':
        return 'temporary_tool_output'
    if memory_type == 'user_profile':
        return 'preference'
    if memory_type in MEMORY_TYPES:
        return memory_type  # type: ignore[return-value]
    return DEFAULT_MEMORY_TYPE


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def coerce_aware(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def parse_datetime_attribute(value: Any) -> datetime | None:
    if isinstance(value, datetime):
        return coerce_aware(value)
    if isinstance(value, str) and value.strip():
        try:
            return coerce_aware(datetime.fromisoformat(value.replace('Z', '+00:00')))
        except ValueError:
            return None
    return None


def numeric_attribute(value: Any, default: float = 0) -> float:
    if isinstance(value, bool):
        return default
    if isinstance(value, int | float):
        return float(value)
    if isinstance(value, str):
        try:
            return float(value)
        except ValueError:
            return default
    return default


def is_hard_excluded(edge: EntityEdge, now: datetime) -> bool:
    current_time = coerce_aware(now)
    attributes = edge.attributes or {}
    expired_at = coerce_aware(edge.expired_at) if edge.expired_at else None
    invalid_at = coerce_aware(edge.invalid_at) if edge.invalid_at else None
    valid_at = coerce_aware(edge.valid_at) if edge.valid_at else None
    return bool(
        (expired_at and expired_at <= current_time)
        or (invalid_at and invalid_at <= current_time)
        or (valid_at and valid_at > current_time)
        or attributes.get('superseded_by')
    )


def retention_for_edge(edge: EntityEdge, now: datetime) -> float:
    attributes = edge.attributes or {}
    memory_type = normalize_memory_type(attributes.get('memory_type'))
    last_successful_use_at = parse_datetime_attribute(attributes.get('last_successful_use_at'))
    age_anchor = last_successful_use_at or edge.valid_at or edge.created_at
    age_days = max(0.0, (coerce_aware(now) - coerce_aware(age_anchor)).total_seconds() / 86400)
    effective_age_days = max(0.0, age_days - PLATEAU_DAYS[memory_type])
    successful_use_count = max(0.0, numeric_attribute(attributes.get('successful_use_count')))
    strength_days = BASE_STRENGTH_DAYS[memory_type] * (
        1 + 0.25 * math.log1p(successful_use_count)
    )
    raw_retention = math.exp(-effective_age_days / strength_days)
    floor = RETENTION_FLOOR[memory_type]
    return floor + (1 - floor) * raw_retention


def initial_memory_attributes(memory_type: str | None) -> dict[str, Any]:
    return {
        'memory_type': normalize_memory_type(memory_type),
        'successful_use_count': 0,
        'retrieval_count': 0,
    }


def graphiti_relevance_for_rank(rank: int, total: int) -> float:
    if total <= 1:
        return 1.0
    return 1.0 - (rank / total)
