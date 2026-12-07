import { Octokit } from '@octokit/rest';
import { IssueInput, PullRequestInput } from '@ossflow/core';

export class GitHubClient {
  private octokit: Octokit;

  constructor(token?: string) {
    this.octokit = new Octokit({ auth: token });
  }

  async fetchIssues(owner: string, repo: string): Promise<IssueInput[]> {
    const { data } = await this.octokit.issues.listForRepo({
      owner,
      repo,
      state: 'open',
      per_page: 100
    });

    return data
      .filter((item) => !item.pull_request)
      .map((issue) => ({
        number: issue.number,
        title: issue.title,
        body: issue.body ?? '',
        labels: issue.labels.map((l) => (typeof l === 'string' ? l : l.name ?? '')),
        author: issue.user?.login ?? 'unknown',
        createdAt: issue.created_at,
        updatedAt: issue.updated_at,
        assignees: (issue.assignees ?? []).map((a) => a.login),
        commentsCount: issue.comments,
        state: issue.state === 'closed' ? 'closed' : 'open'
      }));
  }

  async fetchPullRequests(owner: string, repo: string): Promise<PullRequestInput[]> {
    const { data } = await this.octokit.pulls.list({
      owner,
      repo,
      state: 'all',
      per_page: 100
    });

    return data.map((pr) => ({
      number: pr.number,
      title: pr.title,
      body: pr.body ?? '',
      author: pr.user?.login ?? 'unknown',
      authorAssociation: (pr.author_association as PullRequestInput['authorAssociation']) ?? 'NONE',
      createdAt: pr.created_at,
      updatedAt: pr.updated_at,
      mergedAt: pr.merged_at ?? null,
      firstReviewAt: null,
      state: pr.state === 'closed' ? 'closed' : 'open',
      reviewers: (pr.requested_reviewers ?? []).map((r) => r.login)
    }));
  }

  async addLabels(owner: string, repo: string, issueNumber: number, labels: string[]): Promise<void> {
    if (labels.length === 0) return;
    await this.octokit.issues.addLabels({
      owner,
      repo,
      issue_number: issueNumber,
      labels
    });
  }

  async postComment(owner: string, repo: string, issueNumber: number, body: string): Promise<void> {
    await this.octokit.issues.createComment({
      owner,
      repo,
      issue_number: issueNumber,
      body
    });
  }
}
