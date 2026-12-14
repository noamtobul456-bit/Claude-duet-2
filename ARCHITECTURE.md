# Architecture

## System shape
The desktop (Tauri) and mobile (Expo) clients are thin clients over a Fastify API. Shared contracts keep request/event payloads consistent. The agent package separates model-provider behavior from orchestration; offline mode is deterministic and safe for demos.

## Agent lifecycle
1. A user message or scheduled trigger creates a durable task record.
2. The orchestrator streams progress events to clients using SSE.
3. Tool/action proposals are normalized into typed action envelopes.
4. Policy evaluation either hard-blocks, allows a safe internal operation, or creates a pending approval.
5. Only an explicit approval endpoint can transition a pending proposal to approved. The starter intentionally does not implement external side effects.

## Persistence
Prisma targets PostgreSQL for cloud deployment. SQLite is supported by switching the datasource provider and URL, but schema/migration generation must be rerun for that provider. Local-first sync is represented by stable IDs and version fields; conflict resolution and encrypted offline storage remain deployment work.

## Connector strategy
Each provider implements a common connector contract. The included simulators return realistic mock events and never access external accounts. Live integrations need provider-specific OAuth scopes, PKCE/state validation, token encryption, webhook signature verification, replay protection, and tenant-aware credential storage.

## Background work
A production queue should use a durable broker (e.g. Redis + BullMQ or a managed queue), idempotency keys, lease renewal, retry policies, dead-letter queues, and worker isolation. The starter exposes a scheduler abstraction and API job model; it does not claim to provide a continuously running managed daemon.

## Guardrails
The policy package has immutable hard-block categories for securities trades and direct bank-to-bank ACH/wire transfers. All external or irreversible actions require a human approval. Approval records include a payload snapshot and audit events. Do not weaken these checks in client code; enforce them server-side and add database-level audit retention controls in production.
