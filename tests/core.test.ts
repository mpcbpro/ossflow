import { describe, expect, it } from 'vitest';
import {
  classifyIssue,
  evaluateContributorOnboarding,
  detectStaleIssues,
  detectStalePullRequests,
  analyzeContributors,
  generateHealthReport,
  formatHealthReportMarkdown
} from '../packages/core/src/index.js';

describe('OSSFlow Core Engine', () => {
  it('classifies documentation typo issues as Good First Issue', () => {
    const result = classifyIssue({
      number: 101,
      title: 'Fix documentation typo in README',
      body: 'Small spelling mistake in the getting started guide.',
      labels: [],
      author: 'user1',
      createdAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-01T00:00:00Z',
      assignees: [],
      commentsCount: 0,
      state: 'open'
    });

    expect(result.isGoodFirstIssue).toBe(true);
    expect(result.difficulty).toBe('Easy');
    expect(result.category).toBe('documentation');
    expect(result.recommendedLabels).toContain('good first issue');
    expect(result.recommendedLabels).toContain('help wanted');
  });

  it('marks complex architectural issues as Hard and not Good First Issue', () => {
    const result = classifyIssue({
      number: 102,
      title: 'Redesign distributed security architecture with breaking change',
      body: 'Major core engine migration required.',
      labels: [],
      author: 'maintainer',
      createdAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-01T00:00:00Z',
      assignees: [],
      commentsCount: 0,
      state: 'open'
    });

    expect(result.isGoodFirstIssue).toBe(false);
    expect(result.difficulty).toBe('Hard');
  });

  it('welcomes first-time contributors on PR creation', () => {
    const result = evaluateContributorOnboarding({
      number: 5,
      title: 'docs: improve contributing guide',
      body: '',
      author: 'newcomer',
      authorAssociation: 'FIRST_TIME_CONTRIBUTOR',
      createdAt: '2026-12-05T10:00:00Z',
      updatedAt: '2026-12-05T10:00:00Z',
      mergedAt: null,
      firstReviewAt: null,
      state: 'open',
      reviewers: []
    });

    expect(result.shouldWelcome).toBe(true);
    expect(result.message).toContain('Welcome to OSSFlow!');
  });

  it('detects stale issues (30+ days) and stale PRs (14+ days) without auto-closing', () => {
    const now = new Date('2026-12-07T00:00:00Z');

    const staleIssues = detectStaleIssues(
      [
        {
          number: 10,
          title: 'Old unassigned bug',
          body: '',
          labels: [],
          author: 'user2',
          createdAt: '2026-10-01T00:00:00Z',
          updatedAt: '2026-11-01T00:00:00Z',
          assignees: [],
          commentsCount: 0,
          state: 'open'
        }
      ],
      undefined,
      now
    );

    expect(staleIssues).toHaveLength(1);
    expect(staleIssues[0].shouldNotify).toBe(true);
    expect(staleIssues[0].shouldClose).toBe(false);

    const stalePrs = detectStalePullRequests(
      [
        {
          number: 20,
          title: 'feat: add helper',
          body: '',
          author: 'user3',
          authorAssociation: 'CONTRIBUTOR',
          createdAt: '2026-11-20T00:00:00Z',
          updatedAt: '2026-11-20T00:00:00Z',
          mergedAt: null,
          firstReviewAt: null,
          state: 'open',
          reviewers: []
        }
      ],
      undefined,
      now
    );

    expect(stalePrs).toHaveLength(1);
    expect(stalePrs[0].daysInactive).toBeGreaterThanOrEqual(14);
  });

  it('computes contributor analytics and formats Markdown health report', () => {
    const prs = [
      {
        number: 1,
        title: 'fix: typo',
        body: '',
        author: 'alice',
        authorAssociation: 'FIRST_TIME_CONTRIBUTOR' as const,
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T12:00:00Z',
        firstReviewAt: '2026-12-01T06:00:00Z',
        mergedAt: '2026-12-01T12:00:00Z',
        state: 'closed' as const,
        reviewers: ['maintainer']
      }
    ];

    const stats = analyzeContributors(prs);
    expect(stats.totalContributors).toBe(1);
    expect(stats.newContributors).toBe(1);
    expect(stats.averageReviewResponseHours).toBe(6);
    expect(stats.averageTimeToFirstMergeHours).toBe(12);

    const report = generateHealthReport([], prs);
    const md = formatHealthReportMarkdown('ossflow/ossflow', report);
    expect(md).toContain('OSSFlow Project Health Report');
    expect(md).toContain('100/100');
  });
});
