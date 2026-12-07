import { formatHealthReportMarkdown, generateHealthReport } from '@ossflow/core';
import { GitHubClient } from '@ossflow/github';

export class HealthService {
  constructor(private github: GitHubClient) {}

  async generateRepositoryHealthMarkdown(owner: string, repo: string): Promise<string> {
    const [issues, prs] = await Promise.all([
      this.github.fetchIssues(owner, repo),
      this.github.fetchPullRequests(owner, repo)
    ]);

    const report = generateHealthReport(issues, prs);
    return formatHealthReportMarkdown(`${owner}/${repo}`, report);
  }
}
