import { z } from 'zod';

export const IssueInputSchema = z.object({
  number: z.number(),
  title: z.string(),
  body: z.string().default(''),
  labels: z.array(z.string()).default([]),
  author: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  assignees: z.array(z.string()).default([]),
  commentsCount: z.number().default(0),
  state: z.enum(['open', 'closed']).default('open')
});

export type IssueInput = z.infer<typeof IssueInputSchema>;

export const PullRequestInputSchema = z.object({
  number: z.number(),
  title: z.string(),
  body: z.string().default(''),
  author: z.string(),
  authorAssociation: z.enum([
    'FIRST_TIME_CONTRIBUTOR',
    'FIRST_TIMER',
    'CONTRIBUTOR',
    'MEMBER',
    'OWNER',
    'COLLABORATOR',
    'NONE'
  ]).default('NONE'),
  createdAt: z.string(),
  updatedAt: z.string(),
  mergedAt: z.string().nullable().default(null),
  firstReviewAt: z.string().nullable().default(null),
  state: z.enum(['open', 'closed']).default('open'),
  reviewers: z.array(z.string()).default([])
});

export type PullRequestInput = z.infer<typeof PullRequestInputSchema>;

export interface ClassificationResult {
  isGoodFirstIssue: boolean;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: 'documentation' | 'testing' | 'bugfix' | 'refactoring' | 'feature';
  confidence: number;
  recommendedLabels: string[];
  reasons: string[];
}

export interface OnboardingResult {
  shouldWelcome: boolean;
  message: string;
}

export interface StaleItemResult {
  number: number;
  type: 'issue' | 'pr';
  title: string;
  daysInactive: number;
  reason: string;
  shouldNotify: boolean;
  shouldClose: boolean;
  suggestedComment: string;
}

export interface ContributorStats {
  totalContributors: number;
  newContributors: number;
  externalContributorRatio: number;
  averageTimeToFirstMergeHours: number;
  averageReviewResponseHours: number;
  mergedPrsByAuthor: Record<string, number>;
  monthlyContributions: Record<string, number>;
}

export interface HealthReport {
  score: number;
  status: 'Healthy' | 'Needs Attention' | 'Critical';
  openIssuesCount: number;
  unassignedIssuesCount: number;
  staleIssuesCount: number;
  stalePrsCount: number;
  analytics: ContributorStats;
  recommendations: string[];
}

export interface OSSFlowConfig {
  classifier: {
    enabled: boolean;
    autoLabel: boolean;
    minConfidence: number;
  };
  onboarding: {
    enabled: boolean;
    welcomeMessage?: string;
  };
  stale: {
    enabled: boolean;
    issueInactiveDays: number;
    prReviewWaitDays: number;
    autoClose: boolean;
  };
}

export const DEFAULT_CONFIG: OSSFlowConfig = {
  classifier: {
    enabled: true,
    autoLabel: true,
    minConfidence: 0.65
  },
  onboarding: {
    enabled: true
  },
  stale: {
    enabled: true,
    issueInactiveDays: 30,
    prReviewWaitDays: 14,
    autoClose: false
  }
};
