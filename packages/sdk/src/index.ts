import {
  classifyIssue,
  evaluateContributorOnboarding,
  generateHealthReport,
  formatHealthReportMarkdown,
  DEFAULT_CONFIG,
  OSSFlowConfig,
  IssueInput,
  PullRequestInput
} from '@ossflow/core';
import { GitHubClient } from '@ossflow/github';

export class OSSFlowSDK {
  private github: GitHubClient;
  private config: OSSFlowConfig;

  constructor(options: { token?: string; config?: Partial<OSSFlowConfig> } = {}) {
    this.github = new GitHubClient(options.token);
    this.config = {
      ...DEFAULT_CONFIG,
      ...options.config
    };
  }

  analyzeIssue(issue: IssueInput) {
    return classifyIssue(issue);
  }

  onboardContributor(pr: PullRequestInput, previousAuthors?: Set<string>) {
    return evaluateContributorOnboarding(pr, previousAuthors, this.config.onboarding.welcomeMessage);
  }

  async inspectRepository(owner: string, repo: string) {
    const [issues, prs] = await Promise.all([
      this.github.fetchIssues(owner, repo),
      this.github.fetchPullRequests(owner, repo)
    ]);

    const report = generateHealthReport(issues, prs, this.config);
    const markdown = formatHealthReportMarkdown(`${owner}/${repo}`, report);

    return { report, markdown };
  }
}

export * from '@ossflow/core';
