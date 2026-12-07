import { ClassificationResult, IssueInput } from '../types.js';

interface RuleMatch {
  category: ClassificationResult['category'];
  keywords: string[];
  weight: number;
  reason: string;
}

const RULES: RuleMatch[] = [
  {
    category: 'documentation',
    keywords: ['typo', 'readme', 'docs', 'documentation', 'spelling', 'grammar', 'guide', 'example', 'comment'],
    weight: 0.45,
    reason: 'Documentation or typo fix suitable for newcomers'
  },
  {
    category: 'testing',
    keywords: ['test', 'unit test', 'vitest', 'jest', 'coverage', 'spec', 'assert'],
    weight: 0.4,
    reason: 'Adding or improving test cases has isolated scope'
  },
  {
    category: 'bugfix',
    keywords: ['minor bug', 'small bug', 'fix', 'broken link', 'edge case', 'validation'],
    weight: 0.3,
    reason: 'Contained bug fix with clear reproduction'
  },
  {
    category: 'refactoring',
    keywords: ['refactor', 'cleanup', 'lint', 'format', 'rename', 'type'],
    weight: 0.3,
    reason: 'Code cleanup or type improvement'
  }
];

const COMPLEX_KEYWORDS = [
  'architecture',
  'breaking change',
  'security',
  'migration',
  'performance',
  'distributed',
  'redesign',
  'core engine'
];

export function classifyIssue(issue: IssueInput): ClassificationResult {
  const text = `${issue.title} ${issue.body}`.toLowerCase();
  const reasons: string[] = [];
  let score = 0.25;
  let detectedCategory: ClassificationResult['category'] = 'feature';

  for (const rule of RULES) {
    const matched = rule.keywords.filter((kw) => text.includes(kw));
    if (matched.length > 0) {
      score += rule.weight + Math.min(0.15, (matched.length - 1) * 0.05);
      detectedCategory = rule.category;
      reasons.push(`${rule.reason} (matched: ${matched.join(', ')})`);
      break;
    }
  }

  const complexMatches = COMPLEX_KEYWORDS.filter((kw) => text.includes(kw));
  if (complexMatches.length > 0) {
    score -= 0.4;
    reasons.push(`Contains complex scope indicators (${complexMatches.join(', ')})`);
  }

  if (issue.body.length > 0 && issue.body.length < 600) {
    score += 0.1;
    reasons.push('Concise issue description');
  } else if (issue.body.length > 2000) {
    score -= 0.15;
    reasons.push('Long specification may require deeper context');
  }

  const confidence = Math.max(0.1, Math.min(0.98, Number(score.toFixed(2))));
  const isGoodFirstIssue = confidence >= 0.65 && complexMatches.length === 0;

  let difficulty: ClassificationResult['difficulty'] = 'Medium';
  if (isGoodFirstIssue) {
    difficulty = 'Easy';
  } else if (complexMatches.length > 0) {
    difficulty = 'Hard';
  }

  const recommendedLabels = new Set<string>(issue.labels);
  if (isGoodFirstIssue) {
    recommendedLabels.add('good first issue');
    recommendedLabels.add('help wanted');
  }
  if (detectedCategory === 'documentation') {
    recommendedLabels.add('documentation');
  }

  return {
    isGoodFirstIssue,
    difficulty,
    category: detectedCategory,
    confidence,
    recommendedLabels: Array.from(recommendedLabels),
    reasons
  };
}
