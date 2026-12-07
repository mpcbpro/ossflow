#!/usr/bin/env node
import { classifyIssue, formatHealthReportMarkdown, generateHealthReport } from '@ossflow/core';
import { OSSFlowSDK } from '@ossflow/sdk';

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] ?? 'demo';

  if (command === 'report' && args[1]) {
    const [owner, repo] = args[1].split('/');
    if (!owner || !repo) {
      console.error('Usage: ossflow report <owner>/<repo>');
      process.exit(1);
    }
    const sdk = new OSSFlowSDK({ token: process.env.GITHUB_TOKEN });
    const { markdown } = await sdk.inspectRepository(owner, repo);
    console.log(markdown);
    return;
  }

  // Default interactive/demo inspection
  const sampleIssue = {
    number: 1,
    title: 'Fix typo in README installation instructions',
    body: 'There is a small spelling mistake in the Quick Start guide.',
    labels: [],
    author: 'new-dev',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    assignees: [],
    commentsCount: 0,
    state: 'open' as const
  };

  console.log('🌊 OSSFlow CLI v0.1.0\n');
  console.log('Sample Issue Classification:');
  console.log(JSON.stringify(classifyIssue(sampleIssue), null, 2));

  const sampleReport = generateHealthReport([sampleIssue], []);
  console.log('\n' + formatHealthReportMarkdown('ossflow/ossflow', sampleReport));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
