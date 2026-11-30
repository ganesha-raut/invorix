import { Puzzle } from '@/types/game';

export const puzzles: Puzzle[] = [
  // ==================== BEGINNER: LEVELS 1–30 ====================

  // Level 1 - Python - Guess Output
  {
    id: 1, level: 1, language: 'python', difficulty: 'beginner',
    type: 'guess-output', title: 'Hello World',
    question: 'What is the output of this Python code?',
    code: 'print("Hello, World!")',
    options: ['Hello, World!', 'hello, world!', 'Hello World', 'Error'],
    correctAnswer: 'Hello, World!',
    explanation: 'print() outputs the string exactly as written, including the comma and exclamation mark.',
    xpReward: 10, coinReward: 2,
    hint: 'print() outputs text exactly as given between the quotes.',
  },

  // Level 2 - JavaScript - Guess Output
  {
    id: 2, level: 2, language: 'javascript', difficulty: 'beginner',
    type: 'guess-output', title: 'Console Log',
    question: 'What does this JavaScript code output?',
    code: 'console.log(2 + 3);',
    options: ['5', '"2 + 3"', '23', 'undefined'],
    correctAnswer: '5',
    explanation: '2 + 3 is a numeric addition, so console.log prints 5.',
    xpReward: 10, coinReward: 2,
    hint: '+ between two numbers performs addition.',
  },

  // Level 3 - Java - Guess Output
  {
    id: 3, level: 3, language: 'java', difficulty: 'beginner',
    type: 'guess-output', title: 'Java Print',
    question: 'What does this Java code print?',
    code: 'System.out.println(10 - 4);',
    options: ['6', '10 - 4', '14', 'Error'],
    correctAnswer: '6',
    explanation: 'println evaluates 10 - 4 = 6 and prints it.',
    xpReward: 10, coinReward: 2,
    hint: 'println evaluates the expression before printing.',
  },

  // Level 4 - Python - Find Error
  {
    id: 4, level: 4, language: 'python', difficulty: 'beginner',
    type: 'find-error', title: 'Variable Error',
    question: 'Which line has an error?',
    code: 'name = "Alice"\nprint(nme)',
    options: ['Line 1', 'Line 2', 'No error', 'Both lines'],
    correctAnswer: 'Line 2',
    explanation: '"nme" is not defined. The variable is named "name", not "nme".',
    xpReward: 12, coinReward: 2,
    hint: 'Check if the variable name in print() matches the declared variable.',
  },

  // Level 5 - JavaScript - Logic Master
  {
    id: 5, level: 5, language: 'javascript', difficulty: 'beginner',
    type: 'logic-master', title: 'Boolean Logic',
    question: 'What is the value of: true && false',
    options: ['true', 'false', 'undefined', 'Error'],
    correctAnswer: 'false',
    explanation: '&& (AND) returns true only when BOTH sides are true. true AND false = false.',
    xpReward: 12, coinReward: 2,
    hint: 'AND requires both conditions to be true.',
  },

  // Level 6 - Java - Fix Code
  {
    id: 6, level: 6, language: 'java', difficulty: 'beginner',
    type: 'fix-code', title: 'Missing Semicolon',
    question: 'Fix the bug in this code:',
    code: 'int x = 5\nSystem.out.println(x);',
    options: ['int x = 5;', 'int x = "5";', 'int x == 5;', 'integer x = 5;'],
    correctAnswer: 'int x = 5;',
    explanation: 'Java requires semicolons at the end of statements. "int x = 5" is missing the semicolon.',
    xpReward: 12, coinReward: 2,
    hint: 'Java statements must end with a semicolon.',
  },

  // Level 7 - Python - Guess Output
  {
    id: 7, level: 7, language: 'python', difficulty: 'beginner',
    type: 'guess-output', title: 'String Repeat',
    question: 'What does this code output?',
    code: 'print("Ha" * 3)',
    options: ['HaHaHa', 'Ha3', 'Ha * 3', '3Ha'],
    correctAnswer: 'HaHaHa',
    explanation: 'In Python, multiplying a string by a number repeats it that many times.',
    xpReward: 12, coinReward: 2,
    hint: 'The * operator on strings repeats them.',
  },

  // Level 8 - JavaScript - Guess Output
  {
    id: 8, level: 8, language: 'javascript', difficulty: 'beginner',
    type: 'guess-output', title: 'String Concat',
    question: 'What is the output?',
    code: 'console.log("Hello" + " " + "World");',
    options: ['Hello World', 'HelloWorld', '"Hello" + " " + "World"', 'Error'],
    correctAnswer: 'Hello World',
    explanation: '+ between strings concatenates them. The space string " " adds a space.',
    xpReward: 12, coinReward: 2,
    hint: '+ on strings joins them together.',
  },

  // Level 9 - Java - Logic Master
  {
    id: 9, level: 9, language: 'java', difficulty: 'beginner',
    type: 'logic-master', title: 'Integer Division',
    question: 'What is the result of 7 / 2 in Java with integer variables?',
    options: ['3.5', '3', '4', '3.0'],
    correctAnswer: '3',
    explanation: 'In Java, dividing two integers performs integer division, truncating the decimal. 7/2 = 3.',
    xpReward: 12, coinReward: 2,
    hint: 'Integer division in Java drops the decimal part.',
  },

  // Level 10 - Python - Fix Code
  {
    id: 10, level: 10, language: 'python', difficulty: 'beginner',
    type: 'fix-code', title: 'Fix the Print',
    question: 'Fix the syntax error:',
    code: 'print "Hello"',
    options: ['print("Hello")', 'Print("Hello")', 'PRINT("Hello")', 'print(Hello)'],
    correctAnswer: 'print("Hello")',
    explanation: 'In Python 3, print is a function and requires parentheses.',
    xpReward: 12, coinReward: 2,
    hint: 'In Python 3, print needs parentheses.',
  },

  // Level 11 - JavaScript - Find Error
  {
    id: 11, level: 11, language: 'javascript', difficulty: 'beginner',
    type: 'find-error', title: 'Const Reassign',
    question: 'What is wrong with this code?',
    code: 'const x = 10;\nx = 20;',
    options: ['const cannot be reassigned', 'x is not defined', 'Missing semicolon', 'No error'],
    correctAnswer: 'const cannot be reassigned',
    explanation: 'Variables declared with const cannot be reassigned. Use let if you need to change the value.',
    xpReward: 14, coinReward: 3,
    hint: 'Think about what const means in JavaScript.',
  },

  // Level 12 - Java - Guess Output
  {
    id: 12, level: 12, language: 'java', difficulty: 'beginner',
    type: 'guess-output', title: 'String Length',
    question: 'What does this code print?',
    code: 'String s = "Code";\nSystem.out.println(s.length());',
    options: ['4', '5', 'Code', 'Error'],
    correctAnswer: '4',
    explanation: '"Code" has 4 characters: C, o, d, e. length() returns 4.',
    xpReward: 14, coinReward: 3,
    hint: 'Count the characters in the string.',
  },

  // Level 13 - Python - Logic Master
  {
    id: 13, level: 13, language: 'python', difficulty: 'beginner',
    type: 'logic-master', title: 'List Indexing',
    question: 'What is the value of nums[0] if nums = [10, 20, 30]?',
    options: ['10', '20', '30', 'Error'],
    correctAnswer: '10',
    explanation: 'Lists in Python are zero-indexed. Index 0 refers to the first element, which is 10.',
    xpReward: 14, coinReward: 3,
    hint: 'Python lists start at index 0.',
  },

  // Level 14 - JavaScript - Guess Output
  {
    id: 14, level: 14, language: 'javascript', difficulty: 'beginner',
    type: 'guess-output', title: 'typeof Operator',
    question: 'What is the output?',
    code: 'console.log(typeof "hello");',
    options: ['string', 'String', 'text', 'undefined'],
    correctAnswer: 'string',
    explanation: 'typeof returns the data type as a lowercase string. For "hello", it returns "string".',
    xpReward: 14, coinReward: 3,
    hint: 'typeof returns lowercase type names.',
  },

  // Level 15 - Java - Fix Code
  {
    id: 15, level: 15, language: 'java', difficulty: 'beginner',
    type: 'fix-code', title: 'Fix Data Type',
    question: 'Fix the type error:',
    code: 'int name = "Alice";',
    options: ['String name = "Alice";', 'char name = "Alice";', 'var name = "Alice";', 'text name = "Alice";'],
    correctAnswer: 'String name = "Alice";',
    explanation: '"Alice" is a String, not an int. Use the String data type for text values.',
    xpReward: 14, coinReward: 3,
    hint: 'Text values need the String data type in Java.',
  },

  // Level 16 - Python - Guess Output
  {
    id: 16, level: 16, language: 'python', difficulty: 'beginner',
    type: 'guess-output', title: 'If Else',
    question: 'What is the output?',
    code: 'x = 10\nif x > 5:\n    print("Big")\nelse:\n    print("Small")',
    options: ['Big', 'Small', 'x > 5', 'Error'],
    correctAnswer: 'Big',
    explanation: 'x = 10, which is greater than 5, so the if-block executes and prints "Big".',
    xpReward: 14, coinReward: 3,
    hint: 'Is 10 greater than 5?',
  },

  // Level 17 - JavaScript - Logic Master
  {
    id: 17, level: 17, language: 'javascript', difficulty: 'beginner',
    type: 'logic-master', title: 'Falsy Values',
    question: 'Which of these is a falsy value in JavaScript?',
    options: ['0', '"false"', '[]', '{}'],
    correctAnswer: '0',
    explanation: 'In JavaScript, 0 is falsy. The string "false", arrays [], and objects {} are truthy.',
    xpReward: 14, coinReward: 3,
    hint: 'Think about which value represents "nothing" or "zero".',
  },

  // Level 18 - Java - Guess Output
  {
    id: 18, level: 18, language: 'java', difficulty: 'beginner',
    type: 'guess-output', title: 'For Loop Count',
    question: 'How many times does this loop print?',
    code: 'for(int i = 0; i < 3; i++) {\n    System.out.println(i);\n}',
    options: ['3', '4', '2', '0'],
    correctAnswer: '3',
    explanation: 'i starts at 0, prints while i < 3. So it prints 0, 1, 2 — three times.',
    xpReward: 14, coinReward: 3,
    hint: 'Count how many values satisfy i < 3 starting from 0.',
  },

  // Level 19 - Python - Find Error
  {
    id: 19, level: 19, language: 'python', difficulty: 'beginner',
    type: 'find-error', title: 'Indentation Error',
    question: 'What is wrong with this code?',
    code: 'if True:\nprint("Yes")',
    options: ['Missing indentation', 'Missing colon', 'Wrong condition', 'No error'],
    correctAnswer: 'Missing indentation',
    explanation: 'Python uses indentation to define code blocks. The print statement must be indented inside the if block.',
    xpReward: 14, coinReward: 3,
    hint: 'Python uses indentation to define code blocks.',
  },

  // Level 20 - JavaScript - Fix Code
  {
    id: 20, level: 20, language: 'javascript', difficulty: 'beginner',
    type: 'fix-code', title: 'Fix the Function',
    question: 'Fix the function declaration:',
    code: 'funtion greet() {\n  console.log("Hi");\n}',
    options: ['function greet()', 'func greet()', 'def greet()', 'fn greet()'],
    correctAnswer: 'function greet()',
    explanation: '"funtion" is a typo. The correct keyword in JavaScript is "function".',
    xpReward: 14, coinReward: 3,
    hint: 'Check the spelling of the keyword.',
  },

  // Level 21 - Java - Logic Master
  {
    id: 21, level: 21, language: 'java', difficulty: 'beginner',
    type: 'logic-master', title: 'Array Length',
    question: 'What is the length of int[] arr = {1, 2, 3, 4, 5}?',
    options: ['5', '4', '0', '6'],
    correctAnswer: '5',
    explanation: 'The array has 5 elements. arr.length returns 5.',
    xpReward: 14, coinReward: 3,
    hint: 'Count the elements in the array.',
  },

  // Level 22 - Python - Guess Output
  {
    id: 22, level: 22, language: 'python', difficulty: 'beginner',
    type: 'guess-output', title: 'Range Function',
    question: 'What does range(3) produce?',
    options: ['0, 1, 2', '1, 2, 3', '0, 1, 2, 3', '1, 2'],
    correctAnswer: '0, 1, 2',
    explanation: 'range(3) generates numbers starting from 0 up to (but not including) 3: 0, 1, 2.',
    xpReward: 14, coinReward: 3,
    hint: 'range starts at 0 by default and excludes the end value.',
  },

  // Level 23 - JavaScript - Guess Output
  {
    id: 23, level: 23, language: 'javascript', difficulty: 'beginner',
    type: 'guess-output', title: 'Array Length',
    question: 'What is the output?',
    code: 'const arr = [1, 2, 3, 4];\nconsole.log(arr.length);',
    options: ['4', '3', '5', 'undefined'],
    correctAnswer: '4',
    explanation: 'The array has 4 elements. .length returns 4.',
    xpReward: 14, coinReward: 3,
    hint: 'Count the number of elements.',
  },

  // Level 24 - Java - Guess Output
  {
    id: 24, level: 24, language: 'java', difficulty: 'beginner',
    type: 'guess-output', title: 'String Concat Java',
    question: 'What does this code print?',
    code: 'String a = "Hello";\nString b = " Java";\nSystem.out.println(a + b);',
    options: ['Hello Java', 'HelloJava', 'Hello + Java', 'Error'],
    correctAnswer: 'Hello Java',
    explanation: '+ on Strings in Java concatenates them. "Hello" + " Java" = "Hello Java".',
    xpReward: 14, coinReward: 3,
    hint: 'The + operator on strings joins them.',
  },

  // Level 25 - Python - Fix Code
  {
    id: 25, level: 25, language: 'python', difficulty: 'beginner',
    type: 'fix-code', title: 'Fix the Loop',
    question: 'Fix the loop so it prints numbers 1 to 5:',
    code: 'for i in range(5):\n    print(i)',
    options: ['for i in range(1, 6):', 'for i in range(0, 5):', 'for i in range(6):', 'for i in range(1, 5):'],
    correctAnswer: 'for i in range(1, 6):',
    explanation: 'range(1, 6) starts at 1 and goes up to (but not including) 6, giving 1, 2, 3, 4, 5.',
    xpReward: 14, coinReward: 3,
    hint: 'range(start, stop) goes from start up to (not including) stop.',
  },

  // Level 26 - JavaScript - Find Error
  {
    id: 26, level: 26, language: 'javascript', difficulty: 'beginner',
    type: 'find-error', title: 'Comparison Error',
    question: 'What is wrong with this condition?',
    code: 'if (x = 5) {\n  console.log("equal");\n}',
    options: ['= should be ===', 'Missing semicolon', 'console.log is wrong', 'No error'],
    correctAnswer: '= should be ===',
    explanation: 'A single = is assignment, not comparison. Use === for strict equality comparison.',
    xpReward: 14, coinReward: 3,
    hint: '= assigns a value. What operator checks equality?',
  },

  // Level 27 - Java - Fix Code
  {
    id: 27, level: 27, language: 'java', difficulty: 'beginner',
    type: 'fix-code', title: 'Fix Boolean',
    question: 'Fix the boolean declaration:',
    code: 'Boolean isActive = True;',
    options: ['boolean isActive = true;', 'bool isActive = true;', 'Boolean isActive = TRUE;', 'boolean isActive = True;'],
    correctAnswer: 'boolean isActive = true;',
    explanation: 'In Java, boolean literals are lowercase: true and false. The primitive type is also lowercase "boolean".',
    xpReward: 14, coinReward: 3,
    hint: 'Java boolean literals are lowercase.',
  },

  // Level 28 - Python - Logic Master
  {
    id: 28, level: 28, language: 'python', difficulty: 'beginner',
    type: 'logic-master', title: 'Modulo Operator',
    question: 'What is the result of 10 % 3 in Python?',
    options: ['1', '3', '0', '3.33'],
    correctAnswer: '1',
    explanation: '% is the modulo operator. 10 ÷ 3 = 3 remainder 1. So 10 % 3 = 1.',
    xpReward: 14, coinReward: 3,
    hint: 'Modulo gives the remainder of division.',
  },

  // Level 29 - JavaScript - Guess Output
  {
    id: 29, level: 29, language: 'javascript', difficulty: 'beginner',
    type: 'guess-output', title: 'Ternary Operator',
    question: 'What is the output?',
    code: 'const age = 20;\nconst msg = age >= 18 ? "Adult" : "Minor";\nconsole.log(msg);',
    options: ['Adult', 'Minor', 'true', 'undefined'],
    correctAnswer: 'Adult',
    explanation: '20 >= 18 is true, so the ternary returns "Adult".',
    xpReward: 14, coinReward: 3,
    hint: 'condition ? valueIfTrue : valueIfFalse',
  },

  // Level 30 - Java - Guess Output
  {
    id: 30, level: 30, language: 'java', difficulty: 'beginner',
    type: 'guess-output', title: 'While Loop',
    question: 'What is the output?',
    code: 'int i = 0;\nwhile(i < 3) {\n    System.out.print(i + " ");\n    i++;\n}',
    options: ['0 1 2', '1 2 3', '0 1 2 3', '1 2'],
    correctAnswer: '0 1 2',
    explanation: 'i starts at 0 and prints while i < 3. Prints 0, 1, 2 with spaces between them.',
    xpReward: 14, coinReward: 3,
    hint: 'Track i: starts at 0, stops when i reaches 3.',
  },

  // ==================== INTERMEDIATE: LEVELS 31–70 ====================

  // Level 31 - Python - Code Builder
  {
    id: 31, level: 31, language: 'python', difficulty: 'intermediate',
    type: 'code-builder', title: 'Build a Function',
    question: 'Arrange these lines to create a function that returns the square of a number:',
    options: [
      'def square(n):',
      '    return n * n',
      'result = square(4)',
      'print(result)',
    ],
    correctAnswer: 'def square(n):\n    return n * n\nresult = square(4)\nprint(result)',
    explanation: 'First define the function, then call it and store the result, then print.',
    xpReward: 18, coinReward: 4,
    hint: 'Function definition comes before calling it.',
  },

  // Level 32 - JavaScript - Guess Output
  {
    id: 32, level: 32, language: 'javascript', difficulty: 'intermediate',
    type: 'guess-output', title: 'Arrow Function',
    question: 'What is the output?',
    code: 'const double = x => x * 2;\nconsole.log(double(7));',
    options: ['14', '7', '2', 'undefined'],
    correctAnswer: '14',
    explanation: 'The arrow function doubles its input. double(7) = 7 * 2 = 14.',
    xpReward: 18, coinReward: 4,
    hint: 'The function multiplies x by 2.',
  },

  // Level 33 - Java - Fix Code
  {
    id: 33, level: 33, language: 'java', difficulty: 'intermediate',
    type: 'fix-code', title: 'Fix Array Index',
    question: 'Fix the ArrayIndexOutOfBoundsException:',
    code: 'int[] arr = {10, 20, 30};\nSystem.out.println(arr[3]);',
    options: ['arr[2]', 'arr[4]', 'arr[0]', 'arr[3] is correct'],
    correctAnswer: 'arr[2]',
    explanation: 'The array has indices 0, 1, 2. Index 3 is out of bounds. arr[2] is the last element (30).',
    xpReward: 18, coinReward: 4,
    hint: 'Array of size 3 has valid indices 0, 1, and 2.',
  },

  // Level 34 - Python - Logic Master
  {
    id: 34, level: 34, language: 'python', difficulty: 'intermediate',
    type: 'logic-master', title: 'List Comprehension',
    question: 'What does [x*2 for x in range(4)] produce?',
    options: ['[0, 2, 4, 6]', '[2, 4, 6, 8]', '[0, 2, 4]', '[1, 2, 3, 4]'],
    correctAnswer: '[0, 2, 4, 6]',
    explanation: 'range(4) gives 0, 1, 2, 3. Multiplying each by 2: 0, 2, 4, 6.',
    xpReward: 18, coinReward: 4,
    hint: 'range(4) starts at 0. Multiply each value by 2.',
  },

  // Level 35 - JavaScript - Find Error
  {
    id: 35, level: 35, language: 'javascript', difficulty: 'intermediate',
    type: 'find-error', title: 'Null Reference',
    question: 'What is wrong with this code?',
    code: 'let user = null;\nconsole.log(user.name);',
    options: ['Cannot read property of null', 'user is not declared', 'Missing semicolon', 'No error'],
    correctAnswer: 'Cannot read property of null',
    explanation: 'user is null. Accessing .name on null throws "Cannot read properties of null".',
    xpReward: 18, coinReward: 4,
    hint: 'You cannot access properties of null.',
  },

  // Level 36 - Java - Guess Output
  {
    id: 36, level: 36, language: 'java', difficulty: 'intermediate',
    type: 'guess-output', title: 'StringBuilder',
    question: 'What does this code print?',
    code: 'StringBuilder sb = new StringBuilder();\nsb.append("Hello");\nsb.append(" World");\nSystem.out.println(sb.toString());',
    options: ['Hello World', 'Hello\nWorld', 'HelloWorld', 'Error'],
    correctAnswer: 'Hello World',
    explanation: 'StringBuilder appends strings. After two appends, toString() returns "Hello World".',
    xpReward: 18, coinReward: 4,
    hint: 'append adds to the end. The second string starts with a space.',
  },

  // Level 37 - Python - Guess Output
  {
    id: 37, level: 37, language: 'python', difficulty: 'intermediate',
    type: 'guess-output', title: 'Dictionary Access',
    question: 'What is the output?',
    code: 'person = {"name": "Bob", "age": 25}\nprint(person["name"])',
    options: ['Bob', 'name', '25', 'Error'],
    correctAnswer: 'Bob',
    explanation: 'Dictionary access with key "name" returns its value "Bob".',
    xpReward: 18, coinReward: 4,
    hint: 'dict["key"] returns the value for that key.',
  },

  // Level 38 - JavaScript - Logic Master
  {
    id: 38, level: 38, language: 'javascript', difficulty: 'intermediate',
    type: 'logic-master', title: 'Array Methods',
    question: 'What does [1, 2, 3].map(x => x + 1) return?',
    options: ['[2, 3, 4]', '[1, 2, 3]', '[2, 4, 6]', 'undefined'],
    correctAnswer: '[2, 3, 4]',
    explanation: 'map() creates a new array by applying the function to each element. x+1 adds 1 to each.',
    xpReward: 18, coinReward: 4,
    hint: 'map transforms each element using the given function.',
  },

  // Level 39 - Java - Logic Master
  {
    id: 39, level: 39, language: 'java', difficulty: 'intermediate',
    type: 'logic-master', title: 'Static Method',
    question: 'What keyword makes a method callable without creating an instance?',
    options: ['static', 'public', 'void', 'final'],
    correctAnswer: 'static',
    explanation: 'Static methods belong to the class itself, not to instances. They can be called as ClassName.method().',
    xpReward: 18, coinReward: 4,
    hint: 'Think about Math.max() — you don\'t create a Math object to use it.',
  },

  // Level 40 - Python - Fix Code
  {
    id: 40, level: 40, language: 'python', difficulty: 'intermediate',
    type: 'fix-code', title: 'Fix the Recursion',
    question: 'Fix this factorial function so it doesn\'t run forever:',
    code: 'def factorial(n):\n    return n * factorial(n - 1)',
    options: [
      'Add: if n <= 1: return 1',
      'Add: if n == 0: return 0',
      'Change to n * factorial(n)',
      'Remove the return statement',
    ],
    correctAnswer: 'Add: if n <= 1: return 1',
    explanation: 'Recursive functions need a base case to stop. When n <= 1, factorial should return 1.',
    xpReward: 20, coinReward: 4,
    hint: 'Every recursive function needs a stopping condition (base case).',
  },

  // Level 41 - JavaScript - Code Builder
  {
    id: 41, level: 41, language: 'javascript', difficulty: 'intermediate',
    type: 'code-builder', title: 'Filter Array',
    question: 'Arrange the code to filter even numbers from an array:',
    options: [
      'const nums = [1, 2, 3, 4, 5, 6];',
      'const evens = nums.filter(n => n % 2 === 0);',
      'console.log(evens);',
    ],
    correctAnswer: 'const nums = [1, 2, 3, 4, 5, 6];\nconst evens = nums.filter(n => n % 2 === 0);\nconsole.log(evens);',
    explanation: 'First declare the array, then filter it, then log the result.',
    xpReward: 20, coinReward: 4,
    hint: 'You need the array before you can filter it.',
  },

  // Level 42 - Java - Guess Output
  {
    id: 42, level: 42, language: 'java', difficulty: 'intermediate',
    type: 'guess-output', title: 'Inheritance',
    question: 'What is the output?',
    code: 'class Animal {\n    void speak() { System.out.println("..."); }\n}\nclass Dog extends Animal {\n    void speak() { System.out.println("Woof"); }\n}\nAnimal a = new Dog();\na.speak();',
    options: ['Woof', '...', 'Error', 'null'],
    correctAnswer: 'Woof',
    explanation: 'Polymorphism: the actual object is a Dog, so Dog\'s overridden speak() method is called.',
    xpReward: 20, coinReward: 4,
    hint: 'The actual runtime type determines which method is called.',
  },

  // Level 43 - Python - Guess Output
  {
    id: 43, level: 43, language: 'python', difficulty: 'intermediate',
    type: 'guess-output', title: 'Lambda Function',
    question: 'What is the output?',
    code: 'square = lambda x: x ** 2\nprint(square(5))',
    options: ['25', '10', '5', 'Error'],
    correctAnswer: '25',
    explanation: 'lambda x: x ** 2 defines a function that squares x. square(5) = 5² = 25.',
    xpReward: 20, coinReward: 4,
    hint: '** is the exponent/power operator in Python.',
  },

  // Level 44 - JavaScript - Fix Code
  {
    id: 44, level: 44, language: 'javascript', difficulty: 'intermediate',
    type: 'fix-code', title: 'Fix Async',
    question: 'Fix the async function:',
    code: 'async function getData() {\n  const data = fetch("https://api.example.com");\n  return data;\n}',
    options: [
      'const data = await fetch("https://api.example.com");',
      'const data = async fetch("https://api.example.com");',
      'const data = yield fetch("https://api.example.com");',
      'The code is correct',
    ],
    correctAnswer: 'const data = await fetch("https://api.example.com");',
    explanation: 'Inside an async function, you must use await before a Promise (like fetch) to get its resolved value.',
    xpReward: 20, coinReward: 4,
    hint: 'Inside async functions, use await to wait for Promises.',
  },

  // Level 45 - Java - Find Error
  {
    id: 45, level: 45, language: 'java', difficulty: 'intermediate',
    type: 'find-error', title: 'NullPointerException',
    question: 'What causes the NullPointerException?',
    code: 'String s = null;\nSystem.out.println(s.length());',
    options: ['Calling length() on null', 'String cannot be null', 'Missing semicolon', 'Wrong method name'],
    correctAnswer: 'Calling length() on null',
    explanation: 'You cannot call methods on a null reference. s is null, so s.length() throws NullPointerException.',
    xpReward: 20, coinReward: 4,
    hint: 'What happens when you call a method on something that doesn\'t exist?',
  },

  // Level 46 - Python - Logic Master
  {
    id: 46, level: 46, language: 'python', difficulty: 'intermediate',
    type: 'logic-master', title: 'Slicing',
    question: 'What does "PYTHON"[1:4] return?',
    options: ['YTH', 'PYT', 'YTHO', 'YTH '],
    correctAnswer: 'YTH',
    explanation: 'String slicing [1:4] takes characters at indices 1, 2, 3 (not 4). P=0, Y=1, T=2, H=3, so result is "YTH".',
    xpReward: 20, coinReward: 4,
    hint: 'Slicing [start:end] includes start but excludes end.',
  },

  // Level 47 - JavaScript - Guess Output
  {
    id: 47, level: 47, language: 'javascript', difficulty: 'intermediate',
    type: 'guess-output', title: 'Destructuring',
    question: 'What is the output?',
    code: 'const [a, b] = [10, 20];\nconsole.log(a + b);',
    options: ['30', '10', '20', '[10, 20]'],
    correctAnswer: '30',
    explanation: 'Array destructuring assigns a=10 and b=20. a + b = 30.',
    xpReward: 20, coinReward: 4,
    hint: 'Destructuring unpacks values in order.',
  },

  // Level 48 - Java - Code Builder
  {
    id: 48, level: 48, language: 'java', difficulty: 'intermediate',
    type: 'code-builder', title: 'Build a Class',
    question: 'Arrange these lines to create a valid Java class with a method:',
    options: [
      'public class Car {',
      '    String brand;',
      '    void drive() {',
      '        System.out.println("Driving");',
      '    }',
      '}',
    ],
    correctAnswer: 'public class Car {\n    String brand;\n    void drive() {\n        System.out.println("Driving");\n    }\n}',
    explanation: 'Class declaration, then fields, then methods, all wrapped in curly braces.',
    xpReward: 20, coinReward: 4,
    hint: 'Class body must be wrapped in { }.',
  },

  // Level 49 - Python - Find Error
  {
    id: 49, level: 49, language: 'python', difficulty: 'intermediate',
    type: 'find-error', title: 'Type Error',
    question: 'What is the error?',
    code: 'age = "25"\nif age > 18:\n    print("Adult")',
    options: ['Cannot compare string to int', 'Wrong variable name', 'Missing colon', 'No error'],
    correctAnswer: 'Cannot compare string to int',
    explanation: 'age is a string "25". You cannot use > to compare a string to an integer 18. Convert with int(age) first.',
    xpReward: 20, coinReward: 4,
    hint: 'You cannot directly compare a string with a number.',
  },

  // Level 50 - JavaScript - Logic Master
  {
    id: 50, level: 50, language: 'javascript', difficulty: 'intermediate',
    type: 'logic-master', title: 'Closure',
    question: 'What does this code output?',
    code: 'function counter() {\n  let count = 0;\n  return () => ++count;\n}\nconst c = counter();\nconsole.log(c());\nconsole.log(c());',
    options: ['1\n2', '0\n1', '1\n1', 'Error'],
    correctAnswer: '1\n2',
    explanation: 'The inner function closes over count. First call: count becomes 1. Second call: count becomes 2.',
    xpReward: 22, coinReward: 5,
    hint: 'The closure remembers its own count variable.',
  },

  // Level 51 - Java - Logic Master
  {
    id: 51, level: 51, language: 'java', difficulty: 'intermediate',
    type: 'logic-master', title: 'Interface',
    question: 'What keyword does a class use to implement an interface?',
    options: ['implements', 'extends', 'interface', 'uses'],
    correctAnswer: 'implements',
    explanation: 'In Java, a class uses "implements" to implement an interface. "extends" is used for class inheritance.',
    xpReward: 20, coinReward: 4,
    hint: 'Think of "extends" for classes and another keyword for interfaces.',
  },

  // Level 52 - Python - Code Builder
  {
    id: 52, level: 52, language: 'python', difficulty: 'intermediate',
    type: 'code-builder', title: 'Sort and Filter',
    question: 'Arrange the code to get sorted even numbers from a list:',
    options: [
      'nums = [5, 2, 8, 1, 4, 6]',
      'evens = [n for n in nums if n % 2 == 0]',
      'evens.sort()',
      'print(evens)',
    ],
    correctAnswer: 'nums = [5, 2, 8, 1, 4, 6]\nevens = [n for n in nums if n % 2 == 0]\nevens.sort()\nprint(evens)',
    explanation: 'First the data, then filter, then sort, then print.',
    xpReward: 22, coinReward: 5,
    hint: 'You need the data before you can filter or sort it.',
  },

  // Level 53 - JavaScript - Find Error
  {
    id: 53, level: 53, language: 'javascript', difficulty: 'intermediate',
    type: 'find-error', title: 'Scope Error',
    question: 'What is the problem?',
    code: 'function test() {\n  let x = 5;\n}\nconsole.log(x);',
    options: ['x is not defined outside function', 'let is invalid', 'Missing return', 'No error'],
    correctAnswer: 'x is not defined outside function',
    explanation: 'Variables declared with let inside a function are block-scoped. They are not accessible outside the function.',
    xpReward: 22, coinReward: 5,
    hint: 'let and const are block-scoped. Where is x accessible?',
  },

  // Level 54 - Java - Guess Output
  {
    id: 54, level: 54, language: 'java', difficulty: 'intermediate',
    type: 'guess-output', title: 'Exception Handling',
    question: 'What is the output?',
    code: 'try {\n    int result = 10 / 0;\n} catch (ArithmeticException e) {\n    System.out.println("Caught: " + e.getMessage());\n}',
    options: ['Caught: / by zero', 'Error', '0', 'Infinity'],
    correctAnswer: 'Caught: / by zero',
    explanation: 'Division by zero throws ArithmeticException. The catch block catches it and prints the message "/ by zero".',
    xpReward: 22, coinReward: 5,
    hint: 'The catch block runs when an exception is thrown.',
  },

  // Level 55 - Python - Guess Output
  {
    id: 55, level: 55, language: 'python', difficulty: 'intermediate',
    type: 'guess-output', title: 'Enumerate',
    question: 'What is the output of the first iteration?',
    code: 'fruits = ["apple", "banana"]\nfor i, fruit in enumerate(fruits):\n    print(i, fruit)\n    break',
    options: ['0 apple', '1 apple', '0 banana', '1 banana'],
    correctAnswer: '0 apple',
    explanation: 'enumerate() provides index-value pairs. First iteration: i=0, fruit="apple".',
    xpReward: 22, coinReward: 5,
    hint: 'enumerate starts counting at 0 by default.',
  },

  // Level 56 - JavaScript - Guess Output
  {
    id: 56, level: 56, language: 'javascript', difficulty: 'intermediate',
    type: 'guess-output', title: 'Spread Operator',
    question: 'What is the output?',
    code: 'const a = [1, 2];\nconst b = [...a, 3, 4];\nconsole.log(b.length);',
    options: ['4', '2', '3', 'undefined'],
    correctAnswer: '4',
    explanation: 'Spread expands [1,2] into individual elements. b = [1, 2, 3, 4] which has length 4.',
    xpReward: 22, coinReward: 5,
    hint: 'Spread (...) unpacks the array into individual items.',
  },

  // Level 57 - Java - Fix Code
  {
    id: 57, level: 57, language: 'java', difficulty: 'intermediate',
    type: 'fix-code', title: 'Fix Generic List',
    question: 'Fix the import and declaration for an ArrayList of Strings:',
    code: 'List<String> names = new ArrayList();',
    options: [
      'import java.util.ArrayList; then List<String> names = new ArrayList<>();',
      'List names = new ArrayList<String>();',
      'ArrayList names = new List<String>();',
      'The code is already correct',
    ],
    correctAnswer: 'import java.util.ArrayList; then List<String> names = new ArrayList<>();',
    explanation: 'You need to import ArrayList. Also, the diamond operator <> should be used for type inference in modern Java.',
    xpReward: 22, coinReward: 5,
    hint: 'ArrayList is in java.util. It needs to be imported.',
  },

  // Level 58 - Python - Logic Master
  {
    id: 58, level: 58, language: 'python', difficulty: 'intermediate',
    type: 'logic-master', title: 'Default Arguments',
    question: 'What is the output?',
    code: 'def greet(name, msg="Hello"):\n    print(msg, name)\ngreet("Alice")',
    options: ['Hello Alice', 'Alice Hello', 'Hello', 'Error'],
    correctAnswer: 'Hello Alice',
    explanation: 'msg has a default value of "Hello". Calling greet("Alice") uses the default, printing "Hello Alice".',
    xpReward: 22, coinReward: 5,
    hint: 'Default arguments are used when no value is passed.',
  },

  // Level 59 - JavaScript - Logic Master
  {
    id: 59, level: 59, language: 'javascript', difficulty: 'intermediate',
    type: 'logic-master', title: 'Promise Chain',
    question: 'What is the purpose of .then() on a Promise?',
    options: [
      'Handle the resolved value',
      'Handle errors',
      'Cancel the promise',
      'Convert to async',
    ],
    correctAnswer: 'Handle the resolved value',
    explanation: '.then() receives the resolved value of a Promise. .catch() handles errors.',
    xpReward: 22, coinReward: 5,
    hint: 'Think about what happens when a Promise succeeds.',
  },

  // Level 60 - Java - Logic Master
  {
    id: 60, level: 60, language: 'java', difficulty: 'intermediate',
    type: 'logic-master', title: 'Wrapper Classes',
    question: 'What is the wrapper class for int in Java?',
    options: ['Integer', 'Int', 'INT', 'Number'],
    correctAnswer: 'Integer',
    explanation: 'Java has wrapper classes for primitives. int\'s wrapper is Integer (capital I). Used for collections and boxing.',
    xpReward: 22, coinReward: 5,
    hint: 'Wrapper classes have capitalized names.',
  },

  // Level 61 - Python - Fix Code
  {
    id: 61, level: 61, language: 'python', difficulty: 'intermediate',
    type: 'fix-code', title: 'Fix Class Method',
    question: 'Fix the class method:',
    code: 'class Dog:\n    def bark():\n        print("Woof!")',
    options: [
      'def bark(self):',
      'def bark(Dog):',
      'def bark(class):',
      'def bark(this):',
    ],
    correctAnswer: 'def bark(self):',
    explanation: 'Instance methods in Python must have "self" as the first parameter, which refers to the object instance.',
    xpReward: 22, coinReward: 5,
    hint: 'Python instance methods always take self as the first parameter.',
  },

  // Level 62 - JavaScript - Guess Output
  {
    id: 62, level: 62, language: 'javascript', difficulty: 'intermediate',
    type: 'guess-output', title: 'Object Shorthand',
    question: 'What is the output?',
    code: 'const name = "Alice";\nconst age = 30;\nconst person = { name, age };\nconsole.log(person.name);',
    options: ['Alice', 'name', 'undefined', 'Error'],
    correctAnswer: 'Alice',
    explanation: 'ES6 shorthand: { name, age } is equivalent to { name: name, age: age }. person.name is "Alice".',
    xpReward: 22, coinReward: 5,
    hint: 'ES6 shorthand property names use the variable name as the key.',
  },

  // Level 63 - Java - Guess Output
  {
    id: 63, level: 63, language: 'java', difficulty: 'intermediate',
    type: 'guess-output', title: 'String Methods',
    question: 'What is the output?',
    code: 'String s = "Hello World";\nSystem.out.println(s.substring(6));',
    options: ['World', 'Hello', 'Hello World', 'Error'],
    correctAnswer: 'World',
    explanation: 'substring(6) returns characters from index 6 to the end. Index 6 is "W", giving "World".',
    xpReward: 22, coinReward: 5,
    hint: 'Count characters: H=0, e=1, l=2, l=3, o=4, (space)=5, W=6.',
  },

  // Level 64 - Python - Guess Output
  {
    id: 64, level: 64, language: 'python', difficulty: 'intermediate',
    type: 'guess-output', title: 'Set Operations',
    question: 'What is the output?',
    code: 'a = {1, 2, 3}\nb = {2, 3, 4}\nprint(a & b)',
    options: ['{2, 3}', '{1, 2, 3, 4}', '{1, 4}', '{1, 2, 3, 2, 3, 4}'],
    correctAnswer: '{2, 3}',
    explanation: '& on sets gives the intersection — elements in BOTH sets. Both have 2 and 3.',
    xpReward: 22, coinReward: 5,
    hint: '& on sets means intersection (common elements).',
  },

  // Level 65 - JavaScript - Fix Code
  {
    id: 65, level: 65, language: 'javascript', difficulty: 'intermediate',
    type: 'fix-code', title: 'Fix Template Literal',
    question: 'Fix the string interpolation:',
    code: 'const name = "World";\nconsole.log("Hello " + {name} + "!");',
    options: ['`Hello ${name}!`', '"Hello " + name + "!"', '"Hello {name}!"', '"Hello name!"'],
    correctAnswer: '`Hello ${name}!`',
    explanation: 'Template literals use backticks and ${} for interpolation. The original uses {} inside a regular string, which is incorrect.',
    xpReward: 22, coinReward: 5,
    hint: 'Template literals use backticks (`) and ${variable}.',
  },

  // Level 66 - Java - Find Error
  {
    id: 66, level: 66, language: 'java', difficulty: 'intermediate',
    type: 'find-error', title: 'Access Modifier',
    question: 'Why can\'t main() access myMethod()?',
    code: 'public class Test {\n  private void myMethod() {}\n  public static void main(String[] args) {\n    myMethod();\n  }\n}',
    options: [
      'static method cannot call instance method',
      'private blocks access',
      'Missing return type',
      'Wrong method name',
    ],
    correctAnswer: 'static method cannot call instance method',
    explanation: 'main() is static and cannot call instance methods directly. Create an instance first: new Test().myMethod()',
    xpReward: 22, coinReward: 5,
    hint: 'static methods need an object to call instance methods.',
  },

  // Level 67 - Python - Logic Master
  {
    id: 67, level: 67, language: 'python', difficulty: 'intermediate',
    type: 'logic-master', title: 'Generator',
    question: 'What keyword makes a function a generator in Python?',
    options: ['yield', 'return', 'generate', 'async'],
    correctAnswer: 'yield',
    explanation: 'The yield keyword makes a function a generator. Instead of returning all values, it yields them one at a time.',
    xpReward: 24, coinReward: 5,
    hint: 'Think of pausing and resuming a function.',
  },

  // Level 68 - JavaScript - Logic Master
  {
    id: 68, level: 68, language: 'javascript', difficulty: 'intermediate',
    type: 'logic-master', title: 'Prototype Chain',
    question: 'What does Array.prototype.push do?',
    options: [
      'Adds an element to the end of the array',
      'Removes the last element',
      'Adds to the front',
      'Sorts the array',
    ],
    correctAnswer: 'Adds an element to the end of the array',
    explanation: 'Array.prototype.push() adds one or more elements to the end of an array and returns the new length.',
    xpReward: 24, coinReward: 5,
    hint: 'push vs pop: one adds, one removes.',
  },

  // Level 69 - Java - Code Builder
  {
    id: 69, level: 69, language: 'java', difficulty: 'intermediate',
    type: 'code-builder', title: 'Try-Catch Block',
    question: 'Arrange the try-catch block correctly:',
    options: [
      'try {',
      '    int result = Integer.parseInt("abc");',
      '} catch (NumberFormatException e) {',
      '    System.out.println("Invalid number");',
      '}',
    ],
    correctAnswer: 'try {\n    int result = Integer.parseInt("abc");\n} catch (NumberFormatException e) {\n    System.out.println("Invalid number");\n}',
    explanation: 'try block wraps the risky code, catch block handles the specific exception.',
    xpReward: 24, coinReward: 5,
    hint: 'try comes before catch.',
  },

  // Level 70 - Python - Guess Output
  {
    id: 70, level: 70, language: 'python', difficulty: 'intermediate',
    type: 'guess-output', title: 'Unpacking',
    question: 'What is the output?',
    code: 'first, *rest = [1, 2, 3, 4, 5]\nprint(rest)',
    options: ['[2, 3, 4, 5]', '[1, 2, 3, 4, 5]', '[1]', '[2, 3, 4]'],
    correctAnswer: '[2, 3, 4, 5]',
    explanation: 'The * operator in unpacking collects all remaining elements. first=1, rest=[2, 3, 4, 5].',
    xpReward: 24, coinReward: 5,
    hint: '*rest captures all remaining values after the first.',
  },

  // ==================== ADVANCED: LEVELS 71–100 ====================

  // Level 71 - JavaScript - Logic Master
  {
    id: 71, level: 71, language: 'javascript', difficulty: 'advanced',
    type: 'logic-master', title: 'Event Loop',
    question: 'What is the output order?',
    code: 'console.log("A");\nsetTimeout(() => console.log("B"), 0);\nconsole.log("C");',
    options: ['A, C, B', 'A, B, C', 'B, A, C', 'C, A, B'],
    correctAnswer: 'A, C, B',
    explanation: 'Synchronous code (A, C) runs first. setTimeout callback goes to the task queue and runs after. Output: A, C, B.',
    xpReward: 28, coinReward: 6,
    hint: 'setTimeout is async — it goes to the task queue even with 0ms delay.',
  },

  // Level 72 - Java - Logic Master
  {
    id: 72, level: 72, language: 'java', difficulty: 'advanced',
    type: 'logic-master', title: 'Generics',
    question: 'What does <T> mean in: public <T> T getFirst(List<T> list)?',
    options: [
      'T is a generic type parameter',
      'T is the return type',
      'T means Integer',
      'T is a template class',
    ],
    correctAnswer: 'T is a generic type parameter',
    explanation: '<T> declares a generic type. The method can work with any type. If called with List<String>, T becomes String.',
    xpReward: 28, coinReward: 6,
    hint: 'Generics make code work with any type while maintaining type safety.',
  },

  // Level 73 - Python - Logic Master
  {
    id: 73, level: 73, language: 'python', difficulty: 'advanced',
    type: 'logic-master', title: 'Decorator',
    question: 'What does @staticmethod do in Python?',
    options: [
      'Makes a method callable without an instance',
      'Makes a method private',
      'Makes a method run once',
      'Caches the method result',
    ],
    correctAnswer: 'Makes a method callable without an instance',
    explanation: '@staticmethod defines a method that doesn\'t receive self or cls. It can be called on the class directly.',
    xpReward: 28, coinReward: 6,
    hint: 'static = belongs to the class, not the instance.',
  },

  // Level 74 - JavaScript - Guess Output
  {
    id: 74, level: 74, language: 'javascript', difficulty: 'advanced',
    type: 'guess-output', title: 'Symbol Coercion',
    question: 'What is the output?',
    code: 'console.log(1 + "2");',
    options: ['"12"', '3', '12', 'Error'],
    correctAnswer: '"12"',
    explanation: 'When + is used with a number and a string, JavaScript converts the number to a string and concatenates.',
    xpReward: 28, coinReward: 6,
    hint: 'When one operand is a string, + does concatenation.',
  },

  // Level 75 - Java - Guess Output
  {
    id: 75, level: 75, language: 'java', difficulty: 'advanced',
    type: 'guess-output', title: 'StringBuilder vs String',
    question: 'Which is more efficient for many concatenations in a loop?',
    options: ['StringBuilder', 'String', 'StringBuffer', 'char[]'],
    correctAnswer: 'StringBuilder',
    explanation: 'String is immutable — each concatenation creates a new object. StringBuilder is mutable and much faster for loops.',
    xpReward: 28, coinReward: 6,
    hint: 'Immutable objects create garbage on every change.',
  },

  // Level 76 - Python - Fix Code
  {
    id: 76, level: 76, language: 'python', difficulty: 'advanced',
    type: 'fix-code', title: 'Fix Mutable Default',
    question: 'Fix this common Python bug:',
    code: 'def add_item(item, lst=[]):\n    lst.append(item)\n    return lst',
    options: [
      'Use lst=None and initialize inside',
      'Use lst=() instead',
      'Use lst=list() as default',
      'No fix needed',
    ],
    correctAnswer: 'Use lst=None and initialize inside',
    explanation: 'Mutable default arguments are shared across calls. Use None as default and create a new list inside the function.',
    xpReward: 30, coinReward: 6,
    hint: 'Default arguments are evaluated once when the function is defined, not each call.',
  },

  // Level 77 - JavaScript - Logic Master
  {
    id: 77, level: 77, language: 'javascript', difficulty: 'advanced',
    type: 'logic-master', title: 'WeakMap',
    question: 'What is the main advantage of WeakMap over Map?',
    options: [
      'Keys are weakly referenced and can be garbage collected',
      'WeakMap is faster',
      'WeakMap allows primitive keys',
      'WeakMap is iterable',
    ],
    correctAnswer: 'Keys are weakly referenced and can be garbage collected',
    explanation: 'WeakMap holds weak references to keys. If no other reference to a key exists, it can be garbage collected, preventing memory leaks.',
    xpReward: 30, coinReward: 6,
    hint: 'Think about memory management and object lifecycles.',
  },

  // Level 78 - Java - Find Error
  {
    id: 78, level: 78, language: 'java', difficulty: 'advanced',
    type: 'find-error', title: 'Thread Safety',
    question: 'What is the problem with this code in multithreaded context?',
    code: 'public class Counter {\n    private int count = 0;\n    public void increment() { count++; }\n}',
    options: [
      'count++ is not atomic, causing race conditions',
      'count is not initialized',
      'increment is not static',
      'No problem',
    ],
    correctAnswer: 'count++ is not atomic, causing race conditions',
    explanation: 'count++ is a read-modify-write operation. Multiple threads can interleave, corrupting count. Use AtomicInteger or synchronize.',
    xpReward: 30, coinReward: 6,
    hint: 'count++ involves 3 operations: read, increment, write. Threads can interrupt between them.',
  },

  // Level 79 - Python - Guess Output
  {
    id: 79, level: 79, language: 'python', difficulty: 'advanced',
    type: 'guess-output', title: 'Context Manager',
    question: 'What does the "with" statement guarantee?',
    code: 'with open("file.txt") as f:\n    data = f.read()',
    options: [
      'The file is closed even if an exception occurs',
      'The file is read-only',
      'The file is created if it doesn\'t exist',
      'Nothing special',
    ],
    correctAnswer: 'The file is closed even if an exception occurs',
    explanation: 'Context managers ensure __exit__ is called even if an error occurs. The file will always be properly closed.',
    xpReward: 30, coinReward: 6,
    hint: 'with handles resource cleanup automatically.',
  },

  // Level 80 - JavaScript - Fix Code
  {
    id: 80, level: 80, language: 'javascript', difficulty: 'advanced',
    type: 'fix-code', title: 'Fix Memory Leak',
    question: 'Fix the event listener memory leak:',
    code: 'function setup() {\n  document.addEventListener("click", () => { console.log("clicked"); });\n}',
    options: [
      'Store the handler reference and use removeEventListener',
      'Use window instead of document',
      'Use once: true option',
      'No fix needed',
    ],
    correctAnswer: 'Use once: true option',
    explanation: 'If the handler should fire only once, { once: true } auto-removes it. Otherwise, store the reference for removeEventListener.',
    xpReward: 30, coinReward: 6,
    hint: 'Arrow functions in addEventListener cannot be removed unless you have a reference.',
  },

  // Level 81 - Java - Code Builder
  {
    id: 81, level: 81, language: 'java', difficulty: 'advanced',
    type: 'code-builder', title: 'Lambda and Stream',
    question: 'Arrange the code to filter and collect even numbers using streams:',
    options: [
      'List<Integer> nums = Arrays.asList(1, 2, 3, 4, 5, 6);',
      'List<Integer> evens = nums.stream()',
      '    .filter(n -> n % 2 == 0)',
      '    .collect(Collectors.toList());',
    ],
    correctAnswer: 'List<Integer> nums = Arrays.asList(1, 2, 3, 4, 5, 6);\nList<Integer> evens = nums.stream()\n    .filter(n -> n % 2 == 0)\n    .collect(Collectors.toList());',
    explanation: 'Stream pipeline: source → filter → collect. The order must follow stream processing steps.',
    xpReward: 30, coinReward: 6,
    hint: 'Stream operations are chained in order: stream(), then operations, then terminal operation.',
  },

  // Level 82 - Python - Logic Master
  {
    id: 82, level: 82, language: 'python', difficulty: 'advanced',
    type: 'logic-master', title: 'Metaclass',
    question: 'What is a metaclass in Python?',
    options: [
      'A class that defines how other classes are created',
      'A class with no instances',
      'A class that inherits from multiple parents',
      'A private class',
    ],
    correctAnswer: 'A class that defines how other classes are created',
    explanation: 'Metaclasses are "classes of classes". They control class creation, attribute access, and more. type is the default metaclass.',
    xpReward: 30, coinReward: 6,
    hint: 'If classes create instances, what creates classes?',
  },

  // Level 83 - JavaScript - Find Error
  {
    id: 83, level: 83, language: 'javascript', difficulty: 'advanced',
    type: 'find-error', title: 'This Context',
    question: 'Why does this fail?',
    code: 'const obj = {\n  value: 42,\n  getValue: function() {\n    return setTimeout(function() {\n      console.log(this.value);\n    }, 100);\n  }\n};',
    options: [
      'this inside setTimeout is not obj',
      'setTimeout is not async',
      'value is not accessible',
      'No error',
    ],
    correctAnswer: 'this inside setTimeout is not obj',
    explanation: 'Regular functions in setTimeout have their own "this" (global/undefined in strict mode). Use arrow function or .bind(this) instead.',
    xpReward: 30, coinReward: 6,
    hint: 'Arrow functions inherit "this" from the surrounding scope.',
  },

  // Level 84 - Java - Logic Master
  {
    id: 84, level: 84, language: 'java', difficulty: 'advanced',
    type: 'logic-master', title: 'Design Pattern',
    question: 'Which design pattern ensures only one instance of a class exists?',
    options: ['Singleton', 'Factory', 'Observer', 'Decorator'],
    correctAnswer: 'Singleton',
    explanation: 'The Singleton pattern restricts class instantiation to one object. It provides a global access point to that instance.',
    xpReward: 30, coinReward: 6,
    hint: 'Think: "single" instance.',
  },

  // Level 85 - Python - Guess Output
  {
    id: 85, level: 85, language: 'python', difficulty: 'advanced',
    type: 'guess-output', title: '__slots__',
    question: 'What is the main benefit of using __slots__?',
    options: [
      'Reduces memory usage by preventing __dict__',
      'Makes attributes private',
      'Speeds up method calls',
      'Enables multiple inheritance',
    ],
    correctAnswer: 'Reduces memory usage by preventing __dict__',
    explanation: '__slots__ tells Python to use a fixed set of attributes instead of a dict, reducing memory per instance significantly.',
    xpReward: 30, coinReward: 6,
    hint: 'Each instance normally has a __dict__. What if it didn\'t need one?',
  },

  // Level 86 - JavaScript - Logic Master
  {
    id: 86, level: 86, language: 'javascript', difficulty: 'advanced',
    type: 'logic-master', title: 'Generator Function',
    question: 'What does function* define in JavaScript?',
    options: [
      'A generator function that can pause and resume',
      'A math function',
      'An async function',
      'A constructor',
    ],
    correctAnswer: 'A generator function that can pause and resume',
    explanation: 'Generator functions use function* syntax and yield values one at a time, pausing between yields.',
    xpReward: 30, coinReward: 6,
    hint: 'Generators are like Python generators — they yield, not return.',
  },

  // Level 87 - Java - Guess Output
  {
    id: 87, level: 87, language: 'java', difficulty: 'advanced',
    type: 'guess-output', title: 'Optional',
    question: 'What does Optional.ofNullable(null).orElse("default") return?',
    options: ['"default"', 'null', 'Optional.empty()', 'Error'],
    correctAnswer: '"default"',
    explanation: 'Optional.ofNullable(null) creates an empty Optional. orElse("default") returns "default" when empty.',
    xpReward: 30, coinReward: 6,
    hint: 'orElse provides a fallback when Optional is empty.',
  },

  // Level 88 - Python - Fix Code
  {
    id: 88, level: 88, language: 'python', difficulty: 'advanced',
    type: 'fix-code', title: 'Fix Thread Safety',
    question: 'Fix the thread-unsafe counter:',
    code: 'import threading\ncount = 0\ndef increment():\n    global count\n    count += 1',
    options: [
      'Use threading.Lock() to protect count += 1',
      'Use count = count + 1 instead',
      'Remove global count',
      'Use multiprocessing instead',
    ],
    correctAnswer: 'Use threading.Lock() to protect count += 1',
    explanation: 'count += 1 is not atomic. A Lock ensures only one thread executes count += 1 at a time, preventing race conditions.',
    xpReward: 32, coinReward: 7,
    hint: 'Locks prevent multiple threads from modifying shared data simultaneously.',
  },

  // Level 89 - JavaScript - Guess Output
  {
    id: 89, level: 89, language: 'javascript', difficulty: 'advanced',
    type: 'guess-output', title: 'Proxy',
    question: 'What does JavaScript\'s Proxy object do?',
    options: [
      'Intercepts and customizes object operations',
      'Caches object properties',
      'Clones objects',
      'Freezes objects',
    ],
    correctAnswer: 'Intercepts and customizes object operations',
    explanation: 'Proxy wraps an object and intercepts operations like get, set, delete. Used for validation, logging, and reactive systems.',
    xpReward: 32, coinReward: 7,
    hint: 'Think of a middleware that sits between code and an object.',
  },

  // Level 90 - Java - Fix Code
  {
    id: 90, level: 90, language: 'java', difficulty: 'advanced',
    type: 'fix-code', title: 'Fix Comparable',
    question: 'Fix the Comparable implementation:',
    code: 'class Student implements Comparable<Student> {\n    int grade;\n    public int compareTo(Student other) {\n        return this.grade - other.grade;\n    }\n}',
    options: [
      'The code is correct for ascending order',
      'Should return other.grade - this.grade',
      'Should return boolean',
      'Missing override annotation',
    ],
    correctAnswer: 'The code is correct for ascending order',
    explanation: 'Returning this.grade - other.grade sorts in ascending order. Negative = this comes first, 0 = equal, positive = other comes first.',
    xpReward: 32, coinReward: 7,
    hint: 'compareTo contract: negative means "less than", 0 means "equal", positive means "greater than".',
  },

  // Level 91 - Python - Logic Master
  {
    id: 91, level: 91, language: 'python', difficulty: 'advanced',
    type: 'logic-master', title: 'GIL',
    question: 'What is Python\'s GIL (Global Interpreter Lock)?',
    options: [
      'A mutex that allows only one thread to execute Python code at a time',
      'A garbage collector',
      'A memory allocator',
      'A type system',
    ],
    correctAnswer: 'A mutex that allows only one thread to execute Python code at a time',
    explanation: 'The GIL prevents true parallelism in CPython. Use multiprocessing (not threading) for CPU-bound parallel tasks in Python.',
    xpReward: 32, coinReward: 7,
    hint: 'GIL limits CPU-bound multithreading in CPython.',
  },

  // Level 92 - JavaScript - Fix Code
  {
    id: 92, level: 92, language: 'javascript', difficulty: 'advanced',
    type: 'fix-code', title: 'Fix Promise Error',
    question: 'Fix the unhandled promise rejection:',
    code: 'async function fetchData() {\n  const response = await fetch("/api/data");\n  return response.json();\n}',
    options: [
      'Wrap in try-catch or add .catch()',
      'Remove async keyword',
      'Use then() instead of await',
      'The code is correct',
    ],
    correctAnswer: 'Wrap in try-catch or add .catch()',
    explanation: 'If fetch fails (network error), the Promise rejects. Without error handling, it becomes an unhandled rejection. Use try-catch.',
    xpReward: 32, coinReward: 7,
    hint: 'async functions that can fail need error handling.',
  },

  // Level 93 - Java - Logic Master
  {
    id: 93, level: 93, language: 'java', difficulty: 'advanced',
    type: 'logic-master', title: 'Functional Interface',
    question: 'Which of these is a functional interface in Java?',
    options: ['Runnable', 'Serializable', 'Cloneable', 'Iterable'],
    correctAnswer: 'Runnable',
    explanation: 'A functional interface has exactly one abstract method. Runnable has only run(). It can be used with lambda expressions.',
    xpReward: 32, coinReward: 7,
    hint: 'Functional interfaces have exactly one abstract method and can be used as lambdas.',
  },

  // Level 94 - Python - Guess Output
  {
    id: 94, level: 94, language: 'python', difficulty: 'advanced',
    type: 'guess-output', title: 'Walrus Operator',
    question: 'What does := do in Python 3.8+?',
    code: 'if (n := 10) > 5:\n    print(n)',
    options: ['Assigns and tests in one expression', 'Walrus operator error', 'Compares n to 10', 'Nothing special'],
    correctAnswer: 'Assigns and tests in one expression',
    explanation: ':= (walrus operator) assigns a value AND returns it. n is assigned 10, then 10 > 5 is tested. Prints 10.',
    xpReward: 32, coinReward: 7,
    hint: 'The walrus operator (:=) assigns AND evaluates in one step.',
  },

  // Level 95 - JavaScript - Logic Master
  {
    id: 95, level: 95, language: 'javascript', difficulty: 'advanced',
    type: 'logic-master', title: 'Currying',
    question: 'What is currying in functional programming?',
    options: [
      'Transforming a function with multiple args into a sequence of single-arg functions',
      'Caching function results',
      'Running functions in parallel',
      'Composing two functions',
    ],
    correctAnswer: 'Transforming a function with multiple args into a sequence of single-arg functions',
    explanation: 'Currying: f(a, b, c) becomes f(a)(b)(c). Each call returns a new function expecting the next argument.',
    xpReward: 32, coinReward: 7,
    hint: 'Each curried call takes one argument and returns another function.',
  },

  // Level 96 - Java - Guess Output
  {
    id: 96, level: 96, language: 'java', difficulty: 'advanced',
    type: 'guess-output', title: 'Stream Collectors',
    question: 'What does Collectors.groupingBy() do?',
    options: [
      'Groups elements by a classifier into a Map',
      'Sorts elements',
      'Filters elements',
      'Counts elements',
    ],
    correctAnswer: 'Groups elements by a classifier into a Map',
    explanation: 'groupingBy groups stream elements by a key function. Result is Map<K, List<V>>. Similar to SQL GROUP BY.',
    xpReward: 32, coinReward: 7,
    hint: 'Think SQL GROUP BY — grouping data by a property.',
  },

  // Level 97 - Python - Find Error
  {
    id: 97, level: 97, language: 'python', difficulty: 'advanced',
    type: 'find-error', title: 'Circular Import',
    question: 'What is a circular import in Python?',
    options: [
      'Module A imports B, and B imports A, causing import failure',
      'Importing the same module twice',
      'Importing from a deleted file',
      'Using wildcard imports',
    ],
    correctAnswer: 'Module A imports B, and B imports A, causing import failure',
    explanation: 'Circular imports cause partially-initialized modules. Restructure code to break the cycle, or use lazy imports inside functions.',
    xpReward: 34, coinReward: 7,
    hint: 'Two modules importing each other creates a circular dependency.',
  },

  // Level 98 - JavaScript - Guess Output
  {
    id: 98, level: 98, language: 'javascript', difficulty: 'advanced',
    type: 'guess-output', title: 'Prototype Inheritance',
    question: 'What is the output?',
    code: 'class Animal {\n  speak() { return "..."; }\n}\nclass Dog extends Animal {\n  speak() { return super.speak() + " Woof!"; }\n}\nconsole.log(new Dog().speak());',
    options: ['... Woof!', 'Woof!', '...', 'Error'],
    correctAnswer: '... Woof!',
    explanation: 'super.speak() calls Animal\'s speak() returning "...". Dog appends " Woof!". Final: "... Woof!".',
    xpReward: 34, coinReward: 7,
    hint: 'super calls the parent class method.',
  },

  // Level 99 - Java - Logic Master
  {
    id: 99, level: 99, language: 'java', difficulty: 'advanced',
    type: 'logic-master', title: 'Memory Model',
    question: 'What does the volatile keyword guarantee in Java?',
    options: [
      'Visibility of changes across threads',
      'Atomicity of compound operations',
      'Thread safety',
      'Faster field access',
    ],
    correctAnswer: 'Visibility of changes across threads',
    explanation: 'volatile ensures changes to a variable are visible to all threads immediately. It does NOT guarantee atomicity of compound operations like count++.',
    xpReward: 34, coinReward: 7,
    hint: 'volatile = visibility. synchronized = visibility + atomicity.',
  },

  // Level 100 - Python + JavaScript + Java - Logic Master (Grand Finale)
  {
    id: 100, level: 100, language: 'python', difficulty: 'advanced',
    type: 'logic-master', title: 'The Final Challenge',
    question: 'What is the time complexity of binary search?',
    options: ['O(log n)', 'O(n)', 'O(n²)', 'O(1)'],
    correctAnswer: 'O(log n)',
    explanation: 'Binary search halves the search space each step. With n elements, it takes at most log₂(n) steps. Far faster than O(n) linear search.',
    xpReward: 50, coinReward: 20,
    hint: 'Each step cuts the problem in half.',
  },
];
