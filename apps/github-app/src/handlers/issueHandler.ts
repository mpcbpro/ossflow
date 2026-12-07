import { classifyIssue, IssueInput } from '@ossflow/core';

export interface IssueHandlerContext {
  owner: string;
  repo: string;
  issue: IssueInput;
  addLabels: (labels: string[]) => Promise<void>;
  createComment: (body: string) => Promise<void>;
}

export async function handleIssueOpened(ctx: IssueHandlerContext) {
  const result = classifyIssue(ctx.issue);

  if (result.isGoodFirstIssue) {
    await ctx.addLabels(result.recommendedLabels);
    await ctx.createComment(
      `🌊 **OSSFlow Issue Analysis**\n\n` +
      `- **Difficulty**: \`${result.difficulty}\`\n` +
      `- **Category**: \`${result.category}\`\n` +
      `- **Recommended Labels**: ${result.recommendedLabels.map((l: string) => `\`${l}\``).join(', ')}\n\n` +
      `This issue looks great for first-time contributors! Feel free to comment if you'd like to work on it.`
    );
  }

  return result;
}
