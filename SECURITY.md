# Security checklist before production

- Complete STRIDE threat model and independent penetration test.
- Add authentication (OIDC), MFA, tenant isolation, RBAC and session revocation.
- Encrypt OAuth tokens and sensitive memory at rest with managed KMS; rotate keys.
- Validate OAuth state/PKCE and webhook signatures; prevent replay and SSRF.
- Run browser/tool workloads in ephemeral isolated containers with egress allowlists, CPU/memory/time quotas, and artifact scanning.
- Add queue idempotency, retry/backoff, dead-letter queues, durable leases and cancellation.
- Add append-only tamper-evident audit storage and retention policy.
- Configure APNs/FCM, desktop notification permissions and background execution per OS.
- Add consent, data export/deletion, retention controls and privacy review.
- Keep the server-side immutable hard-block policy and test it in CI.
