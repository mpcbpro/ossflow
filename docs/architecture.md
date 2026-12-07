# OSSFlow Architecture Overview

OSSFlow separates pure domain logic (`@ossflow/core`) from GitHub API transport (`@ossflow/github`) and runtime delivery surfaces (`@ossflow/github-app`, `@ossflow/cli`, `@ossflow/sdk`).

## Core Modules
- **Classifier**: Rule-weighted heuristic analyzer for identifying `good first issue` candidates.
- **Onboarding**: First-time contributor detection via GitHub `author_association` and historical PR tracking.
- **Stale Manager**: Non-destructive inactivity detection for Issues (30d) and PRs (14d).
- **Analytics & Health**: Aggregates contributor velocity, external contribution ratio, and generates Markdown health reports.
