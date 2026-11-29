# Security Policy

## 🛡️ Supported Versions

We provide security updates and patches for the current release stream:

| Version | Supported          |
| ------- | ------------------ |
| 1.70.x  | :white_check_mark: |
| < 1.70  | :x:                |

---

## 🔒 Security Architecture & Guardrails

Thungara is architected with defense-in-depth principles:

1. **Zero Supply Chain Risk:**
   - Zero external npm runtime dependencies (`dependencies: {}`) and zero development dependencies (`devDependencies: {}`).
   - Eliminates automated package compromise vectors, malicious package injections, and unmaintained dependency rot.

2. **Strict Content Security Policy (CSP):**
   - Configured in `app/index.html` and enforced via `vercel.json` and `server.js`.
   - Prevents unauthorized external script injection, clickjacking (`X-Frame-Options: DENY`), and MIME sniffing (`X-Content-Type-Options: nosniff`).

3. **Client-Side Data Isolation:**
   - Thungara operates entirely on the client side using Service Workers, Cache API, and Web Workers.
   - No user credentials, authentication tokens, or personal identifiers are stored or transmitted.

4. **Continuous Automated Security Audits:**
   - Every commit and pull request runs automated security checks via `tests/audit_security.js` and `tests/audit_budget.js` in GitHub Actions.

---

## 🚨 Reporting a Vulnerability

If you discover a security vulnerability within Thungara, please follow responsible disclosure guidelines:

1. **Do not create a public GitHub issue.**
2. Send an email to the project maintainers or file a [Private Vulnerability Report](https://github.com/pramote-dev/thungara/security/advisories/new) via GitHub Security Advisories.
3. Include the following details in your report:
   - A description of the vulnerability and its potential impact.
   - Detailed steps to reproduce or a Proof of Concept (PoC).
   - Any proposed remediation or patch.

### Our Commitment
- We will acknowledge receipt of your report within **48 hours**.
- We will provide regular updates regarding our investigation and remediation timeline.
- Once fixed, a security advisory and patched release will be published promptly with appropriate credit to the reporter.
