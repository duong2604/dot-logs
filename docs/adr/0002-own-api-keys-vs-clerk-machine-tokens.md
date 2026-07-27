# ADR-0002: Own the API-key primitive instead of Clerk machine tokens

- Status: accepted
- Date: 2026-07-27

## Context

`@clerk/backend` v2 introduced machine authentication (token types `api_key`,
`machine_token`, `oauth_token`, alongside `session_token`) via
`authenticateRequest({ acceptsToken })`. We could offload API keys to Clerk.

However, the API key is the **core product primitive**: customers embed it in the Dot Logs
SDK to send logs. It is the entry point of the product's value, not a peripheral concern.

## Decision

Build and own API-key issuance and verification inside the `api-keys` bounded context. Use
Clerk only for **human** authentication (dashboard / landing).

## Consequences

- (+) No vendor lock on the product's core primitive; full control over key format, rotation,
  quotas, and revocation semantics.
- (+) Stronger portfolio signal — demonstrates security and design reasoning.
- (−) More code to build and maintain than using a managed feature.

## Alternatives considered

- **Clerk machine tokens** — less code, but couples the product's core primitive to the auth
  vendor and constrains key format and rotation control.
