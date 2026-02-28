# Security

## Reporting Vulnerabilities

Please report vulnerabilities privately by opening a private security advisory in your repository host or by contacting the maintainer directly before public disclosure.

## Token Handling

- API tokens are only used in the `Authorization` header.
- Hooks and observability events receive sanitized headers with authorization redacted.
- Tokens are never persisted by the SDK.

## Cache Safety

- Cache stores response payloads only for successful idempotent GET operations.
- Error responses are never cached.
- Cache keys do not include token values.

## Recommended Practices

- Use environment variables or a secret manager for API tokens.
- Rotate tokens periodically.
- Restrict token scope in the Brawl Stars developer portal.
- Do not commit example tokens or credentials in source control.
- Run local secret scans before pushing:
  - `npm run scan:secrets`
  - `rg -n --ignore-case \"(api[_-]?key|token|secret|bearer\\s+[a-z0-9_-]{20,})\" .`
  - replace real values with fixtures in tests and docs.

## Dependency Hygiene

- Runtime dependencies are intentionally kept at zero.
- Run `npm run audit:prod` regularly.
- Use `npm run audit:fix` for non-breaking automated remediation.
- Dependabot configuration is provided to keep toolchain dependencies updated.
