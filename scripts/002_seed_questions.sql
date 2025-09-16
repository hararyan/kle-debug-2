-- Insert sample debugging questions with buggy code and test cases
INSERT INTO public.questions (question_number, title, description, buggy_code, test_cases) VALUES 
(1, 'Array Sum Bug', 'Fix the bug in this array sum function', 
 '{
   "javascript": "function arraySum(arr) {\n  let sum = 0;\n  for (let i = 0; i <= arr.length; i++) {\n    sum += arr[i];\n  }\n  return sum;\n}",
   "python": "def array_sum(arr):\n    sum = 0\n    for i in range(len(arr) + 1):\n        sum += arr[i]\n    return sum",
   "java": "public static int arraySum(int[] arr) {\n    int sum = 0;\n    for (int i = 0; i <= arr.length; i++) {\n        sum += arr[i];\n    }\n    return sum;\n}",
   "cpp": "int arraySum(vector<int> arr) {\n    int sum = 0;\n    for (int i = 0; i <= arr.size(); i++) {\n        sum += arr[i];\n    }\n    return sum;\n}"
 }',
 '{
   "testCases": [
     {"input": "[1, 2, 3, 4, 5]", "expectedOutput": "15"},
     {"input": "[10, -5, 3]", "expectedOutput": "8"},
     {"input": "[0]", "expectedOutput": "0"},
     {"input": "[]", "expectedOutput": "0"}
   ]
 }'),

(2, 'String Reversal Bug', 'Fix the bug in this string reversal function',
 '{
   "javascript": "function reverseString(str) {\n  let reversed = \"\";\n  for (let i = str.length; i >= 0; i--) {\n    reversed += str[i];\n  }\n  return reversed;\n}",
   "python": "def reverse_string(s):\n    reversed_str = \"\"\n    for i in range(len(s), -1, -1):\n        reversed_str += s[i]\n    return reversed_str",
   "java": "public static String reverseString(String str) {\n    String reversed = \"\";\n    for (int i = str.length(); i >= 0; i--) {\n        reversed += str.charAt(i);\n    }\n    return reversed;\n}",
   "cpp": "string reverseString(string str) {\n    string reversed = \"\";\n    for (int i = str.length(); i >= 0; i--) {\n        reversed += str[i];\n    }\n    return reversed;\n}"
 }',
 '{
   "testCases": [
     {"input": "\"hello\"", "expectedOutput": "\"olleh\""},
     {"input": "\"world\"", "expectedOutput": "\"dlrow\""},
     {"input": "\"a\"", "expectedOutput": "\"a\""},
     {"input": "\"\"", "expectedOutput": "\"\""}
   ]
 }'),

(3, 'Factorial Bug', 'Fix the bug in this factorial function',
 '{
   "javascript": "function factorial(n) {\n  if (n <= 1) return 1;\n  return n * factorial(n + 1);\n}",
   "python": "def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n + 1)",
   "java": "public static int factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n + 1);\n}",
   "cpp": "int factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n + 1);\n}"
 }',
 '{
   "testCases": [
     {"input": "5", "expectedOutput": "120"},
     {"input": "3", "expectedOutput": "6"},
     {"input": "1", "expectedOutput": "1"},
     {"input": "0", "expectedOutput": "1"}
   ]
 }'),

(4, 'Binary Search Bug', 'Fix the bug in this binary search function',
 '{
   "javascript": "function binarySearch(arr, target) {\n  let left = 0;\n  let right = arr.length;\n  while (left < right) {\n    let mid = Math.floor((left + right) / 2);\n    if (arr[mid] === target) return mid;\n    else if (arr[mid] < target) left = mid;\n    else right = mid;\n  }\n  return -1;\n}",
   "python": "def binary_search(arr, target):\n    left = 0\n    right = len(arr)\n    while left < right:\n        mid = (left + right) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            left = mid\n        else:\n            right = mid\n    return -1",
   "java": "public static int binarySearch(int[] arr, int target) {\n    int left = 0;\n    int right = arr.length;\n    while (left < right) {\n        int mid = (left + right) / 2;\n        if (arr[mid] == target) return mid;\n        else if (arr[mid] < target) left = mid;\n        else right = mid;\n    }\n    return -1;\n}",
   "cpp": "int binarySearch(vector<int> arr, int target) {\n    int left = 0;\n    int right = arr.size();\n    while (left < right) {\n        int mid = (left + right) / 2;\n        if (arr[mid] == target) return mid;\n        else if (arr[mid] < target) left = mid;\n        else right = mid;\n    }\n    return -1;\n}"
 }',
 '{
   "testCases": [
     {"input": "[1, 3, 5, 7, 9], 5", "expectedOutput": "2"},
     {"input": "[2, 4, 6, 8, 10], 8", "expectedOutput": "3"},
     {"input": "[1, 2, 3, 4, 5], 1", "expectedOutput": "0"},
     {"input": "[1, 2, 3, 4, 5], 6", "expectedOutput": "-1"}
   ]
 }');
