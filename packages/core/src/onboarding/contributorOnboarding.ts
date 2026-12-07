import { OnboardingResult, PullRequestInput } from '../types.js';

export const DEFAULT_WELCOME_MESSAGE = `Welcome to OSSFlow! 🎉

Thank you for your first contribution!

Before submitting:
✓ Read CONTRIBUTING.md
✓ Run the test suite
✓ Follow our coding conventions

Our maintainers will review your PR.

Happy contributing!`;

export function evaluateContributorOnboarding(
  pr: PullRequestInput,
  previousPrAuthors: Set<string> = new Set(),
  customTemplate?: string
): OnboardingResult {
  const isFirstTimeByAssociation =
    pr.authorAssociation === 'FIRST_TIME_CONTRIBUTOR' ||
    pr.authorAssociation === 'FIRST_TIMER';

  const isFirstTimeByHistory = !previousPrAuthors.has(pr.author);
  const shouldWelcome = isFirstTimeByAssociation || isFirstTimeByHistory;

  const template = customTemplate ?? DEFAULT_WELCOME_MESSAGE;
  const message = template.replace(/\{\{author\}\}/g, `@${pr.author}`);

  return {
    shouldWelcome,
    message
  };
}
