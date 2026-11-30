import { Language } from '@/types/game';

export interface PromptChallenge {
  id: string;
  level: number;
  language: Language;
  topic: string;
  difficultyTitle: string;
  xpReward: number;
  coinReward: number;

  // The Engineering Problem
  missionSpec: {
    title: string;
    description: string;
    realWorldContext: string;
  };

  // Phase 1: The Human Prompt (Vague vs Master)
  promptAnalysis: {
    flawedPrompt: string;
    whyPromptFailed: string;
    optimalPrompt: string;
    keyMissingConstraint: string;
  };

  // Phase 2: What the AI Generated
  aiGeneration: {
    aiModel: string;
    aiClaim: string;
    code: string;
    hiddenFlawType: string;
    hiddenFlawExplanation: string;
  };

  // Phase 3: The Verification Challenge for the Player
  verificationChallenge: {
    instruction: string;
    killerInputLabel: string;
    killerInputValue: string;
    expectedAiOutput: string;
    actualCorrectOutput: string;
    inputType: 'text' | 'number';
    hint: string;
  };

  // Phase 4: Educational Breakdown in English
  auditBreakdown: {
    promptLesson: string;
    verificationLesson: string;
    auditSummary: string;
  };

  logicSteps: {
    step: number;
    title: string;
    description: string;
    state?: string;
  }[];
}

export function getPromptChallenge(language: Language, level: number): PromptChallenge {
  const challenges = getLanguageChallenges(language);
  const index = (level - 1) % challenges.length;
  const challenge = challenges[index];

  return {
    ...challenge,
    level,
    xpReward: 30 + Math.min(level * 5, 200),
    coinReward: 10 + Math.min(level * 2, 50),
  };
}

function getLanguageChallenges(language: Language): Omit<PromptChallenge, 'level' | 'xpReward' | 'coinReward'>[] {
  switch (language) {
    case 'python':
      return [
        {
          id: 'py_prompt_1',
          language: 'python',
          topic: 'Mutable Default Argument Hallucination',
          difficultyTitle: 'AI Auditor: Level 1',
          missionSpec: {
            title: 'User Session Activity Tracker',
            description: 'Store incoming user activities in a temporary list and return the total count of activities logged.',
            realWorldContext: 'Production web servers handling concurrent API requests.',
          },
          promptAnalysis: {
            flawedPrompt: 'Write a Python function log_activity(event, events=[]) that appends an event and returns length of events.',
            whyPromptFailed: 'The prompt did not specify that default arguments must be immutable (events=None). The AI took the literal events=[] parameter.',
            optimalPrompt: 'Write a thread-safe Python function log_activity(event, events=None). Never use mutable default arguments. If events is None, initialize a new list.',
            keyMissingConstraint: 'Constraint: Default parameters must be None, not []',
          },
          aiGeneration: {
            aiModel: 'GPT-4o / Claude 3.5 Sonnet',
            aiClaim: 'I have generated log_activity! It creates a fresh events list each time if not provided, completely bug-free.',
            code: `def log_activity(event, events=[10]):\n    events.append(event)\n    return len(events)\n\n# Execution sequence:\ncall1 = log_activity("LOGIN")\ncall2 = log_activity("PURCHASE")\nprint(call2)`,
            hiddenFlawType: 'Persistent Mutable Default List Trap',
            hiddenFlawExplanation: 'Python evaluates default arguments once at definition time. The list [10] is shared across all future function invocations!',
          },
          verificationChallenge: {
            instruction: 'The AI claims call2 returns 2 (initial [10] + 1 item). Manually trace the shared list state across call1 and call2. What does print(call2) actually output?',
            killerInputLabel: 'Exact integer output',
            killerInputValue: '2 calls',
            expectedAiOutput: '2',
            actualCorrectOutput: '3',
            inputType: 'number',
            hint: 'Call 1 appends "LOGIN" to [10] -> [10, "LOGIN"] (len 2). What does Call 2 append to that SAME list?',
          },
          auditBreakdown: {
            promptLesson: 'When prompting AI for Python code, always specify: "Never use mutable default arguments like [] or {}. Use None as default and initialize inside."',
            verificationLesson: 'Always inspect parameter defaults in AI-generated Python functions. If you see def func(a, lst=[]), it is an instant state pollution bug!',
            auditSummary: 'The AI hallucinated that each call creates a new list. In reality, call2 appends to the same list containing 3 items (10, LOGIN, PURCHASE). The true output is 3!',
          },
          logicSteps: [
            { step: 1, title: 'Function Definition', description: 'events=[10] creates a single list object in heap memory once.', state: 'events = [10]' },
            { step: 2, title: 'Call 1: log_activity("LOGIN")', description: 'Appends "LOGIN" to shared heap list. List is now [10, "LOGIN"]. Length = 2.', state: 'len = 2' },
            { step: 3, title: 'Call 2: log_activity("PURCHASE")', description: 'Mutates the EXACT same shared list: [10, "LOGIN", "PURCHASE"]. Length = 3!', state: 'len = 3' },
            { step: 4, title: 'Final Verified Output', description: 'print(call2) prints 3, shattering the AI naive expectation.', state: 'Output = 3' },
          ],
        },
        {
          id: 'py_prompt_2',
          language: 'python',
          topic: 'Late Binding Closure Loop Bug',
          difficultyTitle: 'AI Auditor: Level 2',
          missionSpec: {
            title: 'Dynamic Multiplier Generator',
            description: 'Create a list of multiplier functions that multiply an input by 0, 1, 2, 3.',
            realWorldContext: 'Callback generators, event handlers, and data transformations.',
          },
          promptAnalysis: {
            flawedPrompt: 'Write a python function that returns a list of 4 lambda functions multiplying input by loop index i.',
            whyPromptFailed: 'Did not specify lexical scope capture (i=i default argument). Python lambdas look up variables late at execution time.',
            optimalPrompt: 'Write a Python function returning multiplier lambdas. Ensure loop index i is captured eagerly using default argument lambda x, i=i: x * i to prevent late-binding closure bugs.',
            keyMissingConstraint: 'Constraint: Eager variable capture in closures',
          },
          aiGeneration: {
            aiModel: 'Claude 3.5 Sonnet / Copilot',
            aiClaim: 'Here is your clean lambda list generator! funcs[1](10) will multiply 10 by index 1 = 10.',
            code: `funcs = [lambda x: x * i for i in range(4)]\nprint(funcs[1](10))`,
            hiddenFlawType: 'Late Binding Variable Closure Hallucination',
            hiddenFlawExplanation: 'Because i is not bound at creation time, all lambdas look up i when called. After the loop, i=3!',
          },
          verificationChallenge: {
            instruction: 'The AI claims funcs[1](10) outputs 10 (10 * 1). Manually trace what value the variable i has in scope when funcs[1] is executed. What is printed?',
            killerInputLabel: 'Printed value',
            killerInputValue: 'funcs[1](10)',
            expectedAiOutput: '10',
            actualCorrectOutput: '30',
            inputType: 'number',
            hint: 'The loop for i in range(4) finishes with i = 3. All 4 lambdas evaluate x * i using the final value of i!',
          },
          auditBreakdown: {
            promptLesson: 'For closure or lambda generation, always instruct the AI: "Capture loop variables by value (e.g., lambda x, i=i:) to avoid late-binding closure bugs."',
            verificationLesson: 'If you see an AI generate lambdas inside a loop referencing the loop counter directly, they will all share the loop’s final terminating value.',
            auditSummary: 'When funcs[1](10) runs, the loop has already completed with i = 3. 10 * 3 = 30, not 10!',
          },
          logicSteps: [
            { step: 1, title: 'Loop Execution', description: 'List comprehension iterates i = 0, 1, 2, 3. Final value of i in enclosing scope is 3.', state: 'i = 3' },
            { step: 2, title: 'Function Invocation', description: 'funcs[1](10) is called. It looks up i dynamically from scope, which is currently 3.', state: 'x = 10, i = 3' },
            { step: 3, title: 'Calculation', description: '10 * 3 = 30.', state: 'Output = 30' },
          ],
        },
      ];

    case 'javascript':
    case 'typescript':
      return [
        {
          id: 'js_prompt_1',
          language: 'javascript',
          topic: 'Array.sort() String Coercion Hallucination',
          difficultyTitle: 'AI Auditor: Level 1',
          missionSpec: {
            title: 'Numeric Price Sorter',
            description: 'Sort an array of user transaction amounts in ascending order.',
            realWorldContext: 'E-commerce price sorting, financial transactions.',
          },
          promptAnalysis: {
            flawedPrompt: 'Sort this array of numbers in ascending order: [100, 25, 5, 10]',
            whyPromptFailed: 'The prompt did not specify that JS Array.prototype.sort() requires a comparator function (a, b) => a - b.',
            optimalPrompt: 'Sort numeric array in ascending order in JavaScript. Crucial constraint: provide explicit numeric comparator (a, b) => a - b because default sort coerces numbers to UTF-16 strings.',
            keyMissingConstraint: 'Constraint: Explicit comparator callback (a, b) => a - b',
          },
          aiGeneration: {
            aiModel: 'GPT-4o',
            aiClaim: 'Here is the sorted array: [5, 10, 25, 100]. Array.sort() sorts them automatically.',
            code: `const prices = [100, 25, 5, 10];\nprices.sort();\nconsole.log(prices[0]);`,
            hiddenFlawType: 'Default Lexicographical UTF-16 String Sort Trap',
            hiddenFlawExplanation: 'Without a comparator, JavaScript converts numbers to strings: "10", "100", "25", "5". "100" comes first alphabetically!',
          },
          verificationChallenge: {
            instruction: 'The AI claims prices[0] is 5. Manually verify how JavaScript default sort() compares strings alphabetically ("10", "100", "25", "5"). What is prices[0]?',
            killerInputLabel: 'prices[0]',
            killerInputValue: 'prices[0]',
            expectedAiOutput: '5',
            actualCorrectOutput: '10',
            inputType: 'number',
            hint: 'In alphabetical order, "10" comes before "100", and both come before "25" and "5". The first item is 10!',
          },
          auditBreakdown: {
            promptLesson: 'When requesting array sorting in JavaScript, always specify: "Include explicit comparator (a, b) => a - b for numeric sorting."',
            verificationLesson: 'Whenever AI produces .sort() without arguments on numbers, it is an automatic bug in production!',
            auditSummary: 'JavaScript default sort compares values as UTF-16 strings: ["10", "100", "25", "5"]. The first element at index [0] is 10!',
          },
          logicSteps: [
            { step: 1, title: 'String Conversion', description: 'JS converts [100, 25, 5, 10] into strings ["100", "25", "5", "10"].', state: 'Strings' },
            { step: 2, title: 'Lexicographical Sorting', description: 'Compares character codes: "10" < "100" < "25" < "5".', state: 'Sorted: [10, 100, 25, 5]' },
            { step: 3, title: 'Index [0] Access', description: 'prices[0] is 10.', state: 'Output = 10' },
          ],
        },
      ];

    case 'sql':
      return [
        {
          id: 'sql_prompt_1',
          language: 'sql',
          topic: 'Three-Valued Logic NULL Discard Trap',
          difficultyTitle: 'AI Auditor: SQL',
          missionSpec: {
            title: 'Active Users Audit Query',
            description: 'Count all users who are not marked as BANNED in the database.',
            realWorldContext: 'User authentication, security permission checks.',
          },
          promptAnalysis: {
            flawedPrompt: 'Write a SQL query to count all users where status is not BANNED.',
            whyPromptFailed: 'Did not specify how NULL statuses should be treated. In SQL, NULL != "BANNED" evaluates to UNKNOWN, discarding all NULL users!',
            optimalPrompt: 'Write a SQL query counting users where status != "BANNED" including those with NULL status. Use IS DISTINCT FROM or COALESCE(status, "") != "BANNED".',
            keyMissingConstraint: 'Constraint: Handle NULL three-valued logic explicitly',
          },
          aiGeneration: {
            aiModel: 'Copilot SQL',
            aiClaim: 'SELECT COUNT(*) FROM users WHERE status != "BANNED" returns all non-banned users.',
            code: `-- Table users has 10 total users:\n-- 4 users: status = 'ACTIVE'\n-- 3 users: status = NULL (pending review)\n-- 3 users: status = 'BANNED'\n\nSELECT COUNT(*) FROM users WHERE status != 'BANNED';`,
            hiddenFlawType: 'Three-Valued Logic (3VL) NULL Discard Bug',
            hiddenFlawExplanation: 'NULL != "BANNED" is UNKNOWN (falsy in WHERE). The 3 NULL users are silently dropped from the count!',
          },
          verificationChallenge: {
            instruction: 'The AI claims the query counts 7 users (4 ACTIVE + 3 NULL). Manually trace how standard SQL evaluates NULL in WHERE clause. What count is returned?',
            killerInputLabel: 'COUNT(*) result',
            killerInputValue: 'Returned rows',
            expectedAiOutput: '7',
            actualCorrectOutput: '4',
            inputType: 'number',
            hint: 'In SQL, NULL != anything is UNKNOWN, which WHERE clauses reject. Only the 4 ACTIVE rows match!',
          },
          auditBreakdown: {
            promptLesson: 'When asking AI for SQL queries, always add: "Handle NULL values using COALESCE or IS DISTINCT FROM."',
            verificationLesson: 'Never trust WHERE col != "val" on nullable columns. SQL three-valued logic will silently discard NULL records.',
            auditSummary: 'In SQL, NULL != "BANNED" evaluates to UNKNOWN, which the WHERE filter drops. Only the 4 ACTIVE records match!',
          },
          logicSteps: [
            { step: 1, title: 'Row Evaluation', description: 'Table has 4 ACTIVE, 3 NULL, 3 BANNED.', state: 'Total: 10' },
            { step: 2, title: 'WHERE Filter', description: 'ACTIVE != BANNED is TRUE (4). NULL != BANNED is UNKNOWN (rejected). BANNED != BANNED is FALSE.', state: 'Matched: 4' },
            { step: 3, title: 'Final Result', description: 'COUNT(*) returns 4.', state: 'Output = 4' },
          ],
        },
      ];

    default:
      return [
        {
          id: 'polyglot_prompt_1',
          language,
          topic: 'Operator Precedence & Boundary Hallucination',
          difficultyTitle: 'AI Auditor: Systems',
          missionSpec: {
            title: 'High Performance Register Arithmetic',
            description: 'Evaluate bitwise register operations for network packet processing.',
            realWorldContext: 'Embedded device protocols, network packet decoders.',
          },
          promptAnalysis: {
            flawedPrompt: 'Calculate p / q << 1 + p % q in Java/C++',
            whyPromptFailed: 'Did not specify parentheses. AI assumed left-to-right evaluation, but + binds tighter than <<.',
            optimalPrompt: 'Calculate bitwise packet hash. Explicitly parenthesize all bitshift and arithmetic operations to avoid precedence ambiguity.',
            keyMissingConstraint: 'Constraint: Explicit parenthesization for operator precedence',
          },
          aiGeneration: {
            aiModel: 'Claude 3.5 Sonnet',
            aiClaim: 'Evaluates (p / q << 1) first, then adds remainder.',
            code: `int p = 16;\nint q = 3;\nint result = p / q << 1 + p % q;\n// p / q = 5, p % q = 1\nSystem.out.println(result);`,
            hiddenFlawType: 'Bitwise Precedence Inversion',
            hiddenFlawExplanation: '+ has higher precedence than <<. 1 + p % q (1 + 1 = 2) runs before shifting!',
          },
          verificationChallenge: {
            instruction: 'The AI assumed result is (5 << 1) + 1 = 11. Trace the real precedence: 5 << (1 + 1) = 5 << 2. What is the output?',
            killerInputLabel: 'Printed value',
            killerInputValue: 'result',
            expectedAiOutput: '11',
            actualCorrectOutput: '20',
            inputType: 'number',
            hint: '5 shifted left by 2 bits: 5 * 4 = 20.',
          },
          auditBreakdown: {
            promptLesson: 'For bitwise calculations, instruct AI: "Always use explicit parentheses around arithmetic and bitwise expressions."',
            verificationLesson: 'In Java and C++, + has higher precedence than bit-shift <<. Manual trace reveals 5 << (1 + 1) = 20.',
            auditSummary: 'The addition 1 + 1 evaluates first to 2. 5 shifted left by 2 bits gives 20, proving the AI claim of 11 wrong!',
          },
          logicSteps: [
            { step: 1, title: 'Integer Division', description: 'p / q = 16 / 3 = 5. p % q = 16 % 3 = 1.', state: 'div=5, mod=1' },
            { step: 2, title: 'Precedence Check', description: '+ runs before <<: 1 + 1 = 2.', state: 'shift count = 2' },
            { step: 3, title: 'Shift Execution', description: '5 << 2 = 20.', state: 'Output = 20' },
          ],
        },
      ];
  }
}
