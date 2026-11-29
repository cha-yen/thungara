# Contributing to Thungara

Thank you for your interest in contributing to Thungara! We welcome community contributions, bug fixes, performance improvements, and documentation enhancements.

---

## 🏛️ Guiding Architectural Principles

Before contributing, please keep in mind our core engineering tenets:

1. **Zero External Dependencies:**
   - Both production and development tooling must maintain zero npm dependencies (`"dependencies": {}`, `"devDependencies": {}`).
   - We strictly rely on the standard Node.js runtime library (`fs`, `path`, `http`, `child_process`, etc.) and native browser Web APIs (`ServiceWorker`, `WebWorker`, `IndexedDB`, `CacheStorage`).
2. **Offline-First & Fast:**
   - Thungara is an offline-capable Progressive Web App (PWA). All assets and datasets are precached.
   - Search latency must remain sub-millisecond to under 15ms across 1,840+ songs.
3. **Rigorous Quality & Test Coverage:**
   - All tests in our automated test suites must pass 100% with zero regressions.
   - Precache assets must respect strict size budgets (`npm run audit:budget`).

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18.0.0 or higher.
- A modern web browser supporting ES6, Web Workers, and Service Workers (Chrome, Firefox, Safari, Edge).

### Running the Local Development Server

Start the zero-dependency local development server:

```bash
npm start
```

By default, the server listens at:
- **Application URL:** [http://localhost:8765/](http://localhost:8765/)
- **Direct App Path:** [http://localhost:8765/app/index.html](http://localhost:8765/app/index.html)
- **Browser Test Runner:** [http://localhost:8765/tests/test_runner.html](http://localhost:8765/tests/test_runner.html)

You can customize the port and host via environment variables:
```bash
PORT=3000 HOST=127.0.0.1 npm start
```

---

## 🧪 Testing & Verification

Every contribution must pass our automated quality gates before merging:

```bash
# Run the complete test suite (8 suites, 520+ assertions)
npm test

# Run the asset size budget guard
npm run audit:budget

# Run security header audits
npm run audit:security

# Run the search benchmark & latency SLA verification
npm run bench
```

### Test Suites Included in `npm test`:
1. **ESLint / V8 Syntax Linter** (`tests/lint.js`)
2. **Data Integrity & Schema Audit** (`tests/audit_data.js`)
3. **PWA Manifest & Service Worker Audit** (`tests/audit_pwa.js`)
4. **WCAG Accessibility & Semantic HTML Audit** (`tests/audit_a11y.js`)
5. **Security & Content Security Policy Audit** (`tests/audit_security.js`)
6. **Search Engine Benchmark & Verification** (`tests/test_search.js`)
7. **End-to-End System & Regression Test** (`tests/test_full_system.js`)
8. **Asset Size Budget & Performance Guard** (`tests/audit_budget.js`)

---

## 🌿 Git Branching Strategy

We follow a structured branch workflow:

- `main`: Production release branch. Contains tagged, release-ready code.
- `dev`: Active integration and staging branch.
- Feature / Bugfix branches: Created from `dev` using the following naming conventions:
  - `feat/<short-description>` (e.g., `feat/budget-server-and-community`)
  - `fix/<short-description>` (e.g., `fix/search-diacritics`)
  - `refactor/<short-description>`
  - `docs/<short-description>`

### Merge Strategy
- All merges into `dev` and `main` must use `--no-ff` (no fast-forward) to preserve clear commit history.

---

## 📝 Commit Message Guidelines

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <short description>
```

### Allowed Types:
- `feat`: A new feature or capability.
- `fix`: A bug fix.
- `perf`: A code change that improves performance.
- `test`: Adding missing tests or correcting existing tests.
- `refactor`: A code change that neither fixes a bug nor adds a feature.
- `docs`: Documentation-only changes.
- `ci`: Changes to CI configuration files and scripts.
- `chore`: Other changes that do not modify `src` or test files.

### Example:
```bash
git commit -m "feat(server): add zero-dependency local development server"
```

---

## 🛡️ Security Vulnerabilities

Please do not report security vulnerabilities via public GitHub issues. Refer to our [SECURITY.md](SECURITY.md) for responsible disclosure instructions.
