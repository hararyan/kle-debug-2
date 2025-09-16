export interface Question {
  id: string
  title: string
  language: "javascript" | "python" | "c"
  description: string
  buggyCode: string
  correctCode: string
  testCases: Array<{
    input: string
    expectedOutput: string
  }>
  difficulty: "easy" | "medium" | "hard"
  createdAt: string
  createdBy: string
}

// Default questions for each language
export const DEFAULT_QUESTIONS: Record<string, Question[]> = {
  javascript: [
    {
      id: "js-1",
      title: "Array Sum Bug",
      language: "javascript",
      description: "Fix the function that should calculate the sum of all numbers in an array.",
      buggyCode: `function sumArray(arr) {
  let sum = 0;
  for (let i = 0; i <= arr.length; i++) {
    sum += arr[i];
  }
  return sum;
}

// Test the function
console.log(sumArray([1, 2, 3, 4, 5])); // Should output 15`,
      correctCode: `function sumArray(arr) {
  let sum = 0;
  for (let i = 0; i < arr.length; i++) {
    sum += arr[i];
  }
  return sum;
}

// Test the function
console.log(sumArray([1, 2, 3, 4, 5])); // Should output 15`,
      testCases: [
        { input: "[1, 2, 3, 4, 5]", expectedOutput: "15" },
        { input: "[10, 20, 30]", expectedOutput: "60" },
      ],
      difficulty: "easy",
      createdAt: new Date().toISOString(),
      createdBy: "system",
    },
    {
      id: "js-2",
      title: "String Reversal Bug",
      language: "javascript",
      description: "Fix the function that should reverse a string.",
      buggyCode: `function reverseString(str) {
  let reversed = "";
  for (let i = str.length; i >= 0; i--) {
    reversed += str[i];
  }
  return reversed;
}

// Test the function
console.log(reverseString("hello")); // Should output "olleh"`,
      correctCode: `function reverseString(str) {
  let reversed = "";
  for (let i = str.length - 1; i >= 0; i--) {
    reversed += str[i];
  }
  return reversed;
}

// Test the function
console.log(reverseString("hello")); // Should output "olleh"`,
      testCases: [
        { input: '"hello"', expectedOutput: '"olleh"' },
        { input: '"world"', expectedOutput: '"dlrow"' },
      ],
      difficulty: "easy",
      createdAt: new Date().toISOString(),
      createdBy: "system",
    },
  ],
  python: [
    {
      id: "py-1",
      title: "List Sum Bug",
      language: "python",
      description: "Fix the function that should calculate the sum of all numbers in a list.",
      buggyCode: `def sum_list(numbers):
    total = 0
    for i in range(len(numbers) + 1):
        total += numbers[i]
    return total

# Test the function
print(sum_list([1, 2, 3, 4, 5]))  # Should output 15`,
      correctCode: `def sum_list(numbers):
    total = 0
    for i in range(len(numbers)):
        total += numbers[i]
    return total

# Test the function
print(sum_list([1, 2, 3, 4, 5]))  # Should output 15`,
      testCases: [
        { input: "[1, 2, 3, 4, 5]", expectedOutput: "15" },
        { input: "[10, 20, 30]", expectedOutput: "60" },
      ],
      difficulty: "easy",
      createdAt: new Date().toISOString(),
      createdBy: "system",
    },
    {
      id: "py-2",
      title: "String Reversal Bug",
      language: "python",
      description: "Fix the function that should reverse a string.",
      buggyCode: `def reverse_string(text):
    reversed_text = ""
    for i in range(len(text), -1, -1):
        reversed_text += text[i]
    return reversed_text

# Test the function
print(reverse_string("hello"))  # Should output "olleh"`,
      correctCode: `def reverse_string(text):
    reversed_text = ""
    for i in range(len(text) - 1, -1, -1):
        reversed_text += text[i]
    return reversed_text

# Test the function
print(reverse_string("hello"))  # Should output "olleh"`,
      testCases: [
        { input: '"hello"', expectedOutput: '"olleh"' },
        { input: '"world"', expectedOutput: '"dlrow"' },
      ],
      difficulty: "easy",
      createdAt: new Date().toISOString(),
      createdBy: "system",
    },
  ],
  c: [
    {
      id: "c-1",
      title: "Array Sum Bug",
      language: "c",
      description: "Fix the function that should calculate the sum of all numbers in an array.",
      buggyCode: `#include <stdio.h>

int sum_array(int arr[], int size) {
    int sum = 0;
    for (int i = 0; i <= size; i++) {
        sum += arr[i];
    }
    return sum;
}

int main() {
    int numbers[] = {1, 2, 3, 4, 5};
    int size = 5;
    printf("%d\\n", sum_array(numbers, size)); // Should output 15
    return 0;
}`,
      correctCode: `#include <stdio.h>

int sum_array(int arr[], int size) {
    int sum = 0;
    for (int i = 0; i < size; i++) {
        sum += arr[i];
    }
    return sum;
}

int main() {
    int numbers[] = {1, 2, 3, 4, 5};
    int size = 5;
    printf("%d\\n", sum_array(numbers, size)); // Should output 15
    return 0;
}`,
      testCases: [
        { input: "{1, 2, 3, 4, 5}", expectedOutput: "15" },
        { input: "{10, 20, 30}", expectedOutput: "60" },
      ],
      difficulty: "easy",
      createdAt: new Date().toISOString(),
      createdBy: "system",
    },
    {
      id: "c-2",
      title: "String Length Bug",
      language: "c",
      description: "Fix the function that should calculate the length of a string.",
      buggyCode: `#include <stdio.h>

int string_length(char str[]) {
    int length = 0;
    while (str[length] != '\\0') {
        length++;
    }
    return length + 1;
}

int main() {
    char text[] = "hello";
    printf("%d\\n", string_length(text)); // Should output 5
    return 0;
}`,
      correctCode: `#include <stdio.h>

int string_length(char str[]) {
    int length = 0;
    while (str[length] != '\\0') {
        length++;
    }
    return length;
}

int main() {
    char text[] = "hello";
    printf("%d\\n", string_length(text)); // Should output 5
    return 0;
}`,
      testCases: [
        { input: '"hello"', expectedOutput: "5" },
        { input: '"world"', expectedOutput: "5" },
      ],
      difficulty: "easy",
      createdAt: new Date().toISOString(),
      createdBy: "system",
    },
  ],
}

// Question management functions
export async function getQuestionsByLanguage(language: string): Promise<Question[]> {
  const customQuestions = await getCustomQuestions()
  const defaultQuestions = DEFAULT_QUESTIONS[language] || []
  const languageQuestions = customQuestions.filter((q) => q.language === language)

  return [...defaultQuestions, ...languageQuestions]
}

export async function getCustomQuestions(): Promise<Question[]> {
  try {
    const response = await fetch("/api/admin/questions")

    if (!response.ok) {
      console.error("Failed to fetch questions:", response.statusText)
      return []
    }

    const { questions } = await response.json()
    return questions || []
  } catch (error) {
    console.error("Error in getCustomQuestions:", error)
    return []
  }
}

export async function saveCustomQuestion(question: Question): Promise<boolean> {
  try {
    const response = await fetch("/api/admin/questions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(question),
    })

    return response.ok
  } catch (error) {
    console.error("Error in saveCustomQuestion:", error)
    return false
  }
}

export async function deleteCustomQuestion(questionId: string): Promise<boolean> {
  try {
    const response = await fetch(`/api/admin/questions?id=${questionId}`, {
      method: "DELETE",
    })

    return response.ok
  } catch (error) {
    console.error("Error in deleteCustomQuestion:", error)
    return false
  }
}
