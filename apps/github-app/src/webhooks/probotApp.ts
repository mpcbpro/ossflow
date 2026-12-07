import { Probot } from 'probot';
import { handleIssueOpened } from '../handlers/issueHandler.js';
import { handlePullRequestOpened } from '../handlers/pullRequestHandler.js';

export function registerProbotApp(app: Probot) {
  app.on('issues.opened', async (context) => {
    const { issue, repository } = context.payload;
    await handleIssueOpened({
      owner: repository.owner.login,
      repo: repository.name,
      issue: {
        number: issue.number,
        title: issue.title,
        body: issue.body ?? '',
        labels: issue.labels?.map((l) => l.name) ?? [],
        author: issue.user.login,
        createdAt: issue.created_at,
        updatedAt: issue.updated_at,
        assignees: issue.assignees?.map((a) => a.login) ?? [],
        commentsCount: issue.comments,
        state: issue.state === 'closed' ? 'closed' : 'open'
      },
      addLabels: async (labels) => {
        await context.octokit.issues.addLabels(context.issue({ labels }));
      },
      createComment: async (body) => {
        await context.octokit.issues.createComment(context.issue({ body }));
      }
    });
  });

  app.on('pull_request.opened', async (context) => {
    const { pull_request: pr, repository } = context.payload;
    await handlePullRequestOpened({
      owner: repository.owner.login,
      repo: repository.name,
      pr: {
        number: pr.number,
        title: pr.title,
        body: pr.body ?? '',
        author: pr.user.login,
        authorAssociation: (pr.author_association as any) ?? 'NONE',
        createdAt: pr.created_at,
        updatedAt: pr.updated_at,
        mergedAt: pr.merged_at ?? null,
        firstReviewAt: null,
        state: pr.state === 'closed' ? 'closed' : 'open',
        reviewers: pr.requested_reviewers?.map((r) => r.login) ?? []
      },
      createComment: async (body) => {
        await context.octokit.issues.createComment(context.issue({ body }));
      }
    });
  });
}
