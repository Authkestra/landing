export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ_ITEMS: ReadonlyArray<FaqItem> = [
  {
    q: 'How does authkestra-mcp keep AI agents from misusing tools?',
    a: 'Every MCP tool is placed in one of three tiers: Public, Scoped (OAuth 2.1 bearer token with RFC 9728 discovery and optional DPoP or mTLS binding), or HumanApproved (single-use WebAuthn passkey or TOTP step-up). DownstreamTokenBroker and EncryptedKvTokenVault encrypt third-party API credentials with AES-256-GCM so raw secrets stay out of the LLM context window.',
  },
  {
    q: 'How does Authkestra prevent agents from tampering with approved arguments?',
    a: 'Step-up approval canonicalizes the tool arguments with RFC 8785 JSON Canonicalization Scheme (JCS) and computes a lowercase SHA-256 digest over session_id:tool_name:jcs_arguments:expires_at. Approval mints a single-use execution token consumed via AtomicConsume. If an agent alters any value before execution, the recomputed digest mismatches and the server returns JSON-RPC error -32003 (ParameterMismatch).',
  },
  {
    q: 'What is Re-Proof Gating and why does enrolment require it?',
    a: 'A stolen active session cookie normally lets an attacker register a new passkey or TOTP factor and lock out the real user. TotpAuthMethod::register_totp, WebAuthnAuthMethod::start_register, and RecoveryCodeAuthMethod::generate require a caller identity paired with &ReproofRequirement so enrolment checks a fresh primary factor before adding a credential.',
  },
  {
    q: 'When should I embed Authkestra vs. running Keycloak, Ory, or Zitadel?',
    a: 'Embed Authkestra in Rust APIs, web apps, and MCP servers when you want OAuth 2.1, Passkeys, Cedar policy, and tool guards running in-process without a sidecar cluster. Run Keycloak, Zitadel, or Ory if you need a turnkey admin console, SAML 2.0 federation, or workforce SSO across multiple languages. You can connect Authkestra to any of them over OIDC.',
  },
  {
    q: 'How does stateless OAuth work, and which frameworks and databases are supported?',
    a: 'OAuth state and PKCE code verifiers live inside AES-256-GCM encrypted cookies (__Host-authkestra_state), decrypted in memory on callback so horizontal scaling needs no session database. The engine core has zero framework dependencies, with first-party adapters for Axum (authkestra-axum) and Actix-web (authkestra-actix). Built-in stores cover Memory, Redis, PostgreSQL, MySQL, and SQLite via SqlxOpStore, alongside open traits for custom backends.',
  },
];
