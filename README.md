# OSSFlow 🌊

**Make Open Source Contributions Flow.**

OSSFlow is an open-source GitHub automation platform designed to help maintainers manage issues, pull requests, first-time contributors, and community health effortlessly.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-green)](https://nodejs.org/)

---

## ✨ Key Features

1. **Good First Issue Classifier (`@ossflow/core`)**: Automatically analyzes incoming issues (typos, documentation, tests, small bug fixes) and recommends labels such as `good first issue` and `help wanted` along with difficulty estimation.
2. **Contributor Onboarding**: Detects first-time contributors on PR creation and posts a friendly, customizable welcome checklist.
3. **Stale Issue & PR Manager**: Identifies inactive issues (default: 30+ days), PRs awaiting review (default: 14+ days), and unassigned issues with safe, non-destructive nudges (auto-close disabled by default).
4. **Contributor Analytics**: Tracks new contributors, time-to-first-merge, merged PRs per contributor, review response times, and external contributor ratios.
5. **Project Health Report**: Generates actionable Markdown health reports evaluating issue velocity, PR bottlenecks, and maintainer responsiveness.

---

## 🏗 Architecture & Directory Structure

```text
ossflow/
├── apps/
│   ├── github-app/       # Probot / Octokit GitHub App server
│   └── dashboard/        # Next.js Web Dashboard (Scaffolded for v1.0.0)
├── packages/
│   ├── core/             # Core classification, onboarding, stale, analytics & health engine
│   ├── github/           # Octokit GitHub API wrapper & event adapters
│   ├── cli/              # Command-line interface for repo health & stale checks
│   └── sdk/              # Public TypeScript SDK for custom integrations
├── examples/             # Configuration & usage examples
├── docs/                 # Architecture & contributor handbooks
└── tests/                # Comprehensive Vitest test suite
```

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Run Tests

```bash
pnpm test
```

### 3. Build All Packages

```bash
pnpm build
```

### 4. Configure & Run GitHub App

```bash
cp .env.example .env
# Fill in APP_ID, PRIVATE_KEY, and WEBHOOK_SECRET
pnpm dev:app
```

---

## ⚙️ Configuration (`.ossflow.yml`)

Place an `.ossflow.yml` file in the root of your repository to customize OSSFlow's behavior:

```yaml
classifier:
  enabled: true
  autoLabel: true
  minConfidence: 0.7

onboarding:
  enabled: true
  welcomeMessage: |
    Welcome to OSSFlow! 🎉

    Thank you for your first contribution!

    Before submitting:
    ✓ Read CONTRIBUTING.md
    ✓ Run the test suite
    ✓ Follow our coding conventions

    Our maintainers will review your PR.

    Happy contributing!

stale:
  enabled: true
  issueInactiveDays: 30
  prReviewWaitDays: 14
  autoClose: false
```

---

## 🗺 Roadmap

See [ROADMAP.md](ROADMAP.md) for our release plan from `v0.1.0` to `v1.0.0`.

## 🤝 Contributing

We welcome contributions of all sizes! Please check out [CONTRIBUTING.md](CONTRIBUTING.md) and look for issues labeled `good first issue`.

## 📄 License

MIT © OSSFlow Contributors
