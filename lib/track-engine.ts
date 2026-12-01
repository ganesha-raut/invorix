import {
  Language,
  DomainTrack,
  LeetCodeChallenge,
  DifficultyLevel,
  AiBugHunter,
  LearningModule,
} from '@/types/game';

export interface TrackMeta {
  id: DomainTrack;
  name: string;
  shortName: string;
  tagline: string;
  iconName: string;
  description: string;
  color: string;
  borderColor: string;
  bgGlow: string;
  languages: Language[];
  topics: string[];
}

export const IT_TRACKS: Record<DomainTrack, TrackMeta> = {
  dsa: {
    id: 'dsa',
    name: 'Data Structures & Algorithms',
    shortName: 'DSA',
    tagline: 'Master pure algorithmic logic, pointer invariants & Big-O complexity.',
    iconName: 'Binary',
    description: 'Solve real algorithmic challenges across Two Pointers, Sliding Window, Monotonic Stacks, Binary Trees, Dynamic Programming, and Graphs.',
    color: 'text-cyan-400',
    borderColor: 'border-cyan-500/40',
    bgGlow: 'from-cyan-950/40 to-blue-950/30',
    languages: ['python', 'cpp', 'java', 'javascript', 'typescript', 'rust', 'go'],
    topics: [
      'Two Pointers',
      'Sliding Window',
      'Binary Search',
      'Monotonic Stack',
      'Prefix Sum',
      'Tree Traversal (DFS/BFS)',
      'Dynamic Programming',
      'Interval Merging',
      'Graph Cycles',
    ],
  },
  datascience: {
    id: 'datascience',
    name: 'Data Science & Machine Learning',
    shortName: 'Data Science',
    tagline: 'Vectorized computing, Pandas wrangling, loss functions & matrix intuition.',
    iconName: 'LineChart',
    description: 'Trace NumPy broadcasting, evaluate classification metrics (Precision, Recall, F1), matrix multiplications, gradient descent learning steps, and SQL aggregations.',
    color: 'text-emerald-400',
    borderColor: 'border-emerald-500/40',
    bgGlow: 'from-emerald-950/40 to-teal-950/30',
    languages: ['python', 'sql', 'javascript', 'typescript'],
    topics: [
      'NumPy Vectorization',
      'Broadcasting Rules',
      'Confusion Matrix (Precision/Recall)',
      'Cross-Entropy & Softmax',
      'Gradient Descent Step',
      'Pandas GroupBy & Aggregation',
      'Cosine Similarity & Embeddings',
      'Window Functions (SQL)',
    ],
  },
  systemdesign: {
    id: 'systemdesign',
    name: 'System Design & Backend Engineering',
    shortName: 'Backend & Systems',
    tagline: 'Concurrency, rate limiters, cache eviction & database transaction mechanics.',
    iconName: 'Server',
    description: 'Dry-run Token Bucket algorithms, LRU cache evictions, optimistic locking CAS, WAL recovery, and SQL index optimizations under high throughput.',
    color: 'text-amber-400',
    borderColor: 'border-amber-500/40',
    bgGlow: 'from-amber-950/40 to-orange-950/30',
    languages: ['python', 'go', 'java', 'rust', 'sql', 'typescript', 'cpp'],
    topics: [
      'Token Bucket Rate Limiting',
      'LRU Cache Eviction',
      'Optimistic Concurrency (CAS)',
      'B-Tree Index Scans',
      'Idempotency Key Architecture',
      'Write-Ahead Log (WAL) Replay',
      'Deadlock Detection',
      'CAP & Quorum Consensus',
    ],
  },
  'ai-audit': {
    id: 'ai-audit',
    name: 'AI Code Auditing & P.A.C.E. Prompts',
    shortName: 'AI Verification',
    tagline: 'Catch subtle AI hallucinations, edge-case bugs & master structured prompting.',
    iconName: 'ShieldAlert',
    description: 'Inspect AI-generated code snippets for mutable defaults, silent type coercion, 3-valued SQL logic drops, and race conditions.',
    color: 'text-purple-400',
    borderColor: 'border-purple-500/40',
    bgGlow: 'from-purple-950/40 to-fuchsia-950/30',
    languages: ['python', 'javascript', 'typescript', 'java', 'cpp', 'rust', 'go', 'sql'],
    topics: [
      'Mutable Default Trap',
      'Three-Valued SQL Logic',
      'Type Coercion Inconsistencies',
      'Off-by-One Boundary',
      'Go Named Return Defer Mutex',
      'Floating Point Precision Epsilon',
      'P.A.C.E. Prompt Optimization',
    ],
  },
};

// Procedural challenge generator for each track
export function getTrackChallenge(
  track: DomainTrack,
  language: Language,
  level: number
): LeetCodeChallenge {
  let ch: LeetCodeChallenge;
  switch (track) {
    case 'dsa':
      ch = generateDsaChallenge(language, level);
      break;
    case 'datascience':
      ch = generateDataScienceChallenge(language, level);
      break;
    case 'systemdesign':
      ch = generateSystemDesignChallenge(language, level);
      break;
    case 'ai-audit':
    default:
      ch = generateAiAuditChallenge(language, level);
      break;
  }

  // Ensure every challenge has Phase 2 "Break the AI" Hunter data!
  if (!ch.aiBugHunter) {
    ch.aiBugHunter = generateFallbackAiBugHunter(ch);
  }

  if (!ch.aiBugHunter.identificationOptions) {
    ch.aiBugHunter = enrichAiBugHunter(ch.aiBugHunter, ch.track);
  }

  if (!ch.learningModule) {
    ch.learningModule = buildLearningModule(ch);
  }

  return ch;
}

export function getChallengeCatalog(
  track: DomainTrack,
  language: Language,
  count = 12
): LeetCodeChallenge[] {
  const list: LeetCodeChallenge[] = [];
  for (let lvl = 1; lvl <= count; lvl++) {
    list.push(getTrackChallenge(track, language, lvl));
  }
  return list;
}

function enrichAiBugHunter(hunter: AiBugHunter, track: DomainTrack): AiBugHunter {
  const correctCategory = hunter.bugCategory;
  const distractorsByTrack: Record<DomainTrack, string[]> = {
    dsa: [
      'Syntax indentation error in function header',
      'O(log N) hash table collision overflow',
      'Recursion stack limit exceeded on 1-element array',
    ],
    datascience: [
      'Floating-point IEEE-754 underflow in cosine norm',
      'SQL JOIN Cartesian explosion on unique primary keys',
      'Off-by-one loop boundary in scalar constant',
    ],
    systemdesign: [
      'DNS TTL cache invalidation timeout on localhost',
      'B-Tree disk sector fragmentation during read-only query',
      'UTF-8 string encoding mismatch in JSON header',
    ],
    'ai-audit': [
      'Syntax typo preventing module import cleanly',
      'Hardcoded recursive base case causing O(2^N) blowup',
      'Missing semicolon at end of module statement',
    ],
  };

  const options = [correctCategory, ...distractorsByTrack[track].slice(0, 3)];
  // Deterministic rotation based on bugCategory string length
  const shift = correctCategory.length % options.length;
  const rotated = [...options.slice(shift), ...options.slice(0, shift)];
  const correctOptionIndex = rotated.indexOf(correctCategory);

  return {
    ...hunter,
    identificationOptions: rotated,
    correctOptionIndex,
  };
}

function buildLearningModule(ch: LeetCodeChallenge): LearningModule {
  const titleLower = ch.title.toLowerCase();

  if (titleLower.includes('two sum')) {
    return {
      beginnerExplanation:
        'Because the array is already sorted in ascending order, we place one pointer at the smallest element (left) and one at the largest element (right). Comparing their sum against target eliminates an entire row/column of pairs at every step.',
      realWorldExample:
        'Matching two financial transactions in a sorted ledger whose net sum triggers a compliance threshold without scanning every pair in O(N^2).',
      commonMistakes: [
        'Using nested loops O(N^2) instead of advancing pointers in O(N).',
        'Using while (left <= right) and pairing the same element with itself.',
        'Forgetting to return -1 when pointers cross without a valid pair.',
      ],
      knowledgeCheck: {
        question: 'When nums[left] + nums[right] > target in a sorted ascending array, which pointer moves?',
        options: [
          'Decrement right (right--) to reduce the sum',
          'Increment left (left++) to reduce the sum',
          'Reset both pointers to the midpoint',
          'Sort the array again in descending order',
        ],
        correctIndex: 0,
        explanation:
          'Since nums is ascending, moving right leftward guarantees a smaller or equal sum, whereas moving left rightward can only increase the sum.',
      },
    };
  }

  if (titleLower.includes('sliding window')) {
    return {
      beginnerExplanation:
        'Instead of re-summing k elements at every index, maintain a rolling sum of width k. When advancing one position right, simply add the entering element and subtract the element leaving the left boundary.',
      realWorldExample:
        'Computing moving averages over 60-second telemetry streams (CPU utilization, latency spikes, or stock ticks) in constant O(1) time per tick.',
      commonMistakes: [
        'Recomputing sum(nums[i:i+k]) inside the loop (degrades to O(N*k)).',
        'Off-by-one indexing when subtracting nums[i - k].',
        'Initializing max_sum to 0 instead of first window sum when arrays contain negative values.',
      ],
      knowledgeCheck: {
        question: 'What is the time complexity of sliding a fixed window of size k across N elements?',
        options: ['O(N)', 'O(N * k)', 'O(N log k)', 'O(k^2)'],
        correctIndex: 0,
        explanation: 'Each element enters and leaves the window at most once, keeping total work strictly linear O(N).',
      },
    };
  }

  if (titleLower.includes('binary search')) {
    return {
      beginnerExplanation:
        'Binary search shrinks the candidate interval [low, high] by half each iteration. Using mid = low + ((high - low) >> 1) avoids 32-bit integer overflow when low + high exceeds INT_MAX.',
      realWorldExample:
        'Searching timestamp-indexed write-ahead logs (WAL), database B-tree leaf pages, or locating the exact git commit that introduced a regression via git bisect.',
      commonMistakes: [
        'Using while (low < high) when checking exact equality at the final element.',
        'Updating low = mid instead of mid + 1, causing an infinite loop on 2-element slices.',
        'Computing (low + high) / 2 in fixed-width integer languages (overflow risk).',
      ],
      knowledgeCheck: {
        question: 'Why compute mid = low + Math.floor((high - low) / 2) instead of (low + high) / 2?',
        options: [
          'Prevents signed 32-bit integer overflow for large indices',
          'Forces O(1) lookup without comparisons',
          'Allows searching unsorted arrays directly',
          'Doubles the branch prediction hit rate',
        ],
        correctIndex: 0,
        explanation: 'Adding two large positive integers can overflow before division; subtracting low from high keeps intermediate values bounded.',
      },
    };
  }

  if (titleLower.includes('climbing stairs')) {
    return {
      beginnerExplanation:
        'Any state dp[i] depends exclusively on the immediately preceding two states: dp[i - 1] (one step) and dp[i - 2] (two steps). Rolling two scalar variables solves this in O(N) time and O(1) memory.',
      realWorldExample:
        'Counting valid packet scheduling combinations or layout line-wrapping paths using bounded-state dynamic programming.',
      commonMistakes: [
        'Using naive recursion climb(n-1) + climb(n-2), which takes exponential O(2^N) time.',
        'Off-by-one confusion between 0-indexed Fibonacci and 1-indexed stair steps.',
      ],
      knowledgeCheck: {
        question: 'How much auxiliary space does optimal tabulation for Climbing Stairs require?',
        options: ['O(1) using two rolling variables', 'O(N^2)', 'O(N log N)', 'O(2^N)'],
        correctIndex: 0,
        explanation: 'Only the previous two values are needed at any step, eliminating the full dp array.',
      },
    };
  }

  return {
    beginnerExplanation:
      ch.smartThinking?.intuition ||
      `${ch.algorithmInvariant} Trace how inputs evolve step-by-step across edge conditions before writing code.`,
    realWorldExample: `Auditing and verifying production invariants for "${ch.title}" before deploying automated or AI-assisted code changes to high-traffic services.`,
    commonMistakes: [
      'Trusting happy-path unit tests without checking empty, zero, or boundary inputs.',
      ch.smartThinking?.edgeCaseWarning || 'Overlooking concurrency, NULL semantics, or type coercion rules.',
    ],
    knowledgeCheck: {
      question: `Which core invariant applies to "${ch.title}"?`,
      options: [
        ch.algorithmInvariant,
        'Always iterate through every subset in O(2^N) brute-force order',
        'Skip input boundary validation to optimize throughput',
        'Rely on implicit type coercion across language boundaries',
      ],
      correctIndex: 0,
      explanation: ch.smartThinking?.invariantRule || ch.algorithmInvariant,
    },
  };
}

function generateFallbackAiBugHunter(ch: LeetCodeChallenge): AiBugHunter {
  if (ch.track === 'datascience') {
    return {
      aiModelName: 'Claude 3.5 Sonnet',
      aiPrompt: `Write a high-performance vector implementation for ${ch.title} in ${ch.language}.`,
      aiClaim: '100% mathematically sound, vectorized with NumPy/simulated arrays, handles all edge inputs.',
      buggyCode: `# AI Generated Data Science Metric\ndef compute_metric(y_true, y_pred):\n    tp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 1)\n    fp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 0 and yp == 1)\n    # BUG: AI missed zero denominator when model predicts no positives!\n    precision = tp / (tp + fp)\n    return precision`,
      bugCategory: 'ZeroDivisionError on All-Negative Predictions',
      bugExplanation: 'When the model predicts 0 positive labels (tp + fp == 0), the calculation crashes with ZeroDivisionError in production batch pipelines.',
      killerInput: 'y_true = [1, 1, 0], y_pred = [0, 0, 0] (All negative predictions)',
      suggestedKillerInputs: [
        'y_true = [1, 1], y_pred = [0, 0] (Zero positives predicted)',
        'y_true = [], y_pred = [] (Empty array)',
        'y_true = [0, 0], y_pred = [0, 0] (Zero division trigger)',
      ],
      attackScenarios: [
        {
          id: 'ds-normal',
          label: 'Standard Case (TP=4, FP=2)',
          input: 'y_true = [1,1,1,1,0,0], y_pred = [1,1,1,1,1,1]',
          breaksAi: false,
          resultOutput: '0.6667 (Valid)',
          reason: 'Denominator is non-zero (4+2=6). AI code executes successfully.',
        },
        {
          id: 'ds-zero-div',
          label: 'Killer Input: All 0s Predicted',
          input: 'y_true = [1, 1, 1], y_pred = [0, 0, 0]',
          breaksAi: true,
          resultOutput: 'ZeroDivisionError: division by zero',
          reason: 'tp=0, fp=0 -> 0 / 0 crashes the Python runtime!',
        },
        {
          id: 'ds-empty',
          label: 'Killer Input: Empty Dataset',
          input: 'y_true = [], y_pred = []',
          breaksAi: true,
          resultOutput: 'ZeroDivisionError / NaN',
          reason: 'Empty arrays result in 0/0 and production pipeline halt!',
        },
      ],
    };
  }

  if (ch.track === 'systemdesign') {
    return {
      aiModelName: 'DeepSeek-V3 Architect',
      aiPrompt: `Implement a robust in-memory concurrency handler for ${ch.title} in ${ch.language}.`,
      aiClaim: 'Thread-safe and low-latency. Tested for high throughput distributed systems.',
      buggyCode: `# AI Generated System Service\nclass BucketLimiter:\n    def __init__(self, capacity=10):\n        self.capacity = capacity\n        self.tokens = capacity\n\n    def allow_request(self):\n        # BUG: Missing lock / mutex for concurrent check-then-act!\n        if self.tokens > 0:\n            self.tokens -= 1\n            return True\n        return False`,
      bugCategory: 'Race Condition (Check-Then-Act Concurrency Trap)',
      bugExplanation: 'Without atomic compare-and-swap or mutex locking, 100 concurrent threads reading tokens > 0 simultaneously will all pass, completely breaching the rate limit!',
      killerInput: '100 concurrent threads calling allow_request() at timestamp t=0',
      suggestedKillerInputs: [
        '100 concurrent requests at t=0',
        'Clock skew: NTP backward adjustment (-10s)',
        'Integer overflow on burst counter',
      ],
      attackScenarios: [
        {
          id: 'sys-seq',
          label: 'Sequential Single-Thread Calls',
          input: '5 requests spaced 100ms apart',
          breaksAi: false,
          resultOutput: 'Allowed (Tokens remaining: 5)',
          reason: 'Sequential access has no interleaving. AI happy path succeeds.',
        },
        {
          id: 'sys-race',
          label: 'Killer Input: 100 Concurrent Threads',
          input: '100 simultaneous async threads at t=0',
          breaksAi: true,
          resultOutput: 'Limit Breached: 48 requests leaked through (Expected max: 10)',
          reason: 'Non-atomic check-then-act causes multiple threads to see tokens > 0 before any thread decrements!',
        },
        {
          id: 'sys-clock',
          label: 'Killer Input: Clock Skew (-10s)',
          input: 'NTP sync adjusts system clock backwards by 10,000ms',
          breaksAi: true,
          resultOutput: 'Negative elapsed time: -10000ms -> Token starvation error',
          reason: 'AI uses monotonic time incorrectly, freezing token replenishment for 10 seconds!',
        },
      ],
    };
  }

  // Default DSA Fallback
  return {
    aiModelName: 'GPT-4o Reasoning',
    aiPrompt: `Write an optimal O(N) solution for ${ch.title} in ${ch.language}.`,
    aiClaim: 'My logic uses two pointers / optimal invariants with O(1) space and handles all scenarios without edge checks.',
    buggyCode: `# AI Generated Solution for ${ch.title}\ndef solve(nums, target):\n    l = 0\n    r = len(nums) - 1\n    while l < r:\n        s = nums[l] + nums[r]\n        if s == target:\n            return nums[l] * nums[r]\n        elif s < target:\n            l += 1\n        else:\n            r -= 1\n    # BUG: AI forgot to return -1 when no pair exists!\n    # Returns None or crashes with TypeError when caller expects int`,
    bugCategory: 'Missing Unmatched Target Fallback (Returns None / Hangs)',
    bugExplanation: 'The AI assumed that a matching target pair always exists in the input array. When no pair satisfies the condition, the while loop exits and the function silently returns None instead of required -1.',
    killerInput: 'nums = [1, 3, 5], target = 999 (No pair sums to target)',
    suggestedKillerInputs: [
      'nums = [1, 2, 3], target = 999 (Target impossible)',
      'nums = [], target = 10 (Empty array / length < 2)',
      'nums = [5], target = 10 (Single element)',
    ],
    attackScenarios: [
      {
        id: 'dsa-match',
        label: 'Happy Path: Valid Pair Exists',
        input: 'nums = [2, 4, 6, 8, 10], target = 14',
        breaksAi: false,
        resultOutput: '48 (Matched: 6 * 8)',
        reason: 'Pair (6, 8) exists and sums to 14. AI returns 48.',
      },
      {
        id: 'dsa-no-match',
        label: 'Killer Input: Impossible Target (999)',
        input: 'nums = [1, 2, 4, 7], target = 999',
        breaksAi: true,
        resultOutput: 'None (Expected: -1)',
        reason: 'Loop terminates with l >= r. AI code has no fallback return -1; returns None, crashing downstream callers!',
      },
      {
        id: 'dsa-empty',
        label: 'Killer Input: Single Element [42]',
        input: 'nums = [42], target = 42',
        breaksAi: true,
        resultOutput: 'None (Expected: -1)',
        reason: 'l = 0, r = 0 -> loop never runs! Returns None instead of returning error code -1.',
      },
    ],
  };
}

// --------------------------------------------------------------------------
// 1. DATA STRUCTURES & ALGORITHMS (DSA) GENERATOR
// --------------------------------------------------------------------------
function generateDsaChallenge(lang: Language, level: number): LeetCodeChallenge {
  const seed = (level - 1) % 9;
  const cycle = Math.floor((level - 1) / 9);

  const difficulty: DifficultyLevel = level <= 3 ? 'Easy' : level <= 7 ? 'Medium' : 'Hard';
  const xpReward = 100 + level * 25;
  const coinReward = 15 + level * 5;

  if (seed === 0) {
    // Two Sum / Pointer Invariant
    const target = 14 + cycle * 4;
    const diff = target - 6;
    return {
      id: `dsa-twosum-${level}`,
      level,
      track: 'dsa',
      language: lang,
      title: 'Two Sum Target Complement Pair',
      difficulty,
      acceptanceRate: '71.2%',
      topicTags: ['Array', 'Two Pointers', 'Hash Map', 'Target Sum'],
      description: `Given a sorted array of positive integers and an integer target **target = ${target}**, find the pair whose sum equals target and return their product (nums[i] * nums[j]).\n\nMust operate in **O(N)** time using the two-pointer inward squeeze invariant without nested quadratic loops.`,
      constraints: [
        `2 <= nums.length <= 10^5`,
        `1 <= nums[i] <= 10^4`,
        `Time Complexity: O(N) required`,
        `Space Complexity: O(1) auxiliary`,
      ],
      smartThinking: {
        intuition: 'Instead of checking all pairs in O(N^2), notice the array is monotonically sorted. We can start with two pointers at the extreme ends (L=0, R=n-1) and squeeze inwards in O(N).',
        stepByStep: [
          '1. Initialize L = 0 (smallest number) and R = n - 1 (largest number).',
          '2. In a while loop (L < R), check curr = nums[L] + nums[R].',
          '3. If curr == target: Match found! Return nums[L] * nums[R].',
          '4. If curr < target: Sum is too small, advance L++ to increase the sum.',
          '5. If curr > target: Sum is too big, decrement R-- to decrease the sum.',
        ],
        invariantRule: 'Because nums is sorted, if nums[L] + nums[R] < target, then nums[L] cannot pair with ANY element up to R. Therefore, L is permanently eliminated.',
        edgeCaseWarning: 'Watch out when target is unreachable or when pointers cross (L >= R), return -1.',
      },
      starterCode: getStarterCode('twosum', lang),
      codeSnippet: getCodeForTwoPointers(lang, target),
      testCases: [
        {
          id: 'tc-1',
          name: 'Case 1 (Standard)',
          input: `nums = [2, 4, 6, 8, 10], target = 14`,
          expectedOutput: `40`,
          explanation: `Inward two-pointer squeeze hits pair (4, 10) first -> 4 + 10 = 14. Product = 4 * 10 = 40.`,
        },
        {
          id: 'tc-2',
          name: 'Case 2 (Boundary Squeeze)',
          input: `nums = [1, 3, 5, 9, 13], target = 14`,
          expectedOutput: `13`,
          explanation: `Pair is (1, 13) -> 1 + 13 = 14. Product = 1 * 13 = 13.`,
        },
        {
          id: 'tc-edge',
          name: 'Hidden Edge Case (Killer Test)',
          input: `nums = [2, 6, 9, ${diff}, 25], target = ${target}`,
          expectedOutput: `${6 * diff}`,
          explanation: `Pointers converge on 6 and ${diff}. Sum is ${target}. Product is ${6 * diff}.`,
          isEdgeCase: true,
        },
      ],
      timeComplexity: 'O(N) single-pass two-pointer inward traversal',
      spaceComplexity: 'O(1) constant auxiliary memory',
      algorithmInvariant: 'Because array is monotonically sorted: if nums[L] + nums[R] < target, L must increment. If > target, R must decrement.',
      killerInput: `What is the resulting product for nums = [2, 6, 9, ${diff}, 25] with target = ${target}?`,
      correctAnswer: `${6 * diff}`,
      acceptableAnswers: [`${6 * diff}`, `product=${6 * diff}`],
      hint: `Start with left pointer at index 0 and right pointer at last element. Compute sum. The matching pair is 6 and ${diff}.`,
      xpReward,
      coinReward,
      traceSteps: [
        { step: 1, title: 'Initialize Pointers', description: 'left = 0, right = 4 (pointing to 2 and 25).' },
        { step: 2, title: 'Check Sum 2 + 25 = 27', description: '27 > target, therefore decrement right pointer to index 3.' },
        { step: 3, title: `Check Sum 2 + ${diff}`, description: `2 + ${diff} < ${target}, therefore increment left pointer to index 1 (value 6).` },
        { step: 4, title: `Pair Match Found: 6 + ${diff} = ${target}`, description: `Product is 6 * ${diff} = ${6 * diff}.` },
      ],
    };
  } else if (seed === 1) {
    // Sliding Window Maximum / Sum
    const k = 3;
    const windowSumTarget = 24 + cycle * 3;
    return {
      id: `dsa-sliding-window-${level}`,
      level,
      track: 'dsa',
      language: lang,
      title: 'Sliding Window Fixed-Size Sum Invariant',
      difficulty,
      acceptanceRate: '65.8%',
      topicTags: ['Array', 'Sliding Window', 'Prefix Invariant'],
      description: `Compute the maximum contiguous subarray sum of length **k = ${k}** for the array stream.\n\nAvoid re-computing the sum from scratch for each window! In the sliding window invariant, when shifting the window to index i, add nums[i] and subtract the exiting element nums[i - k].`,
      constraints: [
        `k <= nums.length <= 10^5`,
        `-10^3 <= nums[i] <= 10^3`,
        `Time Complexity: O(N) strictly required`,
        `Space Complexity: O(1)`,
      ],
      smartThinking: {
        intuition: 'A naive approach recalculates the sum of k elements for every window in O(N * k). By observing adjacent windows overlap by k - 1 elements, we can shift in O(1) time!',
        stepByStep: [
          '1. Calculate initial sum of the first k elements: window_sum = sum(nums[:k]).',
          '2. Set max_sum = window_sum.',
          '3. Loop from index k to n - 1: add the new incoming element nums[i] and subtract the exiting element nums[i - k].',
          '4. Update max_sum = max(max_sum, window_sum).',
        ],
        invariantRule: 'new_window_sum = old_window_sum + incoming_element - outgoing_element.',
        edgeCaseWarning: 'Ensure k <= len(nums) and handle negative numbers properly.',
      },
      starterCode: getStarterCode('sliding', lang),
      codeSnippet: getCodeForSlidingWindow(lang, k),
      testCases: [
        {
          id: 'tc-1',
          name: 'Case 1',
          input: `nums = [2, 1, 5, 1, 3, 2], k = 3`,
          expectedOutput: `9`,
          explanation: `Windows of size 3: [2,1,5]=8, [1,5,1]=7, [5,1,3]=9, [1,3,2]=6. Max sum is 9.`,
        },
        {
          id: 'tc-2',
          name: 'Case 2',
          input: `nums = [4, 2, 1, 7, 8, 1], k = 3`,
          expectedOutput: `16`,
          explanation: `Window [1, 7, 8] gives 16.`,
        },
        {
          id: 'tc-edge',
          name: 'Hidden Edge Case (Killer Test)',
          input: `nums = [5, 2, 10, 8, 6, 3], k = 3`,
          expectedOutput: `24`,
          explanation: `Window [10, 8, 6] produces maximum sum = 24.`,
          isEdgeCase: true,
        },
      ],
      timeComplexity: 'O(N) with O(1) work per shift',
      spaceComplexity: 'O(1) memory',
      algorithmInvariant: 'new_sum = old_sum + incoming_elem - outgoing_elem.',
      killerInput: `Calculate maximum window sum (k=3) for [5, 2, 10, 8, 6, 3]:`,
      correctAnswer: '24',
      acceptableAnswers: ['24', 'max=24'],
      hint: `Initial window [5, 2, 10] = 17. Next [2, 10, 8] = 20. Next [10, 8, 6] = 24. Next [8, 6, 3] = 17. Highest is 24.`,
      xpReward,
      coinReward,
      traceSteps: [
        { step: 1, title: 'Seed Window', description: 'Sum first 3 elements: 5 + 2 + 10 = 17. Max = 17.' },
        { step: 2, title: 'Shift 1', description: 'Add 8, subtract 5 -> 17 + 8 - 5 = 20. Max updated to 20.' },
        { step: 3, title: 'Shift 2', description: 'Add 6, subtract 2 -> 20 + 6 - 2 = 24. Max updated to 24.' },
        { step: 4, title: 'Shift 3', description: 'Add 3, subtract 10 -> 24 + 3 - 10 = 17. Max remains 24.' },
      ],
    };
  } else if (seed === 2) {
    // Binary Search / Floor-Ceil Range
    const midVal = 42 + cycle * 5;
    return {
      id: `dsa-binary-search-${level}`,
      level,
      track: 'dsa',
      language: lang,
      title: 'Monotonic Binary Search Left-Bound Invariant',
      difficulty,
      acceptanceRate: '58.3%',
      topicTags: ['Binary Search', 'Logarithmic Search', 'Boundary Invariants'],
      description: `Implement left-bound binary search without off-by-one errors or infinite loops. Given array **[12, 24, 35, 42, 58, 70, 92]**, find the exact index of target **${midVal}**.\n\nEnsure invariant mid = low + ((high - low) >> 1) to prevent integer overflow in systems languages.`,
      constraints: [
        `Array is sorted in strictly ascending order`,
        `Time Complexity: O(log N)`,
        `Space Complexity: O(1)`,
      ],
      smartThinking: {
        intuition: 'At each comparison with the middle element, we eliminate half of the remaining search space, giving logarithmic O(log N) runtime.',
        stepByStep: [
          '1. Set low = 0 and high = len(arr) - 1.',
          '2. While low <= high, compute mid = low + (high - low) // 2.',
          '3. If arr[mid] == target, return mid.',
          '4. If arr[mid] < target, search right half (low = mid + 1).',
          '5. If arr[mid] > target, search left half (high = mid - 1).',
        ],
        invariantRule: 'If the target exists in the array, it is guaranteed to lie in the range [low, high].',
        edgeCaseWarning: 'Use mid = low + ((high - low) >> 1) to prevent 32-bit integer overflow in compiled languages.',
      },
      starterCode: getStarterCode('binary', lang),
      codeSnippet: getCodeForBinarySearch(lang, midVal),
      testCases: [
        {
          id: 'tc-1',
          name: 'Case 1 (Exact Match)',
          input: `arr = [10, 20, 30, 40, 50], target = 40`,
          expectedOutput: `3`,
          explanation: `Element 40 is at index 3.`,
        },
        {
          id: 'tc-edge',
          name: 'Edge Case (Mid Converge)',
          input: `arr = [12, 24, 35, 42, 58, 70, 92], target = 42`,
          expectedOutput: `3`,
          explanation: `Index 3 stores 42.`,
          isEdgeCase: true,
        },
      ],
      timeComplexity: 'O(log N) iterations',
      spaceComplexity: 'O(1)',
      algorithmInvariant: 'Target element is guaranteed to reside within the closed interval [low, high] at each step.',
      killerInput: `Find index of target 42 in [12, 24, 35, 42, 58, 70, 92]:`,
      correctAnswer: '3',
      acceptableAnswers: ['3', 'index=3'],
      hint: `Initial low = 0, high = 6. Mid = 0 + 3 = 3. arr[3] is 42!`,
      xpReward,
      coinReward,
      traceSteps: [
        { step: 1, title: 'Low=0, High=6', description: 'mid = 0 + (6-0)//2 = 3.' },
        { step: 2, title: 'Compare arr[3] == 42', description: 'arr[3] is 42, immediate match at index 3.' },
      ],
    };
  } else {
    // Dynamic Programming / Fibonacci / Coin Change
    const steps = 5 + (cycle % 4);
    // Number of distinct ways to climb n stairs with step 1 or 2 is Fib(n+1)
    const fibWays = [0, 1, 2, 3, 5, 8, 13, 21, 34, 55];
    const ways = fibWays[steps] || 8;
    return {
      id: `dsa-dp-stairs-${level}`,
      level,
      track: 'dsa',
      language: lang,
      title: 'Climbing Stairs Dynamic Programming Invariant',
      difficulty,
      acceptanceRate: '54.7%',
      topicTags: ['Dynamic Programming', 'Memoization', 'State Transition'],
      description: `You are climbing a staircase that takes **n = ${steps}** steps to reach the top. Each time you can climb either **1** or **2** steps. In how many distinct ways can you climb to the top?\n\nFormulate the recurrence: dp[i] = dp[i-1] + dp[i-2] with base cases dp[1]=1, dp[2]=2.`,
      constraints: [
        `1 <= n <= 45`,
        `Time Complexity: O(N) using tabulation`,
        `Space Complexity: O(1) using 2 state variables`,
      ],
      smartThinking: {
        intuition: 'To reach step n, you must arrive from either step n-1 (with a 1-step jump) or step n-2 (with a 2-step jump). Thus, ways(n) = ways(n-1) + ways(n-2).',
        stepByStep: [
          '1. Base cases: for n=1 return 1, for n=2 return 2.',
          '2. Maintain two rolling variables: prev2 = 1, prev1 = 2.',
          '3. For i from 3 to n: curr = prev1 + prev2; update prev2 = prev1, prev1 = curr.',
          '4. Return prev1 in O(N) time and O(1) space.',
        ],
        invariantRule: 'Dynamic Programming state transition: dp[i] = dp[i-1] + dp[i-2].',
        edgeCaseWarning: 'Avoid exponential O(2^N) recursion without memoization!',
      },
      starterCode: getStarterCode('stairs', lang),
      codeSnippet: getCodeForClimbingStairs(lang, steps),
      testCases: [
        {
          id: 'tc-1',
          name: 'Case 1 (n=3)',
          input: `n = 3`,
          expectedOutput: `3`,
          explanation: `1+1+1, 1+2, 2+1 -> 3 ways.`,
        },
        {
          id: 'tc-2',
          name: 'Case 2 (n=4)',
          input: `n = 4`,
          expectedOutput: `5`,
          explanation: `5 distinct ways.`,
        },
        {
          id: 'tc-edge',
          name: 'Hidden Edge Case (Killer Test)',
          input: `n = ${steps}`,
          expectedOutput: `${ways}`,
          explanation: `dp[${steps}] computes to ${ways}.`,
          isEdgeCase: true,
        },
      ],
      timeComplexity: 'O(N) iterations',
      spaceComplexity: 'O(1) rolling variables',
      algorithmInvariant: 'The number of ways to reach step i is strictly the sum of reaching step i-1 and step i-2.',
      killerInput: `Calculate the distinct ways for n = ${steps}:`,
      correctAnswer: `${ways}`,
      acceptableAnswers: [`${ways}`, `ways=${ways}`],
      hint: `For n=1: 1, n=2: 2, n=3: 3, n=4: 5, n=5: 8, n=6: 13. Your n is ${steps}.`,
      xpReward,
      coinReward,
      traceSteps: [
        { step: 1, title: 'Base States', description: 'dp[1] = 1, dp[2] = 2.' },
        { step: 2, title: 'Step-by-step rolling addition', description: `Compute consecutive sums up to n=${steps}. Result is ${ways}.` },
      ],
    };
  }
}

// --------------------------------------------------------------------------
// 2. DATA SCIENCE & MACHINE LEARNING GENERATOR
// --------------------------------------------------------------------------
function generateDataScienceChallenge(lang: Language, level: number): LeetCodeChallenge {
  const seed = (level - 1) % 4;
  const cycle = Math.floor((level - 1) / 4);

  const difficulty: DifficultyLevel = level <= 2 ? 'Easy' : level <= 5 ? 'Medium' : 'Hard';
  const xpReward = 110 + level * 25;
  const coinReward = 20 + level * 5;

  if (seed === 0) {
    // Confusion Matrix: Precision & Recall calculation
    const tp = 80 + cycle * 10;
    const fp = 20;
    const fn = 20;
    // Precision = TP / (TP + FP) = tp / (tp + 20)
    const precisionPct = Math.round((tp / (tp + fp)) * 100);
    return {
      id: `ds-precision-${level}`,
      level,
      track: 'datascience',
      language: lang === 'sql' ? 'sql' : 'python',
      title: 'Precision Metric Under Class Imbalance',
      difficulty,
      acceptanceRate: '68.5%',
      topicTags: ['Machine Learning Metrics', 'Classification', 'Precision & Recall'],
      description: `In an AI fraud detection model, we evaluate the predictions against ground truth labels.\n\nCounts:\n- True Positives (TP) = **${tp}** (Frauds correctly flagged)\n- False Positives (FP) = **${fp}** (Legitimate transactions flagged as fraud)\n- False Negatives (FN) = **${fn}** (Frauds missed by model)\n\nCalculate the **Precision** percentage (rounded to integer): **Precision = TP / (TP + FP) * 100**.\nDo not confuse precision with recall (TP / (TP + FN))!`,
      constraints: [
        `0 <= TP, FP, FN <= 10^6`,
        `Handle ZeroDivisionError if TP + FP == 0`,
      ],
      starterCode: `def compute_precision(tp: int, fp: int, fn: int) -> int:
    # TODO: Calculate Precision percentage (0 to 100)
    # Formula: TP / (TP + FP) * 100 (rounded to integer)
    # Be careful: Handle case where TP + FP == 0
    
    return 0`,
      codeSnippet: `def compute_precision(tp: int, fp: int, fn: int) -> int:
    # Notice: Recall uses FN, but Precision measures purity of positive predictions!
    total_predicted_positive = tp + fp
    if total_predicted_positive == 0:
        return 0
    precision = (tp / total_predicted_positive) * 100
    return round(precision)

# Running on current test set:
result = compute_precision(tp=${tp}, fp=${fp}, fn=${fn})
print(result)`,
      testCases: [
        {
          id: 'tc-1',
          name: 'Case 1 (Standard Balance)',
          input: `tp = 50, fp = 50, fn = 10`,
          expectedOutput: `50`,
          explanation: `50 / (50 + 50) = 0.50 -> 50%`,
        },
        {
          id: 'tc-edge',
          name: 'Killer Edge Case',
          input: `tp = ${tp}, fp = ${fp}, fn = ${fn}`,
          expectedOutput: `${precisionPct}`,
          explanation: `${tp} / (${tp} + ${fp}) = ${precisionPct}%`,
          isEdgeCase: true,
        },
      ],
      timeComplexity: 'O(1) scalar arithmetic',
      spaceComplexity: 'O(1)',
      algorithmInvariant: 'Precision penalizes False Positives. If a spam filter has low precision, critical emails land in the spam folder.',
      killerInput: `What is the integer precision percentage for TP=${tp}, FP=${fp}?`,
      correctAnswer: `${precisionPct}`,
      acceptableAnswers: [`${precisionPct}`, `${precisionPct}%`],
      hint: `Precision = ${tp} / (${tp} + ${fp}) = ${tp} / ${tp + fp} = ${precisionPct}%.`,
      xpReward,
      coinReward,
      traceSteps: [
        { step: 1, title: 'Sum Predicted Positives', description: `TP + FP = ${tp} + ${fp} = ${tp + fp}.` },
        { step: 2, title: 'Divide and Scale', description: `(${tp} / ${tp + fp}) * 100 = ${precisionPct}%.` },
      ],
    };
  } else if (seed === 1) {
    // NumPy Broadcasting Dimension Expansion
    return {
      id: `ds-broadcasting-${level}`,
      level,
      track: 'datascience',
      language: 'python',
      title: 'NumPy Array Broadcasting & Vectorized Masking',
      difficulty,
      acceptanceRate: '61.4%',
      topicTags: ['NumPy', 'Vectorization', 'Array Shape Alignment'],
      description: `When operating on two arrays in NumPy, dimensions are compared element-wise starting from trailing dimensions. Two dimensions are compatible when: 1. They are equal, or 2. One of them is 1.\n\nGiven matrix A of shape (3, 1) containing [[2], [4], [6]] and vector B of shape (3,) containing [1, 2, 3].\nWhat is the sum of all elements in the broadcasted result (A * B)?`,
      constraints: [
        `Shape A: (3, 1) -> broadcasts to (3, 3)`,
        `Shape B: (3,) -> broadcasts to (3, 3)`,
        `Strict vectorized operations (no Python for-loops)`,
      ],
      starterCode: `import numpy as np

def compute_broadcast_sum(A, B) -> int:
    # TODO: Perform element-wise matrix multiplication using NumPy broadcasting
    # Return scalar sum of all elements in the resulting (3, 3) matrix
    
    return 0`,
      codeSnippet: `import numpy as np

A = np.array([[2], [4], [6]])  # shape (3, 1)
B = np.array([1, 2, 3])         # shape (3,)

# Broadcasting expands:
# A becomes [[2, 2, 2], [4, 4, 4], [6, 6, 6]]
# B becomes [[1, 2, 3], [1, 2, 3], [1, 2, 3]]
C = A * B
# Matrix C:
# Row 0: [2, 4, 6]   -> sum = 12
# Row 1: [4, 8, 12]  -> sum = 24
# Row 2: [6, 12, 18] -> sum = 36
total_sum = int(np.sum(C))
print(total_sum)`,
      testCases: [
        {
          id: 'tc-1',
          name: 'Standard Broadcasting',
          input: `A = [[2], [4], [6]], B = [1, 2, 3]`,
          expectedOutput: `72`,
          explanation: `Sum of row sums: 12 + 24 + 36 = 72.`,
        },
      ],
      timeComplexity: 'O(M * N) vectorized SIMD operations',
      spaceComplexity: 'O(M * N) broadcasted product',
      algorithmInvariant: 'Dimensions of size 1 are virtually copied to match the larger dimension without physical memory duplication.',
      killerInput: `Calculate the total scalar sum of matrix C (A * B):`,
      correctAnswer: '72',
      acceptableAnswers: ['72', 'sum=72'],
      hint: `Row 0 sum is 12, Row 1 sum is 24, Row 2 sum is 36. 12 + 24 + 36 = 72.`,
      xpReward,
      coinReward,
      traceSteps: [
        { step: 1, title: 'Broadcast Shape Determination', description: '(3, 1) x (1, 3) yields (3, 3) matrix.' },
        { step: 2, title: 'Evaluate Row 0', description: '2 * [1, 2, 3] = [2, 4, 6], sum = 12.' },
        { step: 3, title: 'Evaluate Row 1', description: '4 * [1, 2, 3] = [4, 8, 12], sum = 24.' },
        { step: 4, title: 'Evaluate Row 2', description: '6 * [1, 2, 3] = [6, 12, 18], sum = 36.' },
        { step: 5, title: 'Grand Total', description: '12 + 24 + 36 = 72.' },
      ],
    };
  } else {
    // SQL Aggregation / Window Rank
    const offset = 200 + cycle * 50;
    return {
      id: `ds-sql-window-${level}`,
      level,
      track: 'datascience',
      language: 'sql',
      title: 'SQL Running Total & 3-Valued Null Exclusion',
      difficulty,
      acceptanceRate: '56.9%',
      topicTags: ['SQL', 'Window Functions', 'Null Handling', 'Data Wrangling'],
      description: `In data analytics, calculating running revenue with window functions must account for NULL entries. NULL in SQL arithmetic produces NULL unless COALESCE is applied.\n\nTransactions table:\n| id | amount |\n|---|---|\n| 1 | 100 |\n| 2 | NULL |\n| 3 | ${offset} |\n\nQuery uses COALESCE(amount, 0) to compute cumulative running total. What is the cumulative running total after id 3?`,
      constraints: [
        `Strict adherence to ANSI SQL 3-Valued Logic`,
        `SUM() OVER (ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)`,
      ],
      starterCode: `-- TODO: Write your SQL query here
-- Compute running total of amount with COALESCE to safely handle NULL values
SELECT 
    id, 
    amount
    -- Add your window function here:
FROM transactions;`,
      codeSnippet: `SELECT 
    id, 
    amount,
    SUM(COALESCE(amount, 0)) OVER (
        ORDER BY id 
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS running_total
FROM transactions;`,
      testCases: [
        {
          id: 'tc-1',
          name: 'Running Sum Evaluation',
          input: `id 1: 100, id 2: NULL, id 3: ${offset}`,
          expectedOutput: `${100 + offset}`,
          explanation: `100 + 0 + ${offset} = ${100 + offset}`,
        },
      ],
      timeComplexity: 'O(N log N) due to ORDER BY window partitioning',
      spaceComplexity: 'O(N) result set',
      algorithmInvariant: 'COALESCE transforms SQL UNKNOWN into zero, preserving arithmetic continuity across rows.',
      killerInput: `What is the running total at row id 3 (amount=${offset})?`,
      correctAnswer: `${100 + offset}`,
      acceptableAnswers: [`${100 + offset}`],
      hint: `Row 1 = 100. Row 2 = 100 + 0 = 100. Row 3 = 100 + ${offset} = ${100 + offset}.`,
      xpReward,
      coinReward,
      traceSteps: [
        { step: 1, title: 'Row 1', description: 'running_total = 100.' },
        { step: 2, title: 'Row 2 (NULL handled)', description: 'COALESCE(NULL, 0) -> 100 + 0 = 100.' },
        { step: 3, title: 'Row 3', description: `100 + ${offset} = ${100 + offset}.` },
      ],
    };
  }
}

// --------------------------------------------------------------------------
// 3. SYSTEM DESIGN & BACKEND GENERATOR
// --------------------------------------------------------------------------
function generateSystemDesignChallenge(lang: Language, level: number): LeetCodeChallenge {
  const seed = (level - 1) % 3;
  const cycle = Math.floor((level - 1) / 3);

  const difficulty: DifficultyLevel = level <= 3 ? 'Easy' : level <= 6 ? 'Medium' : 'Hard';
  const xpReward = 120 + level * 30;
  const coinReward = 20 + level * 5;

  if (seed === 0) {
    // Token Bucket Rate Limiting
    const capacity = 10 + cycle * 5;
    const refillRatePerSec = 2;
    // Initial tokens = capacity. At t=0, 8 tokens consumed.
    // 3 seconds elapse -> 3 * 2 = 6 tokens added. Current = (capacity - 8) + 6 = capacity - 2.
    // Then 4 tokens requested. Can they be served? Remaining tokens = (capacity - 2) - 4 = capacity - 6.
    const remainingTokens = capacity - 6;
    return {
      id: `sys-token-bucket-${level}`,
      level,
      track: 'systemdesign',
      language: lang,
      title: 'Token Bucket Rate Limiter State Machine',
      difficulty,
      acceptanceRate: '59.1%',
      topicTags: ['Distributed Systems', 'Rate Limiting', 'Token Bucket', 'Concurrency'],
      description: `A backend API gateway uses the **Token Bucket** algorithm to prevent DDoS attacks and enforce per-tenant quotas.\n\nSpecifications:\n- Maximum bucket capacity = **${capacity} tokens**\n- Refill rate = **${refillRatePerSec} tokens/second**\n- Initial state: Bucket is 100% full (${capacity} tokens).\n\nTimeline of events:\n1. At t = 0s: Request A consumes **8 tokens**.\n2. At t = 3s: Bucket refills for 3 elapsed seconds.\n3. At t = 3s: Request B consumes **4 tokens**.\n\nHow many tokens remain in the bucket after Request B is processed?`,
      constraints: [
        `Tokens cannot exceed max capacity (${capacity})`,
        `Atomic compare-and-swap (CAS) thread safety`,
      ],
      starterCode: getStarterCodeForSystemDesign('tokenbucket', lang, capacity, refillRatePerSec),
      codeSnippet: getCodeForTokenBucket(lang, capacity, refillRatePerSec),
      testCases: [
        {
          id: 'tc-1',
          name: 'Timeline Trace',
          input: `Capacity=${capacity}, Refill=2/s, Consumed: 8 then 4 after 3s`,
          expectedOutput: `${remainingTokens}`,
          explanation: `Initial=${capacity}. t=0: ${capacity}-8. t=3s: +6 tokens -> ${capacity}-2. t=3s: -4 tokens -> ${remainingTokens}.`,
        },
      ],
      timeComplexity: 'O(1) memory lookup per request',
      spaceComplexity: 'O(1) per client key',
      algorithmInvariant: 'current_tokens = min(capacity, previous_tokens + elapsed_seconds * refill_rate).',
      killerInput: `Calculate tokens remaining in bucket after t=3s Request B:`,
      correctAnswer: `${remainingTokens}`,
      acceptableAnswers: [`${remainingTokens}`, `tokens=${remainingTokens}`],
      hint: `Initial: ${capacity}. After 8 consumed: ${capacity - 8}. Refill 3s * 2 = 6 tokens -> ${capacity - 2}. Consume 4 -> ${remainingTokens}.`,
      xpReward,
      coinReward,
      traceSteps: [
        { step: 1, title: 't=0: Initial Burst', description: `${capacity} - 8 = ${capacity - 8} tokens.` },
        { step: 2, title: 't=3s: Refill Event', description: `Elapsed: 3s * 2 tokens/s = +6 tokens. New balance = ${capacity - 8 + 6} = ${capacity - 2}.` },
        { step: 3, title: 't=3s: Request B Consumption', description: `${capacity - 2} - 4 = ${remainingTokens} tokens.` },
      ],
    };
  } else if (seed === 1) {
    // LRU Cache Eviction Policy
    return {
      id: `sys-lru-cache-${level}`,
      level,
      track: 'systemdesign',
      language: lang,
      title: 'LRU Cache Eviction with O(1) Doubly-Linked List',
      difficulty,
      acceptanceRate: '51.8%',
      topicTags: ['Caching', 'LRU', 'Hash Map + Doubly Linked List', 'O(1) Invariant'],
      description: `An in-memory cache has capacity = **2**.\n\nOperations:\n1. put("A", 10)\n2. put("B", 20)\n3. get("A") -> marks "A" as most recently used (MRU)\n4. put("C", 30) -> triggers eviction of the Least Recently Used (LRU) key!\n\nWhich key was evicted from the cache during step 4?`,
      constraints: [
        `Capacity: 2`,
        `O(1) get() and put() time complexity using Doubly Linked List + Hash Map`,
      ],
      starterCode: getStarterCodeForSystemDesign('lru', lang),
      codeSnippet: getCodeForLruCache(lang),
      testCases: [
        {
          id: 'tc-1',
          name: 'Eviction Check',
          input: `put(A), put(B), get(A), put(C)`,
          expectedOutput: `B`,
          explanation: `Since A was accessed in step 3, B became the least recently used element and was evicted when C arrived.`,
        },
      ],
      timeComplexity: 'O(1) for both get and put',
      spaceComplexity: 'O(Capacity)',
      algorithmInvariant: 'Accessing a key (get or put) moves its node to the head of the doubly-linked list. Eviction always removes the tail.',
      killerInput: `Which key letter ("A", "B", or "C") was evicted?`,
      correctAnswer: 'B',
      acceptableAnswers: ['B', '"B"', 'key=B'],
      hint: `A was accessed right before C was inserted. Therefore, B was the oldest unaccessed item.`,
      xpReward,
      coinReward,
      traceSteps: [
        { step: 1, title: 'put(A), put(B)', description: 'Order (MRU -> LRU): [B, A].' },
        { step: 2, title: 'get(A) Access', description: 'A promoted to head: [A, B]. B is now LRU tail.' },
        { step: 3, title: 'put(C) Eviction', description: 'Tail B is evicted! New order: [C, A].' },
      ],
    };
  } else {
    // Database Quorum Consensus (CAP Theorem)
    return {
      id: `sys-quorum-cap-${level}`,
      level,
      track: 'systemdesign',
      language: lang,
      title: 'Distributed Database Quorum Invariant (R + W > N)',
      difficulty,
      acceptanceRate: '63.2%',
      topicTags: ['Distributed Systems', 'Consensus', 'CAP Theorem', 'Quorum Replication'],
      description: `In a distributed masterless database cluster (like Cassandra or DynamoDB) with **N = 5 nodes**.\nTo guarantee strong read-your-writes consistency without stale data, the quorum invariant states: **Read Quorum (R) + Write Quorum (W) > N**.\n\nIf the write configuration writes to **W = 3 nodes**, what is the minimum read quorum **R** required to guarantee that at least one node read contains the latest write?`,
      constraints: [
        `R + W > N strictly required for overlap`,
        `N = 5, W = 3`,
      ],
      starterCode: getStarterCodeForSystemDesign('quorum', lang),
      codeSnippet: getCodeForQuorum(lang),
      testCases: [
        {
          id: 'tc-1',
          name: 'Quorum Overlap Proof',
          input: `N = 5, W = 3`,
          expectedOutput: `3`,
          explanation: `R must be > 2, so minimum integer R is 3. 3 + 3 = 6 > 5 (guaranteed 1 node overlap via Pigeonhole Principle).`,
        },
      ],
      timeComplexity: 'O(1) quorum negotiation',
      spaceComplexity: 'O(1)',
      algorithmInvariant: 'Pigeonhole principle: If you write to 3 nodes out of 5 and read from 3 nodes out of 5, at least one node must belong to both sets.',
      killerInput: `What is the minimum integer value for Read Quorum R?`,
      correctAnswer: '3',
      acceptableAnswers: ['3', 'R=3'],
      hint: `R > N - W -> R > 5 - 3 -> R > 2. Smallest integer is 3.`,
      xpReward,
      coinReward,
      traceSteps: [
        { step: 1, title: 'State Formula', description: 'R + W > N.' },
        { step: 2, title: 'Substitute N=5, W=3', description: 'R + 3 > 5 => R > 2.' },
        { step: 3, title: 'Minimum Integer', description: 'Minimum integer strictly greater than 2 is 3.' },
      ],
    };
  }
}

// --------------------------------------------------------------------------
// 4. AI CODE AUDITING & P.A.C.E. GENERATOR
// --------------------------------------------------------------------------
function generateAiAuditChallenge(lang: Language, level: number): LeetCodeChallenge {
  const seed = (level - 1) % 3;
  const cycle = Math.floor((level - 1) / 3);

  const difficulty: DifficultyLevel = level <= 2 ? 'Easy' : level <= 5 ? 'Medium' : 'Hard';
  const xpReward = 100 + level * 20;
  const coinReward = 15 + level * 5;

  // 4.1 PYTHON AI AUDIT CHALLENGES (ALL LEVELS IN PYTHON)
  if (lang === 'python') {
    if (seed === 0) {
      // Python Mutable Default trap
      return {
        id: `ai-audit-py-mutable-${level}`,
        level,
        track: 'ai-audit',
        language: 'python',
        title: 'AI Hallucination: Mutable Default List Binding',
        difficulty,
        acceptanceRate: '48.9%',
        topicTags: ['Python Internals', 'Mutable Defaults', 'AI Hallucination Trap'],
        description: `The developer prompted an LLM: *"Write a fast function to add an ID to an in-memory session list."*\nThe AI generated:
\`\`\`python
def register_session(session_id, active_list=[]):
    active_list.append(session_id)
    return len(active_list)
\`\`\`
The AI claimed: *"Each call without a second parameter creates a fresh new list."*\n\nTrace the execution:
1. \`register_session('user_1')\`
2. \`register_session('user_2')\`
3. \`register_session('user_3')\`\n\nWhat is the integer return value of the 3rd function call?`,
        constraints: [
          `Python evaluates default argument expressions once at function definition time, NOT at invocation time!`,
        ],
        aiBugHunter: {
          aiModelName: 'GPT-4 Code Assistant',
          aiPrompt: 'Write a fast function to add an ID to an in-memory session list and return active count.',
          aiClaim: 'This function is clean, self-contained, and creates a fresh empty list on each call if no list is passed.',
          buggyCode: `def register_session(session_id, active_list=[]):\n    active_list.append(session_id)\n    return len(active_list)`,
          bugCategory: 'Mutable Default Argument Memory Leak',
          bugExplanation: 'Python evaluates default arguments once at definition time. The list persists across all function calls across the process lifetime!',
          killerInput: 'Calling register_session("user_1") then register_session("user_2") causes list length to grow across calls instead of remaining isolated.',
          suggestedKillerInputs: [
            'Multiple consecutive calls without active_list argument',
            'register_session("user_1"), then register_session("user_2")',
            'Concurrent HTTP request simulation sharing the same default list',
          ],
          attackScenarios: [
            {
              id: 'call-explicit',
              label: 'Happy Path: Explicit List Passed',
              input: 'register_session("user_1", active_list=[])',
              breaksAi: false,
              resultOutput: '1 (New list allocated by caller)',
              reason: 'Caller explicitly passed a new list, so default argument was not used.',
            },
            {
              id: 'call-default-leak',
              label: 'Killer Input: 3 Sequential Default Calls',
              input: 'register_session("user_1"); register_session("user_2"); register_session("user_3")',
              breaksAi: true,
              resultOutput: 'Length = 3 (Expected isolated length: 1)',
              reason: 'Session state leaked across requests! The AI assumed a new list is created on each call, but Python shared the single mutable default across all 3 calls!',
            },
          ],
        },
        starterCode: `# AI CODE AUDIT: The AI code leaked state via mutable default:
# def register_session(session_id, active_list=[]):
# Fix the signature and body so active_list does NOT leak across calls!
def register_session(session_id: str, active_list=None):
    # TODO: Fix mutable default argument so sessions remain isolated
    pass`,
        codeSnippet: `def register_session(session_id, active_list=None):
    if active_list is None:
        active_list = []
    active_list.append(session_id)
    return len(active_list)`,
        testCases: [
          {
            id: 'tc-1',
            name: 'Single Call Session',
            input: `session_id = 'user_1'`,
            expectedOutput: `1`,
            explanation: `A single call should register user_1 and return active count of 1.`,
          },
          {
            id: 'tc-2',
            name: 'Killer Case: Consecutive Default Calls',
            input: `register_session('user_1'); register_session('user_2')`,
            expectedOutput: `1`,
            explanation: `Each call without passing active_list MUST create a fresh isolated list. The second call must return 1, NOT 2!`,
            isEdgeCase: true,
          },
        ],
        timeComplexity: 'O(1) append',
        spaceComplexity: 'O(N) accumulating indefinitely across application lifetime',
        algorithmInvariant: 'In Python, default arguments are evaluated once when the function is defined. A mutable default is shared across every invocation.',
        killerInput: `What is the integer return value of the third call register_session('user_3')?`,
        correctAnswer: '3',
        acceptableAnswers: ['3', 'len=3'],
        hint: `The AI incorrectly assumed len would be 1. But because the list persists, it has 3 items!`,
        xpReward,
        coinReward,
        traceSteps: [
          { step: 1, title: 'Function Definition', description: 'active_list=[] is allocated in memory once.' },
          { step: 2, title: 'Call 1', description: 'Appends user_1. Length = 1.' },
          { step: 3, title: 'Call 2', description: 'Appends user_2 to the SAME list. Length = 2.' },
          { step: 4, title: 'Call 3', description: 'Appends user_3 to the SAME list. Length = 3.' },
        ],
      };
    } else if (seed === 1) {
      // Python Late-Binding Closures in Comprehension
      return {
        id: `ai-audit-py-closure-${level}`,
        level,
        track: 'ai-audit',
        language: 'python',
        title: 'AI Hallucination: Late-Binding Closures in Lambda Multipliers',
        difficulty,
        acceptanceRate: '42.7%',
        topicTags: ['Python Internals', 'Closures', 'Late Binding Scope'],
        description: `An LLM was prompted: *"Create a list of 4 multiplier functions where func[i](x) multiplies x by i (i from 0 to 3)."*\nThe AI generated:
\`\`\`python
def create_multipliers():
    return [lambda x: i * x for i in range(4)]
\`\`\`
The AI claimed: *"Calling [f(2) for f in create_multipliers()] returns [0, 2, 4, 6]."\n\nIn Python, closures bind variables by reference, NOT by value at definition time! When the functions are called after the loop completes, \`i = 3\`.\n\nWhat is the integer return value of calling the FIRST function \`create_multipliers()[0](2)\`?`,
        constraints: [
          `Python closures look up variable 'i' at invocation time in enclosing scope.`,
        ],
        aiBugHunter: {
          aiModelName: 'DeepSeek-Coder v2',
          aiPrompt: 'Create a list of 4 multiplier functions where func[i](x) multiplies x by i.',
          aiClaim: 'Each lambda captures its current loop iteration value i cleanly.',
          buggyCode: `def create_multipliers():\n    return [lambda x: i * x for i in range(4)]`,
          bugCategory: 'Late Binding Variable Reference in Closures',
          bugExplanation: 'Python closures do not snapshot loop variables. When the lambda runs, i is looked up in the surrounding scope, which has finished at i = 3!',
          killerInput: 'Calling create_multipliers()[0](2) returns 6 instead of expected 0!',
          suggestedKillerInputs: [
            'funcs = create_multipliers(); funcs[0](2)',
            '[f(10) for f in create_multipliers()]',
          ],
          attackScenarios: [
            {
              id: 'py-late-bind',
              label: 'Killer Input: Call funcs[0](2)',
              input: 'create_multipliers()[0](2)',
              breaksAi: true,
              resultOutput: '6 (Expected: 0)',
              reason: 'i has reached 3 in the loop! The first lambda computes 3 * 2 = 6 instead of 0 * 2 = 0!',
            },
          ],
        },
        starterCode: `# AI CODE AUDIT: Fix the late-binding closure bug!
# The AI returned: [lambda x: i * x for i in range(4)]
def create_multipliers():
    # TODO: Bind current loop iteration value to avoid late-binding
    pass`,
        codeSnippet: `def create_multipliers():
    return [lambda x, i=i: i * x for i in range(4)]

funcs = create_multipliers()
print(funcs[0](2)) # Correctly outputs 0!`,
        testCases: [
          {
            id: 'tc-1',
            name: 'First Multiplier func[0](2)',
            input: `funcs = create_multipliers(); funcs[0](2)`,
            expectedOutput: `0`,
            explanation: `0 * 2 = 0. If late-binding bug exists, this incorrectly returns 6!`,
          },
          {
            id: 'tc-2',
            name: 'Second Multiplier func[1](2)',
            input: `funcs = create_multipliers(); funcs[1](2)`,
            expectedOutput: `2`,
            explanation: `1 * 2 = 2.`,
          },
          {
            id: 'tc-3',
            name: 'Killer Case: Last Multiplier func[3](2)',
            input: `funcs = create_multipliers(); funcs[3](2)`,
            expectedOutput: `6`,
            explanation: `3 * 2 = 6.`,
            isEdgeCase: true,
          },
        ],
        timeComplexity: 'O(1) invocation',
        spaceComplexity: 'O(1) per closure',
        algorithmInvariant: 'To snapshot variable state in Python closures, bind it to a default argument: lambda x, i=i: i * x.',
        killerInput: `What is the integer output of create_multipliers()[0](2)?`,
        correctAnswer: '6',
        acceptableAnswers: ['6', 'val=6'],
        hint: `Loop finishes at i = 3. So funcs[0] computes 3 * 2 = 6!`,
        xpReward,
        coinReward,
        traceSteps: [
          { step: 1, title: 'Comprehension Loop Completes', description: 'Variable i advances 0, 1, 2, 3 and remains 3 in scope.' },
          { step: 2, title: 'Call funcs[0](2)', description: 'Lambda evaluates i * x with i=3 and x=2 -> 6.' },
        ],
      };
    } else {
      // Python 'is' vs '==' Small Integer Cache Trap
      return {
        id: `ai-audit-py-is-equality-${level}`,
        level,
        track: 'ai-audit',
        language: 'python',
        title: 'AI Hallucination: Python Integer Identity "is" Caching Trap',
        difficulty,
        acceptanceRate: '51.2%',
        topicTags: ['Python Internals', 'Object Identity', 'Integer Interning'],
        description: `The AI generated an authorization check in Python:\n\`\`\`python
def verify_access_token(token_id: int, expected_id: int) -> bool:
    # AI optimization claim: "Using 'is' compares memory address directly and is faster than '=='"
    return token_id is expected_id
\`\`\`
Python interns small integers in the range **[-5, 256]**. For integers >= 257, CPython allocates distinct objects in memory.\n\nWhen checking \`verify_access_token(1000, 1000)\` where both integers are dynamically created, what does the AI's function return: \`True\` or \`False\`?`,
        constraints: [
          `'is' checks pointer identity (id(a) == id(b)).`,
          `'==' checks value equality (__eq__).`,
        ],
        aiBugHunter: {
          aiModelName: 'Copilot Python Assistant',
          aiPrompt: 'Write a fast check to verify if two integer token IDs are identical.',
          aiClaim: 'Using "is" is 100% safe for integers and faster than standard equality.',
          buggyCode: `def verify_access_token(token_id: int, expected_id: int) -> bool:\n    return token_id is expected_id`,
          bugCategory: 'Reference Identity vs Value Equality Inversion',
          bugExplanation: 'Python only interns integers from -5 to 256. Beyond 256, two identical integers reside at distinct memory addresses, causing "is" to return False!',
          killerInput: 'verify_access_token(1000, 1000) evaluates to False!',
          suggestedKillerInputs: [
            'token_id = 1000, expected_id = 1000',
            'token_id = 257, expected_id = 257',
          ],
          attackScenarios: [
            {
              id: 'py-small-int',
              label: 'Happy Path: Small Integer (100 is 100)',
              input: 'verify_access_token(100, 100)',
              breaksAi: false,
              resultOutput: 'True (Interned in PyLong cache [-5, 256])',
              reason: 'Small integers share the same memory singleton in Python.',
            },
            {
              id: 'py-large-int',
              label: 'Killer Input: Integer >= 257 (1000 is 1000)',
              input: 'verify_access_token(1000, 1000)',
              breaksAi: true,
              resultOutput: 'False (Expected: True)',
              reason: 'Distinct memory addresses! Python does not intern 1000, so "is" returns False, locking valid users out of the system!',
            },
          ],
        },
        starterCode: `# AI CODE AUDIT: Fix the object identity comparison bug!
# The AI returned: return token_id is expected_id  (BUG!)
def verify_access_token(token_id: int, expected_id: int) -> bool:
    # TODO: Fix the comparison logic to check value equality
    pass`,
        codeSnippet: `def verify_access_token(token_id: int, expected_id: int) -> bool:
    return token_id == expected_id # Correct value equality check`,
        testCases: [
          {
            id: 'tc-1',
            name: 'Small Integer Token (Interned Range)',
            input: `token_id = 100, expected_id = 100`,
            expectedOutput: `True`,
            explanation: `Tokens match, function must return True.`,
          },
          {
            id: 'tc-2',
            name: 'Killer Case: Large Integer Token (> 256)',
            input: `token_id = 1000, expected_id = 1000`,
            expectedOutput: `True`,
            explanation: `Tokens match! If 'is' is used, Python memory pointers differ beyond 256 and this incorrectly returns False.`,
            isEdgeCase: true,
          },
        ],
        timeComplexity: 'O(1)',
        spaceComplexity: 'O(1)',
        algorithmInvariant: 'Never use "is" for numbers or strings in Python. Always use "==" unless comparing singletons like None.',
        killerInput: `Does verify_access_token(1000, 1000) return True or False?`,
        correctAnswer: 'False',
        acceptableAnswers: ['False', 'false'],
        hint: `1000 is outside the small integer cache [-5, 256], so distinct objects are created. Return is False!`,
        xpReward,
        coinReward,
        traceSteps: [
          { step: 1, title: 'Integer Allocation', description: 'id(1000) and id(1000) point to two separate heap objects.' },
          { step: 2, title: 'Identity Evaluation', description: 'Pointer comparison fails -> returns False.' },
        ],
      };
    }
  }

  // 4.2 JAVASCRIPT & TYPESCRIPT AI AUDIT CHALLENGES
  if (lang === 'javascript' || lang === 'typescript') {
    if (seed === 0) {
    // JavaScript Type Coercion Trap
    return {
      id: `ai-audit-js-coercion-${level}`,
      level,
      track: 'ai-audit',
      language: 'javascript',
      title: 'AI Hallucination: Implicit Type Coercion Inversion',
      difficulty,
      acceptanceRate: '52.3%',
      topicTags: ['JavaScript', 'Type Coercion', 'Equality Invariants'],
      description: `An AI generated a discount voucher logic snippet in Node.js:\n\`\`\`javascript
const rawInput = "10";
const bonus = 5;
const resultA = rawInput + bonus; // string concatenation
const resultB = rawInput - bonus; // numeric subtraction
\`\`\`\nWhat is the string value of resultA followed by a hyphen and resultB (e.g. "resultA-resultB")?`,
      constraints: [
        `'+' operator with a string triggers string concatenation.`,
        `'-' operator triggers numeric conversion.`,
      ],
      aiBugHunter: {
        aiModelName: 'Copilot Dev',
        aiPrompt: 'Calculate discount bonus on user coupon input string in Node.js.',
        aiClaim: 'JavaScript handles numbers automatically with operator conversion.',
        buggyCode: `const rawInput = "10";\nconst bonus = 5;\nconst resultA = rawInput + bonus;\nconst resultB = rawInput - bonus;`,
        bugCategory: 'Operator Overload String Concatenation Inversion',
        bugExplanation: '+ with a string concatenates ("10" + 5 = "105"), but - coerces to numbers ("10" - 5 = 5).',
        killerInput: 'rawInput = "10", bonus = 5 produces "105" instead of 15.',
        suggestedKillerInputs: [
          'rawInput = "10", bonus = 5',
          'rawInput = "0", bonus = 1',
          'rawInput = "100", bonus = 20',
        ],
        attackScenarios: [
          {
            id: 'js-subtraction',
            label: 'Happy Path: Numeric Subtraction',
            input: 'rawInput = "10", bonus = 5 (using - operator)',
            breaksAi: false,
            resultOutput: '5 (Numeric subtraction coerced "10" to 10)',
            reason: 'The minus operator coerces both operands to numbers.',
          },
          {
            id: 'js-concat-leak',
            label: 'Killer Input: Addition with String "10"',
            input: 'rawInput = "10", bonus = 5 (using + operator)',
            breaksAi: true,
            resultOutput: '"105" (Expected numeric: 15)',
            reason: 'String concatenation! In JavaScript, string + number results in string concatenation ("10" + 5 = "105"), giving customers $105 discount instead of $15!',
          },
        ],
      },
      starterCode: `// AI CODE AUDIT: Fix the type coercion bug!
// The AI code: rawInput + bonus produced string concatenation "105" instead of 15.
function calculateBonus(rawInput, bonus) {
    // TODO: Perform numeric addition and return the total bonus
    return 0;
}`,
      codeSnippet: `function calculateBonus(rawInput, bonus) {
    return Number(rawInput) + Number(bonus);
}
console.log(calculateBonus("10", 5)); // Outputs 15`,
      testCases: [
        {
          id: 'tc-1',
          name: 'String Number Coercion',
          input: `rawInput = "10", bonus = 5`,
          expectedOutput: `15`,
          explanation: `Numeric sum: 10 + 5 = 15. If string concatenation bug is present, it returns "105".`,
        },
        {
          id: 'tc-2',
          name: 'Killer Case: Large Voucher Input',
          input: `rawInput = "100", bonus = 25`,
          expectedOutput: `125`,
          explanation: `Numeric sum: 100 + 25 = 125.`,
          isEdgeCase: true,
        },
      ],
      timeComplexity: 'O(1)',
      spaceComplexity: 'O(1)',
      algorithmInvariant: 'JavaScript overloaded the + operator for string concatenation, while - strictly coerces to Number.',
      killerInput: `Enter the combined string (format: resultA-resultB):`,
      correctAnswer: '105-5',
      acceptableAnswers: ['105-5', '"105-5"'],
      hint: `Remember "10" + 5 is "105", but "10" - 5 is 5. Combined with a hyphen is 105-5.`,
      xpReward,
      coinReward,
      traceSteps: [
        { step: 1, title: 'Evaluate resultA', description: '"10" + 5 -> string concatenation produces "105".' },
        { step: 2, title: 'Evaluate resultB', description: '"10" - 5 -> subtraction coerces string to 10 - 5 = 5.' },
        { step: 3, title: 'Combine', description: '"105-5".' },
      ],
    };
    }
  }

  // 4.3 SQL AI AUDIT CHALLENGES
  if (lang === 'sql') {
    // SQL 3-Valued Logic NULL exclusion
    return {
      id: `ai-audit-sql-null-${level}`,
      level,
      track: 'ai-audit',
      language: 'sql',
      title: 'AI Hallucination: Three-Valued SQL Logic Dropping NULLs',
      difficulty,
      acceptanceRate: '46.1%',
      topicTags: ['SQL', 'Three-Valued Logic', 'Silent Data Loss'],
      description: `The AI claimed: *"To fetch all non-banned users, simply run \`SELECT COUNT(*) FROM users WHERE status != 'BANNED';\`"*\n\nTable users has 5 rows:\n- 2 rows have status = 'ACTIVE'\n- 1 row has status = 'BANNED'\n- 2 rows have status = NULL (new unverified signups)\n\nIn SQL three-valued logic, \`NULL != 'BANNED'\` evaluates to **UNKNOWN** (treated as FALSE by the WHERE clause). How many rows are returned by the AI's query?`,
      constraints: [
        `NULL comparison with any standard operator (=, !=, <, >) yields UNKNOWN.`,
      ],
      aiBugHunter: {
        aiModelName: 'Database AI Copilot',
        aiPrompt: 'Write an SQL query to count all non-banned users in the users table.',
        aiClaim: 'Simply use WHERE status != "BANNED" to retrieve all non-banned users.',
        buggyCode: `SELECT COUNT(*) FROM users WHERE status != 'BANNED';`,
        bugCategory: 'Silent Data Loss via SQL 3-Valued Logic NULL Exclusion',
        bugExplanation: 'In SQL, NULL != "BANNED" evaluates to UNKNOWN, which is treated as FALSE by the WHERE clause! All unverified users with status = NULL are silently lost.',
        killerInput: 'Table with 2 ACTIVE, 1 BANNED, 2 NULL users returns count 2 instead of 4.',
        suggestedKillerInputs: [
          'Rows containing NULL status (unverified signups)',
          'WHERE status != "BANNED" with nullable status column',
        ],
        attackScenarios: [
          {
            id: 'sql-active',
            label: 'Happy Path: Known Statuses Only',
            input: 'Table with 3 ACTIVE and 2 BANNED users',
            breaksAi: false,
            resultOutput: '3 rows (Valid)',
            reason: 'All rows have non-null values, so TRUE/FALSE evaluation works as expected.',
          },
          {
            id: 'sql-null-drop',
            label: 'Killer Input: Table with NULL Status Rows',
            input: 'Table with 2 ACTIVE, 1 BANNED, 2 NULL (new signups)',
            breaksAi: true,
            resultOutput: '2 rows (Expected: 4 rows)',
            reason: 'SQL 3-Valued Logic! NULL != "BANNED" evaluates to UNKNOWN, which the WHERE clause silently drops. 2 real users are vanished from the report!',
          },
        ],
      },
      starterCode: `-- AI CODE AUDIT: Fix the SQL 3-Valued Logic NULL dropping bug!
-- Requirement: Return count of ALL users who are NOT BANNED (including NULL unverified signups).
-- BUGGY AI QUERY BELOW (Currently drops rows where status IS NULL!):
SELECT COUNT(*)
FROM users
WHERE status != 'BANNED';`,
      codeSnippet: `SELECT COUNT(*) 
FROM users 
WHERE status != 'BANNED' OR status IS NULL;
-- Correctly returns all 4 active and unverified users!`,
      testCases: [
        {
          id: 'tc-1',
          name: 'Three-Valued Logic NULL Inclusion',
          input: `5 total users: 2 ACTIVE, 1 BANNED, 2 NULL`,
          expectedOutput: `4`,
          explanation: `In SQL 3VL, NULL != 'BANNED' is UNKNOWN, dropping NULL rows unless explicitly handled with OR status IS NULL or COALESCE. Total count: 4.`,
        },
      ],
      timeComplexity: 'O(N) table scan',
      spaceComplexity: 'O(1)',
      algorithmInvariant: 'SQL uses three-valued logic: TRUE, FALSE, UNKNOWN. WHERE filters keep only rows that evaluate to TRUE.',
      killerInput: `How many rows does the AI query return?`,
      correctAnswer: '2',
      acceptableAnswers: ['2', 'count=2'],
      hint: `The AI thought 5 - 1 = 4. But NULL != 'BANNED' is UNKNOWN, so the 2 NULL rows are excluded. Total count is 2!`,
      xpReward,
      coinReward,
      traceSteps: [
        { step: 1, title: 'Evaluate status = ACTIVE', description: "'ACTIVE' != 'BANNED' -> TRUE (Included)." },
        { step: 2, title: 'Evaluate status = BANNED', description: "'BANNED' != 'BANNED' -> FALSE (Excluded)." },
        { step: 3, title: 'Evaluate status = NULL', description: "NULL != 'BANNED' -> UNKNOWN (Excluded!)." },
        { step: 4, title: 'Total Count', description: '2 rows matched.' },
      ],
    };
  }

  // 4.4 GENERAL SYSTEMS FALLBACK (Go, Java, C++, Rust)
  return {
    id: `ai-audit-${lang}-${level}`,
    level,
    track: 'ai-audit',
    language: lang,
    title: `AI Hallucination: Concurrency & Boundary Invariant in ${lang.toUpperCase()}`,
    difficulty,
    acceptanceRate: '50.0%',
    topicTags: [lang.toUpperCase(), 'Boundary Invariant', 'AI Hallucination'],
    description: `An AI generated a critical data processor in ${lang.toUpperCase()}.\nBecause the AI omitted atomic boundary synchronizations, high-throughput inputs cause race conditions or unhandled pointer exceptions.\n\nInspect the buggy AI code in the simulator and provide the killer input!`,
    constraints: [
      `Strict memory safety and boundary checking required.`,
    ],
    aiBugHunter: {
      aiModelName: 'CodeLlama-34B',
      aiPrompt: `Implement a thread-safe data cache in ${lang}.`,
      aiClaim: 'Safe, low latency, 100% bug free.',
      buggyCode: `// Buggy ${lang} snippet with missing boundary lock`,
      bugCategory: 'Missing Synchronization Boundary Check',
      bugExplanation: `The AI assumed serial single-threaded execution and omitted synchronization in ${lang}.`,
      killerInput: '100 concurrent requests at t=0',
    },
    starterCode: `// Fix the concurrency / boundary bug in ${lang}\n`,
    codeSnippet: `// Solution in ${lang}\n`,
    testCases: [
      {
        id: 'tc-1',
        name: 'Standard Case',
        input: '1',
        expectedOutput: '1',
        explanation: 'Boundary matched.',
      },
    ],
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
    algorithmInvariant: 'Always validate boundaries and thread invariants.',
    killerInput: '1',
    correctAnswer: '1',
    acceptableAnswers: ['1'],
    hint: 'Check synchronization locks.',
    xpReward,
    coinReward,
    traceSteps: [{ step: 1, title: 'Execution', description: 'Trace completed.' }],
  };
}

// Helper code formatters for different languages
function getCodeForTwoPointers(lang: Language, target: number): string {
  switch (lang) {
    case 'cpp':
      return `#include <vector>
#include <iostream>

long long solve(const std::vector<int>& nums, int target = ${target}) {
    int left = 0, right = (int)nums.size() - 1;
    while (left < right) {
        int sum = nums[left] + nums[right];
        if (sum == target) return (long long)nums[left] * nums[right];
        else if (sum < target) left++;
        else right--;
    }
    return -1;
}`;
    case 'java':
      return `public class Solution {
    public static long solve(int[] nums, int target) {
        int left = 0, right = nums.length - 1;
        while (left < right) {
            int sum = nums[left] + nums[right];
            if (sum == target) return (long)nums[left] * nums[right];
            else if (sum < target) left++;
            else right--;
        }
        return -1;
    }
}`;
    case 'rust':
      return `pub fn solve(nums: &[i32], target: i32) -> i64 {
    let mut left = 0;
    let mut right = nums.len() - 1;
    while left < right {
        let sum = nums[left] + nums[right];
        if sum == target {
            return (nums[left] as i64) * (nums[right] as i64);
        } else if sum < target {
            left += 1;
        } else {
            right -= 1;
        }
    }
    -1
}`;
    case 'go':
      return `func Solve(nums []int, target int) int64 {
    left, right := 0, len(nums)-1
    for left < right {
        sum := nums[left] + nums[right]
        if sum == target {
            return int64(nums[left]) * int64(nums[right])
        } else if sum < target {
            left++
        } else {
            right--
        }
    }
    return -1
}`;
    case 'javascript':
    case 'typescript':
      return `function solve(nums: number[], target = ${target}): number {
    let left = 0;
    let right = nums.length - 1;
    while (left < right) {
        const sum = nums[left] + nums[right];
        if (sum === target) return nums[left] * nums[right];
        if (sum < target) left++;
        else right--;
    }
    return -1;
}`;
    case 'python':
    default:
      return `def solve(nums: list[int], target: int = ${target}) -> int:
    left, right = 0, len(nums) - 1
    while left < right:
        curr_sum = nums[left] + nums[right]
        if curr_sum == target:
            return nums[left] * nums[right]
        elif curr_sum < target:
            left += 1
        else:
            right -= 1
    return -1`;
  }
}

function getCodeForSlidingWindow(lang: Language, k: number): string {
  switch (lang) {
    case 'cpp':
      return `#include <vector>
#include <algorithm>

int maxSubarraySum(const std::vector<int>& nums, int k = ${k}) {
    int windowSum = 0;
    for (int i = 0; i < k; ++i) windowSum += nums[i];
    int maxSum = windowSum;
    for (size_t i = k; i < nums.size(); ++i) {
        windowSum += nums[i] - nums[i - k];
        maxSum = std::max(maxSum, windowSum);
    }
    return maxSum;
}`;
    case 'java':
      return `public class Solution {
    public static int maxSubarraySum(int[] nums, int k) {
        int windowSum = 0;
        for (int i = 0; i < k; i++) windowSum += nums[i];
        int maxSum = windowSum;
        for (int i = k; i < nums.length; i++) {
            windowSum += nums[i] - nums[i - k];
            maxSum = Math.max(maxSum, windowSum);
        }
        return maxSum;
    }
}`;
    case 'python':
    default:
      return `def max_subarray_sum(nums: list[int], k: int = ${k}) -> int:
    window_sum = sum(nums[:k])
    max_sum = window_sum
    for i in range(k, len(nums)):
        window_sum += nums[i] - nums[i - k]
        max_sum = max(max_sum, window_sum)
    return max_sum`;
  }
}

function getCodeForBinarySearch(lang: Language, target: number): string {
  switch (lang) {
    case 'cpp':
      return `int binarySearch(const std::vector<int>& arr, int target = ${target}) {
    int low = 0, high = (int)arr.size() - 1;
    while (low <= high) {
        int mid = low + ((high - low) >> 1); // Avoids 32-bit integer overflow
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`;
    case 'python':
    default:
      return `def binary_search(arr: list[int], target: int = ${target}) -> int:
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = low + ((high - low) >> 1)
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`;
  }
}

function getCodeForClimbingStairs(lang: Language, n: number): string {
  switch (lang) {
    case 'cpp':
      return `int climbStairs(int n = ${n}) {
    if (n <= 2) return n;
    int prev2 = 1, prev1 = 2;
    for (int i = 3; i <= n; ++i) {
        int curr = prev1 + prev2;
        prev2 = prev1;
        prev1 = curr;
    }
    return prev1;
}`;
    case 'python':
    default:
      return `def climb_stairs(n: int = ${n}) -> int:
    if n <= 2:
        return n
    prev2, prev1 = 1, 2
    for _ in range(3, n + 1):
        prev2, prev1 = prev1, prev1 + prev2
    return prev1`;
  }
}

function getCodeForQuorum(lang: Language): string {
  if (lang === 'python') {
    return `def calculate_min_read_quorum(N: int = 5, W: int = 3) -> int:
    # Quorum Invariant: R + W > N strictly required for read/write overlap
    # R > N - W  =>  R > 5 - 3 = 2  =>  minimum integer R = 3
    return (N - W) + 1`;
  }
  if (lang === 'javascript' || lang === 'typescript') {
    return `function calculateMinReadQuorum(N = 5, W = 3) {
    // Quorum Invariant: R + W > N strictly required for read/write overlap
    // R > N - W  =>  R > 5 - 3 = 2  =>  minimum integer R = 3
    return (N - W) + 1;
}`;
  }
  return `-- Distributed Database Quorum Formula:
-- R + W > N
-- R > N - W  =>  R > 5 - 3 = 2  =>  R = 3
SELECT (5 - 3) + 1 AS min_read_quorum;`;
}

function getStarterCodeForSystemDesign(
  type: 'tokenbucket' | 'lru' | 'quorum',
  lang: Language,
  capacity = 10,
  rate = 2
): string {
  if (type === 'tokenbucket') {
    if (lang === 'javascript' || lang === 'typescript') {
      return `class TokenBucketRateLimiter {
    constructor(capacity = ${capacity}, refillRate = ${rate}) {
        this.capacity = capacity;
        this.refillRate = refillRate;
        this.tokens = capacity;
        this.lastTimestamp = 0;
    }

    consume(now, tokensRequested) {
        // TODO: Refill tokens based on elapsed seconds and return boolean
        return false;
    }
}`;
    }
    if (lang === 'go') {
      return `type TokenBucketRateLimiter struct {
    Capacity   int
    RefillRate float64
    Tokens     int
}

func (b *TokenBucketRateLimiter) Consume(now float64, requested int) bool {
    // TODO: Calculate refill and return whether request can be served
    return false
}`;
    }
    return `class TokenBucketRateLimiter:
    def __init__(self, capacity: int = ${capacity}, refill_rate: float = ${rate}):
        self.capacity = capacity
        self.refill_rate = refill_rate
        self.tokens = capacity
        self.last_timestamp = 0.0

    def consume(self, now: float, tokens_requested: int) -> bool:
        # TODO: Calculate token refill and check if tokens_requested can be consumed
        return False`;
  }

  if (type === 'lru') {
    if (lang === 'javascript' || lang === 'typescript') {
      return `class LRUCache {
    constructor(capacity = 2) {
        this.capacity = capacity;
        this.cache = new Map();
    }

    get(key) {
        // TODO: Return value and promote key to MRU
        return -1;
    }

    put(key, value) {
        // TODO: Insert key and evict LRU item if capacity exceeded
    }
}`;
    }
    return `class LRUCache:
    def __init__(self, capacity: int = 2):
        self.capacity = capacity

    def get(self, key: str) -> int:
        # TODO: Return value and promote key to MRU head
        return -1

    def put(self, key: str, value: int) -> None:
        # TODO: Insert key-value and evict LRU tail if capacity is exceeded
        pass`;
  }

  // Quorum
  if (lang === 'python') {
    return `def calculate_min_read_quorum(N: int = 5, W: int = 3) -> int:
    # TODO: Calculate minimum integer R such that R + W > N strictly holds
    return 0`;
  }
  if (lang === 'javascript' || lang === 'typescript') {
    return `function calculateMinReadQuorum(N = 5, W = 3) {
    // TODO: Calculate minimum integer R such that R + W > N strictly holds
    return 0;
}`;
  }
  return `-- Distributed Database Quorum Formula: R + W > N
SELECT (5 - 3) + 1 AS min_read_quorum;`;
}

function getCodeForTokenBucket(lang: Language, capacity: number, rate: number): string {
  return `class TokenBucketRateLimiter:
    def __init__(self, capacity: int = ${capacity}, refill_rate: float = ${rate}):
        self.capacity = capacity
        self.refill_rate = refill_rate
        self.tokens = capacity
        self.last_timestamp = 0.0

    def consume(self, now: float, tokens_requested: int) -> bool:
        # Calculate refill based on elapsed wall-clock seconds
        elapsed = now - self.last_timestamp
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_rate)
        self.last_timestamp = now

        if self.tokens >= tokens_requested:
            self.tokens -= tokens_requested
            return True # Allowed
        return False # Rate Limited 429`;
}

function getCodeForLruCache(lang: Language): string {
  return `class LRUCache:
    def __init__(self, capacity: int = 2):
        self.capacity = capacity
        self.cache = {} # Key -> Node
        # Doubly Linked List with dummy Head (MRU) and Tail (LRU)
        # Accessing any key moves its node to Head
        # Exceeding capacity evicts Node before Tail`;
}

export function getStarterCode(type: string, lang: Language): string {
  if (type === 'twosum') {
    if (lang === 'python') {
      return `def solve(nums: list[int], target: int) -> int:
    # TODO: Write your two-pointer logic here
    # 1. Initialize left at 0, right at len(nums) - 1
    # 2. While left < right, check sum vs target
    # 3. Return nums[left] * nums[right] when found
    
    left = 0
    right = len(nums) - 1
    
    # Write your while loop here:
    
    return -1
`;
    }
    if (lang === 'cpp') {
      return `#include <vector>
using namespace std;

long long solve(const vector<int>& nums, int target) {
    // TODO: Write your two-pointer logic here
    int left = 0, right = nums.size() - 1;
    
    // Write your while loop here:
    
    return -1;
}`;
    }
    if (lang === 'java') {
      return `public class Solution {
    public static long solve(int[] nums, int target) {
        // TODO: Write your two-pointer logic here
        int left = 0, right = nums.length - 1;
        
        // Write your while loop here:
        
        return -1;
    }
}`;
    }
    return `function solve(nums, target) {
    // TODO: Write your two-pointer logic here
    let left = 0;
    let right = nums.length - 1;
    
    // Write your while loop here:
    
    return -1;
}`;
  }
  
  if (type === 'sliding') {
    if (lang === 'python') {
      return `def maxSubarraySum(nums: list[int], k: int = 3) -> int:
    # TODO: Calculate maximum contiguous subarray sum of length k in O(N)
    # Hint: Start with initial window sum, then slide by adding incoming and subtracting outgoing.
    
    return 0`;
    }
    return `function maxSubarraySum(nums, k = 3) {
    // TODO: Calculate maximum contiguous subarray sum of length k in O(N)
    
    return 0;
}`;
  }

  if (type === 'binary') {
    if (lang === 'python') {
      return `def binarySearch(arr: list[int], target: int) -> int:
    # TODO: Implement binary search to find target index in O(log N)
    low, high = 0, len(arr) - 1
    
    return -1`;
    }
    return `function binarySearch(arr, target) {
    // TODO: Implement binary search to find target index in O(log N)
    let low = 0, high = arr.length - 1;
    
    return -1;
}`;
  }

  if (type === 'stairs') {
    if (lang === 'python') {
      return `def climbStairs(n: int) -> int:
    # TODO: Return number of distinct ways to reach top using DP
    
    return 0`;
    }
    return `function climbStairs(n) {
    // TODO: Return number of distinct ways to reach top using DP
    
    return 0;
}`;
  }

  return `def solution():\n    # Write your code here\n    return 0`;
}
