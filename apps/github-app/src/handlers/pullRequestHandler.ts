import { evaluateContributorOnboarding, PullRequestInput } from '@ossflow/core';

export interface PullRequestHandlerContext {
  owner: string;
  repo: string;
  pr: PullRequestInput;
  createComment: (body: string) => Promise<void>;
}

export async function handlePullRequestOpened(ctx: PullRequestHandlerContext) {
  const onboarding = evaluateContributorOnboarding(ctx.pr);

  if (onboarding.shouldWelcome) {
    await ctx.createComment(onboarding.message);
  }

  return onboarding;
}
