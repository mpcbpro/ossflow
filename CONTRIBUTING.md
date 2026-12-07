# Contributing to OSSFlow

Thank you for considering contributing to **OSSFlow**! Every contribution—whether a bug report, documentation improvement, test case, or new feature—helps make open-source communities thrive.

## Getting Started

1. **Fork & Clone** the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/ossflow.git
   cd ossflow
   ```
2. **Install dependencies** using `pnpm`:
   ```bash
   pnpm install
   ```
3. **Run the test suite** to ensure everything passes:
   ```bash
   pnpm test
   ```

## Development Workflow

- Create a feature branch from `main`: `git checkout -b feat/your-feature-name`
- Follow conventional commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`)
- Add unit tests under `tests/` for any new logic in `packages/core`
- Ensure `pnpm lint` and `pnpm test` pass before opening a Pull Request

## Finding Issues

Look for issues tagged with:
- `good first issue`: Great for newcomers to the codebase
- `help wanted`: Ready for community pickup

Happy contributing! 🎉
