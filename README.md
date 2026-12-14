# Connector adapters

`SandboxConnector` is a local simulator for Gmail, Slack, Google Calendar, Stripe, QuickBooks, Gusto, HubSpot, DocuSign, Canva, and Shopify. It is intentionally non-networked.

For a real adapter, implement OAuth 2.0 Authorization Code + PKCE, strict redirect URI allowlists, encrypted refresh-token storage, least-privilege scopes, webhook signature validation, replay protection, and per-tenant rate limits. Never store access tokens in client apps.
