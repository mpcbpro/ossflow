import { IssueInput, OSSFlowConfig, PullRequestInput, StaleItemResult, DEFAULT_CONFIG } from '../types.js';

function daysBetween(fromIso: string, toDate: Date): number {
  const from = new Date(fromIso).getTime();
  const diffMs = Math.max(0, toDate.getTime() - from);
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export function detectStaleIssues(
  issues: IssueInput[],
  config: OSSFlowConfig['stale'] = DEFAULT_CONFIG.stale,
  now: Date = new Date()
): StaleItemResult[] {
  if (!config.enabled) return [];

  return issues
    .filter((issue) => issue.state === 'open')
    .map((issue) => {
      const daysInactive = daysBetween(issue.updatedAt, now);
      const isInactive = daysInactive >= config.issueInactiveDays;
      const isUnassigned = issue.assignees.length === 0;

      if (!isInactive) return null;

      const reason = isUnassigned
        ? `Inactive for ${daysInactive} days and currently unassigned`
        : `Inactive for ${daysInactive} days`;

      return {
        number: issue.number,
        type: 'issue' as const,
        title: issue.title,
        daysInactive,
        reason,
        shouldNotify: true,
        shouldClose: config.autoClose,
        suggestedComment: `👋 Hi there! This issue has been inactive for **${daysInactive} days**. Is it still relevant or available for a contributor to pick up?`
      };
    })
    .filter((item): item is StaleItemResult => item !== null);
}

export function detectStalePullRequests(
  prs: PullRequestInput[],
  config: OSSFlowConfig['stale'] = DEFAULT_CONFIG.stale,
  now: Date = new Date()
): StaleItemResult[] {
  if (!config.enabled) return [];

  return prs
    .filter((pr) => pr.state === 'open')
    .map((pr) => {
      const daysInactive = daysBetween(pr.updatedAt, now);
      const awaitingReview = !pr.firstReviewAt && daysInactive >= config.prReviewWaitDays;

      if (!awaitingReview && daysInactive < config.prReviewWaitDays) return null;

      const reason = !pr.firstReviewAt
        ? `Awaiting initial review for ${daysInactive} days`
        : `No activity on open PR for ${daysInactive} days`;

      return {
        number: pr.number,
        type: 'pr' as const,
        title: pr.title,
        daysInactive,
        reason,
        shouldNotify: true,
        shouldClose: config.autoClose,
        suggestedComment: `⏰ Friendly reminder: Pull Request #${pr.number} has been waiting for review/activity for **${daysInactive} days**. Maintainers, please take a look when available!`
      };
    })
    .filter((item): item is StaleItemResult => item !== null);
}
