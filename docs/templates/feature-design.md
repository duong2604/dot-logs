# Template: Feature Design

> Status: Accepted
> Last updated: 2026-07-28 · Owner: Danny · Reviewers: — · Related: [agent-workflow](../engineering/agent-workflow.md)

Copy this for a new feature/task design — this is what the [review gate](../engineering/agent-workflow.md#3-review-gate)
plan gets written up as before implementation starts.

---

# <Feature name>

> Status: Proposed
> Last updated: YYYY-MM-DD · Owner: Danny · Reviewers: — · Related: <ADR/flow/context links>

## Goals

What this feature must achieve. Be specific and falsifiable.

## Non-goals

What's explicitly out of scope, so scope creep has something to point at.

## Design

The approach: affected bounded context(s)/layer(s), new ports/aggregates/value objects,
API surface changes, data model changes. Link a Mermaid diagram if it clarifies more than
prose would.

## Blast radius / impact

- **Files touched:** real paths.
- **Irreversible actions:** migrations, deploys, key rotations, anything that can't be
  trivially undone.
- **What could break:** other contexts, existing routes, CI.

## Test plan

How this gets verified — unit tests (domain/application), integration, manual smoke
test. Note if something genuinely can't be tested and why.

## Docs impact

Which docs from the [Documentation DoD](../engineering/documentation-standard.md#documentation-definition-of-done)
this change touches, and whether they're updated in this same change.
