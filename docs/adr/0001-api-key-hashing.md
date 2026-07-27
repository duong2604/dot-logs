# ADR-0001: Hash API keys with HMAC-SHA256, not argon2

- Status: accepted
- Date: 2026-07-27

## Context

API keys authenticate every log-ingest request (potentially thousands per second). The
reference tutorial hashes API keys with argon2id.

Argon2 is a **password** hash: intentionally slow and memory-hard to resist brute force of
**low-entropy** human passwords. Our API-key secret is **32 random bytes (256-bit entropy)**
— brute force is infeasible regardless of hash speed. Running argon2 on the verification hot
path adds tens of milliseconds per cache miss, which is unacceptable for an ingest endpoint.

## Decision

Store `HMAC-SHA256(secret, pepper)`, where `pepper` is a server-side key from env/KMS (not in
the database). Verification recomputes the HMAC and compares in constant time. Fast row lookup
uses the non-secret `publicId` embedded in the key format `dl_<publicId>_<secret>`, backed by
a Redis + in-memory LRU cache for hot keys.

## Consequences

- (+) O(microsecond) verification — safe on the ingest hot path.
- (+) Still safe if the database leaks: the pepper is not stored there and the secret is
  high-entropy.
- (−) Pepper rotation needs a strategy — store a key-version alongside each hash so old and
  new peppers can coexist during rotation. (Design in Phase 5.)

## Alternatives considered

- **argon2id** — correct for passwords, wrong tool here; too slow on the hot path.
- **Plain SHA-256 (no pepper)** — cryptographically fine for high-entropy secrets, but a
  pepper adds cheap defense-in-depth if the DB leaks, so we keep it.
