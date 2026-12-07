import { classifyIssue, evaluateContributorOnboarding, generateHealthReport, formatHealthReportMarkdown } from '@ossflow/core';

const issueResult = classifyIssue({
  number: 42,
  title: 'Add unit tests for stale issue detector',
  body: 'We need unit tests verifying 30-day inactivity detection.',
  labels: [],
  author: 'alice',
  createdAt: '2026-12-01T10:00:00Z',
  updatedAt: '2026-12-01T10:00:00Z',
  assignees: [],
  commentsCount: 0,
  state: 'open'
});

console.log('Issue Classification:', issueResult);

const onboarding = evaluateContributorOnboarding({
  number: 43,
  title: 'docs: fix typo in README',
  body: 'Fixes spelling in setup section',
  author: 'bob-first-timer',
  authorAssociation: 'FIRST_TIME_CONTRIBUTOR',
  createdAt: '2026-12-02T10:00:00Z',
  updatedAt: '2026-12-02T10:00:00Z',
  mergedAt: null,
  firstReviewAt: null,
  state: 'open',
  reviewers: []
});

console.log('Onboarding Welcome:', onboarding);

const report = generateHealthReport([], []);
console.log(formatHealthReportMarkdown('example/repo', report));
