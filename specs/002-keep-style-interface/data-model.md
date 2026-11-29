# Data Model: Keep-Style Interface Refresh

**Feature**: `002-keep-style-interface`

**Date**: 2026-11-29

**Status**: No data model changes.

## Summary

This feature is a visual and layout refresh only. It introduces **no new entity, field, relationship, validation rule, state transition, storage key, or export field**. The canonical data model remains the one defined by feature 001:

- [Feature 001 data model](../001-personal-notes-app/data-model.md)

## Entities Used Without Change

| Entity | Source | Change in this feature |
|--------|--------|------------------------|
| `Note` | `data-model.md` (feature 001) | None. Title, content, color, flags, labels, and timestamps unchanged. |
| `Label` | `data-model.md` (feature 001) | None. Name, ID, created timestamp, and assignments unchanged. |
| `PersistedState` | `data-model.md` (feature 001) | None. Schema version and collections unchanged. |
| `Session` | `data-model.md` (feature 001) | None. Demo credential allowance unchanged. |
| `ExportDocument` | `data-model.md` (feature 001) | None. Export JSON shape unchanged. |
| `ViewState` | `data-model.md` (feature 001) | None. Search/color/label state unchanged. |
| `UiState` | `data-model.md` (feature 001) | None. Drawer and hover states are transient presentation state only and are not persisted. |

## Validation and Invariants

All validation rules and state invariants from feature 001 remain authoritative. The refresh MUST NOT:

- add or remove a note or label field;
- change title/content length limits;
- change palette identifiers or color semantics;
- change pin, archive, trash, restore, or delete transitions;
- change search scoping or ordering;
- change storage thresholds, migration, or export format.

## Visual-Only State

The new drawer and hover/focus action states are ephemeral presentation state. They are not persisted, serialized, exported, or included in any contract beyond [contracts/ui-contract.md](./contracts/ui-contract.md).
