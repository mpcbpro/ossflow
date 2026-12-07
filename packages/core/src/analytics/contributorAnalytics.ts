import { ContributorStats, PullRequestInput } from '../types.js';

function hoursBetween(startIso: string, endIso: string): number {
  const diffMs = Math.max(0, new Date(endIso).getTime() - new Date(startIso).getTime());
  return diffMs / (1000 * 60 * 60);
}

export function analyzeContributors(prs: PullRequestInput[]): ContributorStats {
  const allAuthors = new Set<string>();
  const newContributors = new Set<string>();
  const externalContributors = new Set<string>();
  const mergedPrsByAuthor: Record<string, number> = {};
  const monthlyContributions: Record<string, number> = {};

  const firstMergeDurations: number[] = [];
  const reviewResponseDurations: number[] = [];
  const seenFirstMerge = new Set<string>();

  const sortedPrs = [...prs].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  for (const pr of sortedPrs) {
    allAuthors.add(pr.author);

    if (
      pr.authorAssociation === 'FIRST_TIME_CONTRIBUTOR' ||
      pr.authorAssociation === 'FIRST_TIMER'
    ) {
      newContributors.add(pr.author);
    }

    if (
      pr.authorAssociation !== 'OWNER' &&
      pr.authorAssociation !== 'MEMBER' &&
      pr.authorAssociation !== 'COLLABORATOR'
    ) {
      externalContributors.add(pr.author);
    }

    const monthKey = pr.createdAt.slice(0, 7); // YYYY-MM
    monthlyContributions[monthKey] = (monthlyContributions[monthKey] ?? 0) + 1;

    if (pr.firstReviewAt) {
      reviewResponseDurations.push(hoursBetween(pr.createdAt, pr.firstReviewAt));
    }

    if (pr.mergedAt) {
      mergedPrsByAuthor[pr.author] = (mergedPrsByAuthor[pr.author] ?? 0) + 1;
      if (!seenFirstMerge.has(pr.author)) {
        seenFirstMerge.add(pr.author);
        firstMergeDurations.push(hoursBetween(pr.createdAt, pr.mergedAt));
      }
    }
  }

  const avg = (arr: number[]) =>
    arr.length === 0 ? 0 : Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1));

  const externalContributorRatio =
    allAuthors.size === 0 ? 0 : Number((externalContributors.size / allAuthors.size).toFixed(2));

  return {
    totalContributors: allAuthors.size,
    newContributors: newContributors.size,
    externalContributorRatio,
    averageTimeToFirstMergeHours: avg(firstMergeDurations),
    averageReviewResponseHours: avg(reviewResponseDurations),
    mergedPrsByAuthor,
    monthlyContributions
  };
}
