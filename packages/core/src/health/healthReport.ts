import { analyzeContributors } from '../analytics/contributorAnalytics.js';
import { detectStaleIssues, detectStalePullRequests } from '../stale/staleManager.js';
import { DEFAULT_CONFIG, HealthReport, IssueInput, OSSFlowConfig, PullRequestInput } from '../types.js';

export function generateHealthReport(
  issues: IssueInput[],
  prs: PullRequestInput[],
  config: OSSFlowConfig = DEFAULT_CONFIG,
  now: Date = new Date()
): HealthReport {
  const openIssues = issues.filter((i) => i.state === 'open');
  const unassignedIssues = openIssues.filter((i) => i.assignees.length === 0);
  const staleIssues = detectStaleIssues(issues, config.stale, now);
  const stalePrs = detectStalePullRequests(prs, config.stale, now);
  const analytics = analyzeContributors(prs);

  let score = 100;
  const recommendations: string[] = [];

  if (staleIssues.length > 0) {
    score -= Math.min(25, staleIssues.length * 5);
    recommendations.push(`Triage ${staleIssues.length} stale issue(s) inactive for ${config.stale.issueInactiveDays}+ days.`);
  }

  if (stalePrs.length > 0) {
    score -= Math.min(30, stalePrs.length * 10);
    recommendations.push(`Review ${stalePrs.length} pending pull request(s) waiting over ${config.stale.prReviewWaitDays} days.`);
  }

  if (analytics.averageReviewResponseHours > 72) {
    score -= 15;
    recommendations.push(`Improve initial PR review response time (currently ${analytics.averageReviewResponseHours}h).`);
  }

  if (unassignedIssues.length > 5) {
    score -= 10;
    recommendations.push(`Label ${unassignedIssues.length} unassigned issues with 'good first issue' or 'help wanted'.`);
  }

  if (recommendations.length === 0) {
    recommendations.push('Community flow is healthy! Keep welcoming new contributors.');
  }

  score = Math.max(0, score);
  const status: HealthReport['status'] =
    score >= 80 ? 'Healthy' : score >= 50 ? 'Needs Attention' : 'Critical';

  return {
    score,
    status,
    openIssuesCount: openIssues.length,
    unassignedIssuesCount: unassignedIssues.length,
    staleIssuesCount: staleIssues.length,
    stalePrsCount: stalePrs.length,
    analytics,
    recommendations
  };
}

export function formatHealthReportMarkdown(repoName: string, report: HealthReport): string {
  return `# 🌊 OSSFlow Project Health Report — \`${repoName}\`

- **Health Score**: **${report.score}/100** (${report.status})
- **Open Issues**: ${report.openIssuesCount} (Unassigned: ${report.unassignedIssuesCount})
- **Stale Issues**: ${report.staleIssuesCount}
- **Stale PRs Awaiting Review**: ${report.stalePrsCount}

## 📊 Contributor Analytics
- **Total Contributors**: ${report.analytics.totalContributors}
- **New Contributors**: ${report.analytics.newContributors}
- **External Contributor Ratio**: ${(report.analytics.externalContributorRatio * 100).toFixed(0)}%
- **Avg Time to First Merge**: ${report.analytics.averageTimeToFirstMergeHours} hours
- **Avg First Review Response**: ${report.analytics.averageReviewResponseHours} hours

## 💡 Actionable Recommendations
${report.recommendations.map((r) => `- ${r}`).join('\n')}
`;
}
