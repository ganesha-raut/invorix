import { Language, InfinitePuzzle, LogicStep, PuzzleCategory } from '@/types/game';

class SeededRNG {
  private s: number;

  constructor(seed: number) {
    this.s = seed % 2147483647;
    if (this.s <= 0) this.s += 2147483646;
  }

  next(): number {
    this.s = (this.s * 16807) % 2147483647;
    return (this.s - 1) / 2147483646;
  }

  range(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  pick<T>(arr: T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
}

function stringHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function getDifficultyMeta(level: number): { title: string; color: string; xp: number; coins: number } {
  if (level <= 10) return { title: 'Junior Auditor', color: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10', xp: 30, coins: 5 };
  if (level <= 25) return { title: 'Code Reviewer', color: 'text-cyan-400 border-cyan-500/40 bg-cyan-500/10', xp: 55, coins: 12 };
  if (level <= 50) return { title: 'Senior Systems Architect', color: 'text-purple-400 border-purple-500/40 bg-purple-500/10', xp: 90, coins: 25 };
  if (level <= 100) return { title: 'Lead AI Code Auditor', color: 'text-amber-400 border-amber-500/40 bg-amber-500/10', xp: 140, coins: 45 };
  if (level <= 250) return { title: 'Cyber Defense Specialist', color: 'text-rose-400 border-rose-500/40 bg-rose-500/10', xp: 220, coins: 75 };
  return { title: 'Quantum Kernel Overlord ∞', color: 'text-fuchsia-400 border-fuchsia-500/40 bg-fuchsia-500/10', xp: 400, coins: 150 };
}

export function generateInfinitePuzzle(language: Language, level: number): InfinitePuzzle {
  const seed = stringHash(`${language}_infinite_lvl_${level}_v3`);
  const rng = new SeededRNG(seed);
  const diffMeta = getDifficultyMeta(level);
  const archetype = (level + rng.range(0, 5)) % 5;

  switch (language) {
    case 'python':
      return generatePythonPuzzle(level, archetype, rng, diffMeta);
    case 'javascript':
      return generateJavaScriptPuzzle(level, archetype, rng, diffMeta);
    case 'typescript':
      return generateTypeScriptPuzzle(level, archetype, rng, diffMeta);
    case 'java':
      return generateJavaPuzzle(level, archetype, rng, diffMeta);
    case 'cpp':
      return generateCppPuzzle(level, archetype, rng, diffMeta);
    case 'rust':
      return generateRustPuzzle(level, archetype, rng, diffMeta);
    case 'go':
      return generateGoPuzzle(level, archetype, rng, diffMeta);
    case 'sql':
      return generateSqlPuzzle(level, archetype, rng, diffMeta);
  }
}

// ======================== PYTHON ========================
function generatePythonPuzzle(level: number, arch: number, rng: SeededRNG, meta: ReturnType<typeof getDifficultyMeta>): InfinitePuzzle {
  if (arch === 0) {
    // AI Hallucination: Mutable Default Argument Trap
    const defaultVal = rng.range(10, 30);
    const addedVal1 = rng.range(2, 6);
    const addedVal2 = rng.range(3, 7);
    const finalAns = defaultVal + addedVal1 + addedVal2;

    return {
      id: `py_${level}`,
      level,
      language: 'python',
      category: 'ai-hallucination-audit',
      difficultyTitle: meta.title,
      difficultyColor: meta.color,
      title: 'AI Hallucination: Mutable Default Parameter Trap',
      instruction: 'An AI assistant wrote this cache function claiming "each call creates a fresh independent list". Manually audit the code and compute the true output:',
      code: `def append_to_cache(val, cache=[${defaultVal}]):\n    cache.append(val)\n    return sum(cache)\n\nappend_to_cache(${addedVal1})\nresult = append_to_cache(${addedVal2})\nprint(result)`,
      inputPlaceholder: 'Enter evaluated number',
      inputType: 'number',
      correctAnswer: `${finalAns}`,
      acceptableAnswers: [`${finalAns}`],
      hint: 'In Python, default arguments are evaluated only once when the function is defined, NOT on every call!',
      xpReward: meta.xp,
      coinReward: meta.coins,
      aiAuditContext: {
        promptUsed: 'Write a helper that returns sum of fresh cached values',
        aiClaim: 'AI incorrectly stated that each invocation starts with a new list [defaultVal]',
        subtleBugType: 'Stateful Shared Default Argument Mutation',
      },
      logicSteps: [
        { step: 1, description: `Function defined with default cache=[${defaultVal}]. This list object resides in memory once.`, stateSnapshot: `cache=[${defaultVal}]` },
        { step: 2, description: `Call 1: append_to_cache(${addedVal1}) appends ${addedVal1}. Cache is now [${defaultVal}, ${addedVal1}].` },
        { step: 3, description: `Call 2: append_to_cache(${addedVal2}) mutates the SAME shared cache, adding ${addedVal2}. Cache is now [${defaultVal}, ${addedVal1}, ${addedVal2}].` },
        { step: 4, description: `sum([${defaultVal}, ${addedVal1}, ${addedVal2}]) = ${finalAns}.`, stateSnapshot: `Output = ${finalAns}` },
      ],
      verificationNote: `Manual verification proves the mutable default list persists state between calls, yielding ${finalAns}.`,
    };
  }

  // Slicing & Bitwise Register Simulation
  const a = rng.range(3, 15);
  const b = rng.range(2, 8);
  const xorVal = a ^ b;
  const finalAns = (xorVal << 1) + 3;

  return {
    id: `py_${level}`,
    level,
    language: 'python',
    category: 'bitwise-ninja',
    difficultyTitle: meta.title,
    difficultyColor: meta.color,
    title: 'Bitwise XOR Register Pipeline',
    instruction: 'Trace the bitwise operations step-by-step and predict the exact printed integer:',
    code: `def bit_engine(x, y):\n    res = (x ^ y)\n    return (res << 1) + 3\n\nprint(bit_engine(${a}, ${b}))`,
    inputPlaceholder: 'Enter final integer',
    inputType: 'number',
    correctAnswer: `${finalAns}`,
    acceptableAnswers: [`${finalAns}`],
    hint: `First compute ${a} ^ ${b} in binary, then left-shift by 1 (which multiplies by 2), then add 3.`,
    xpReward: meta.xp,
    coinReward: meta.coins,
    logicSteps: [
      { step: 1, description: `${a} ^ ${b} Bitwise XOR evaluates to ${xorVal}.`, stateSnapshot: `res = ${xorVal}` },
      { step: 2, description: `${xorVal} << 1 shifts left by 1 bit = ${xorVal * 2}.`, stateSnapshot: `shifted = ${xorVal * 2}` },
      { step: 3, description: `Adding 3 gives ${xorVal * 2} + 3 = ${finalAns}.`, stateSnapshot: `result = ${finalAns}` },
    ],
    verificationNote: `Step-by-step trace confirms ${finalAns}.`,
  };
}

// ======================== JAVASCRIPT ========================
function generateJavaScriptPuzzle(level: number, arch: number, rng: SeededRNG, meta: ReturnType<typeof getDifficultyMeta>): InfinitePuzzle {
  const base = rng.range(5, 20);
  const strVal = `${rng.range(2, 8)}`;
  const boolVal = rng.pick([true, false]);
  // base + +strVal - (boolVal ? 1 : 0)
  const finalAns = base + Number(strVal) - (boolVal ? 1 : 0);

  return {
    id: `js_${level}`,
    level,
    language: 'javascript',
    category: 'type-coercion-trap',
    difficultyTitle: meta.title,
    difficultyColor: meta.color,
    title: 'AI Audit: Implicit Type Coercion Trap',
    instruction: 'The AI drafted an authentication token weight calculation. Spot the JavaScript type coercion behavior and determine the exact number logged:',
    code: `const baseWeight = ${base};\nconst salt = "${strVal}";\nconst flag = ${boolVal};\n\nconst total = baseWeight + +salt - flag;\nconsole.log(total);`,
    inputPlaceholder: 'Calculated number',
    inputType: 'number',
    correctAnswer: `${finalAns}`,
    acceptableAnswers: [`${finalAns}`],
    hint: `The unary plus '+salt' converts the string "${strVal}" into the number ${strVal}. '- flag' coerces boolean to 1 or 0.`,
    xpReward: meta.xp,
    coinReward: meta.coins,
    aiAuditContext: {
      promptUsed: 'Combine weights with salt and flags',
      aiClaim: 'AI assumed string concatenation might occur without unary + check',
      subtleBugType: 'Unary Coercion Precedence',
    },
    logicSteps: [
      { step: 1, description: `+salt (+ "${strVal}") converts string to numeric ${Number(strVal)}.` },
      { step: 2, description: `baseWeight + +salt = ${base} + ${Number(strVal)} = ${base + Number(strVal)}.` },
      { step: 3, description: `- flag coerces ${boolVal} to ${boolVal ? 1 : 0}, giving ${finalAns}.` },
    ],
    verificationNote: `JavaScript arithmetic rules produce ${finalAns}.`,
  };
}

// ======================== TYPESCRIPT ========================
function generateTypeScriptPuzzle(level: number, arch: number, rng: SeededRNG, meta: ReturnType<typeof getDifficultyMeta>): InfinitePuzzle {
  const count = rng.range(2, 5);
  const mult = rng.range(2, 4);
  const finalAns = count * mult;

  return {
    id: `ts_${level}`,
    level,
    language: 'typescript',
    category: 'ai-hallucination-audit',
    difficultyTitle: meta.title,
    difficultyColor: meta.color,
    title: 'TypeScript: Discriminated Union & Null Narrowing',
    instruction: 'AI generated this generic state reducer. Determine the exact output at runtime:',
    code: `type Action = { type: 'INCREMENT'; payload: number } | { type: 'RESET' };\n\nfunction reduce(state: number, action: Action): number {\n  switch (action.type) {\n    case 'INCREMENT':\n      return state + action.payload * ${mult};\n    case 'RESET':\n      return 0;\n  }\n}\n\nconst finalState = reduce(0, { type: 'INCREMENT', payload: ${count} });\nconsole.log(finalState);`,
    inputPlaceholder: 'Enter number',
    inputType: 'number',
    correctAnswer: `${finalAns}`,
    acceptableAnswers: [`${finalAns}`],
    hint: `Look at the INCREMENT case: 0 + (${count} * ${mult}).`,
    xpReward: meta.xp,
    coinReward: meta.coins,
    logicSteps: [
      { step: 1, description: `Initial state is 0, payload is ${count}.` },
      { step: 2, description: `Reducer matches 'INCREMENT' branch: state + action.payload * ${mult}.` },
      { step: 3, description: `0 + (${count} * ${mult}) = ${finalAns}.` },
    ],
    verificationNote: `TypeScript union evaluation leads to ${finalAns}.`,
  };
}

// ======================== JAVA ========================
function generateJavaPuzzle(level: number, arch: number, rng: SeededRNG, meta: ReturnType<typeof getDifficultyMeta>): InfinitePuzzle {
  const p = rng.range(12, 28);
  const q = rng.range(3, 5);
  const div = Math.floor(p / q);
  const mod = p % q;
  const finalAns = div << (1 + mod);

  return {
    id: `java_${level}`,
    level,
    language: 'java',
    category: 'bitwise-ninja',
    difficultyTitle: meta.title,
    difficultyColor: meta.color,
    title: 'Java Operator Precedence: Bit-Shift vs Addition',
    instruction: 'An AI copilot suggested this fast hashing snippet. Audit operator precedence carefully and predict the printed value:',
    code: `public class BitAudit {\n    public static void main(String[] args) {\n        int p = ${p};\n        int q = ${q};\n        int output = p / q << 1 + p % q;\n        System.out.println(output);\n    }\n}`,
    inputPlaceholder: 'Integer answer',
    inputType: 'number',
    correctAnswer: `${finalAns}`,
    acceptableAnswers: [`${finalAns}`],
    hint: `In Java, '+' has higher precedence than '<<'! The expression evaluates as (p / q) << (1 + (p % q)).`,
    xpReward: meta.xp,
    coinReward: meta.coins,
    aiAuditContext: {
      promptUsed: 'Optimize bitshift hash',
      aiClaim: 'AI assumed (p/q << 1) happens before + p%q',
      subtleBugType: 'Operator Precedence Misconception',
    },
    logicSteps: [
      { step: 1, description: `p / q integer division = ${p} / ${q} = ${div}.` },
      { step: 2, description: `Because '+' has higher priority than '<<', '1 + p % q' runs first: 1 + ${mod} = ${1 + mod}.` },
      { step: 3, description: `${div} << ${1 + mod} shifts left by ${1 + mod} positions = ${finalAns}.` },
    ],
    verificationNote: `Confirmed by JVM bytecode specification: result is ${finalAns}.`,
  };
}

// ======================== C++ ========================
function generateCppPuzzle(level: number, arch: number, rng: SeededRNG, meta: ReturnType<typeof getDifficultyMeta>): InfinitePuzzle {
  const init = rng.range(10, 25);
  const step = rng.range(3, 7);
  // Pointer increment & dereference
  // int arr[] = { init, init + step, init + step * 2 };
  // int* ptr = arr;
  // *ptr++; returns arr[0], ptr now points to arr[1]
  // result = *ptr + step; => arr[1] + step = (init + step) + step
  const finalAns = init + step * 2;

  return {
    id: `cpp_${level}`,
    level,
    language: 'cpp',
    category: 'memory-matrix',
    difficultyTitle: meta.title,
    difficultyColor: meta.color,
    title: 'C++ Pointer Arithmetic: Post-Increment vs Dereference',
    instruction: 'Audit this pointer arithmetic code. What is the exact value printed to stdout?',
    code: `#include <iostream>\n\nint main() {\n    int arr[] = {${init}, ${init + step}, ${init + step * 2}};\n    int* ptr = arr;\n    *ptr++;\n    int result = *ptr + ${step};\n    std::cout << result << std::endl;\n    return 0;\n}`,
    inputPlaceholder: 'Printed integer',
    inputType: 'number',
    correctAnswer: `${finalAns}`,
    acceptableAnswers: [`${finalAns}`],
    hint: `*ptr++ increments the pointer address, so on the next line ptr points to arr[1] (${init + step}).`,
    xpReward: meta.xp,
    coinReward: meta.coins,
    logicSteps: [
      { step: 1, description: `arr is initialized as [${init}, ${init + step}, ${init + step * 2}].` },
      { step: 2, description: `*ptr++ evaluates post-increment: the pointer moves to index 1 (arr[1]).` },
      { step: 3, description: `*ptr now reads arr[1] (${init + step}). Adding ${step} gives ${finalAns}.` },
    ],
    verificationNote: `C++ pointer arithmetic guarantees output ${finalAns}.`,
  };
}

// ======================== RUST ========================
function generateRustPuzzle(level: number, arch: number, rng: SeededRNG, meta: ReturnType<typeof getDifficultyMeta>): InfinitePuzzle {
  const base = rng.range(4, 12);
  const mult = rng.range(2, 4);
  const finalAns = base * mult;

  return {
    id: `rust_${level}`,
    level,
    language: 'rust',
    category: 'exact-output',
    difficultyTitle: meta.title,
    difficultyColor: meta.color,
    title: 'Rust Ownership & Mutable Shadowing',
    instruction: 'Analyze Rust variable shadowing and closure execution. What does println! print?',
    code: `fn main() {\n    let mut x = ${base};\n    let calculate = |val: i32| val * ${mult};\n    x = calculate(x);\n    let x = x;\n    println!("{}", x);\n}`,
    inputPlaceholder: 'Printed value',
    inputType: 'number',
    correctAnswer: `${finalAns}`,
    acceptableAnswers: [`${finalAns}`],
    hint: `The closure simply multiplies the input by ${mult}.`,
    xpReward: meta.xp,
    coinReward: meta.coins,
    logicSteps: [
      { step: 1, description: `x initialized to ${base}.` },
      { step: 2, description: `Closure calculate(${base}) multiplies by ${mult} = ${finalAns}.` },
      { step: 3, description: `Immutable shadowing 'let x = x' freezes the value at ${finalAns}.` },
    ],
    verificationNote: `Rust ownership and shadowing produce ${finalAns}.`,
  };
}

// ======================== GO ========================
function generateGoPuzzle(level: number, arch: number, rng: SeededRNG, meta: ReturnType<typeof getDifficultyMeta>): InfinitePuzzle {
  const start = rng.range(5, 15);
  const add1 = rng.range(2, 5);
  const add2 = rng.range(3, 6);
  // Defer runs in LIFO order!
  // defer func() { x += add1 }()
  // defer func() { x += add2 }()
  // x is returned before deferred closures modify named return, or non-named return returns evaluation
  // Here: named return value 'res int':
  const finalAns = start + add2 + add1;

  return {
    id: `go_${level}`,
    level,
    language: 'go',
    category: 'call-stack',
    difficultyTitle: meta.title,
    difficultyColor: meta.color,
    title: 'Go Named Return & Defer LIFO Unwinding',
    instruction: 'AI wrote a clean-up handler using defer. Audit the LIFO execution order on the named return value:',
    code: `package main\nimport "fmt"\n\nfunc compute() (res int) {\n    res = ${start}\n    defer func() { res += ${add1} }()\n    defer func() { res += ${add2} }()\n    return res\n}\n\nfunc main() {\n    fmt.Println(compute())\n}`,
    inputPlaceholder: 'Output integer',
    inputType: 'number',
    correctAnswer: `${finalAns}`,
    acceptableAnswers: [`${finalAns}`],
    hint: `Go defer statements execute in LIFO (Last-In, First-Out) order and CAN mutate named return values before the caller receives them!`,
    xpReward: meta.xp,
    coinReward: meta.coins,
    aiAuditContext: {
      promptUsed: 'Cleanup resource and modify return state',
      aiClaim: 'AI believed defers do not affect return value',
      subtleBugType: 'Named Return Mutation via Defer',
    },
    logicSteps: [
      { step: 1, description: `Named return 'res' is initialized to ${start}.` },
      { step: 2, description: `First defer stacked: (+ ${add1}). Second defer stacked: (+ ${add2}).` },
      { step: 3, description: `On return, defers unwind in LIFO order: res += ${add2} (${start + add2}), then res += ${add1} (${finalAns}).` },
    ],
    verificationNote: `Go runtime specification confirms defer stack executes in reverse order, totaling ${finalAns}.`,
  };
}

// ======================== SQL ========================
function generateSqlPuzzle(level: number, arch: number, rng: SeededRNG, meta: ReturnType<typeof getDifficultyMeta>): InfinitePuzzle {
  const nullCount = rng.range(2, 4);
  const matchingCount = rng.range(3, 6);
  // In SQL: 'val != 100' does NOT match NULL rows because NULL != 100 evaluates to UNKNOWN!
  // So only rows where val is not null and != 100 are counted.
  const finalAns = matchingCount;

  return {
    id: `sql_${level}`,
    level,
    language: 'sql',
    category: 'ai-hallucination-audit',
    difficultyTitle: meta.title,
    difficultyColor: meta.color,
    title: 'SQL Three-Valued Logic: NULL vs Equality Trap',
    instruction: 'An AI query generator wrote this filter claiming it counts all rows where status != "ARCHIVED". Predict the actual row count returned:',
    code: `-- Table 'tasks':\n-- ${matchingCount} rows with status = 'ACTIVE'\n-- ${nullCount} rows with status = NULL\n-- 5 rows with status = 'ARCHIVED'\n\nSELECT COUNT(*) FROM tasks WHERE status != 'ARCHIVED';`,
    inputPlaceholder: 'Row count',
    inputType: 'number',
    correctAnswer: `${finalAns}`,
    acceptableAnswers: [`${finalAns}`],
    hint: `In standard SQL, NULL != 'ARCHIVED' is UNKNOWN (false in WHERE clause). NULL rows are NOT counted!`,
    xpReward: meta.xp,
    coinReward: meta.coins,
    aiAuditContext: {
      promptUsed: 'Query all tasks that are not archived',
      aiClaim: 'AI hallucinated that != includes NULL values',
      subtleBugType: 'Three-Valued Logic (3VL) NULL Discard',
    },
    logicSteps: [
      { step: 1, description: `Tasks table has: ${matchingCount} ACTIVE, ${nullCount} NULL, 5 ARCHIVED.` },
      { step: 2, description: `WHERE status != 'ARCHIVED': for ACTIVE rows ('ACTIVE' != 'ARCHIVED') is TRUE (${matchingCount} rows).` },
      { step: 3, description: `For NULL rows: (NULL != 'ARCHIVED') evaluates to UNKNOWN, which the WHERE clause rejects.` },
      { step: 4, description: `Total matching rows counted = ${finalAns}.` },
    ],
    verificationNote: `SQL 3VL requires IS DISTINCT FROM or COALESCE to capture NULLs. True count is ${finalAns}.`,
  };
}
