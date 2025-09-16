import { testCompiler, type TestCase } from "../lib/test-compiler"

// Test data for all three languages
const testData = {
  javascript: {
    buggyCode: `function sumArray(numbers) {
    let sum = 0;
    for (let i = 0; i <= numbers.length; i++) {
        sum += numbers[i];
    }
    return sum;
}`,
    correctCode: `function sumArray(numbers) {
    let sum = 0;
    for (let i = 0; i < numbers.length; i++) {
        sum += numbers[i];
    }
    return sum;
}`,
    testCases: [
      { input: "[1, 2, 3, 4, 5]", expected: "15" },
      { input: "[10, -5, 3]", expected: "8" },
      { input: "[]", expected: "0" },
    ] as TestCase[],
  },

  python: {
    buggyCode: `def reverse_string(text):
    reversed_text = ""
    for i in range(len(text)):
        reversed_text += text[i]
    return reversed_text`,
    correctCode: `def reverse_string(text):
    reversed_text = ""
    for i in range(len(text)):
        reversed_text += text[len(text) - 1 - i]
    return reversed_text`,
    testCases: [
      { input: "hello", expected: "olleh" },
      { input: "python", expected: "nohtyp" },
      { input: "a", expected: "a" },
    ] as TestCase[],
  },

  c: {
    buggyCode: `#include <stdio.h>

int factorial(int n) {
    int result = 0;
    for (int i = 1; i <= n; i++) {
        result *= i;
    }
    return result;
}`,
    correctCode: `#include <stdio.h>

int factorial(int n) {
    int result = 1;
    for (int i = 1; i <= n; i++) {
        result *= i;
    }
    return result;
}`,
    testCases: [
      { input: "5", expected: "120" },
      { input: "3", expected: "6" },
      { input: "0", expected: "1" },
    ] as TestCase[],
  },
}

async function runAllTests() {
  console.log("🚀 Starting Comprehensive Compiler Testing...")
  console.log("=".repeat(60))

  for (const [language, data] of Object.entries(testData)) {
    console.log(`\n📝 Testing ${language.toUpperCase()} Compiler`)
    console.log("-".repeat(40))

    // Test buggy code (should fail)
    console.log(`\n❌ Testing BUGGY code:`)
    const buggyResult = await testCompiler(language, data.buggyCode, data.testCases)
    console.log(`Result: ${buggyResult.passed}/${buggyResult.total} tests passed`)

    // Test correct code (should pass)
    console.log(`\n✅ Testing CORRECT code:`)
    const correctResult = await testCompiler(language, data.correctCode, data.testCases)
    console.log(`Result: ${correctResult.passed}/${correctResult.total} tests passed`)

    // Summary
    console.log(`\n📊 ${language.toUpperCase()} Summary:`)
    console.log(`  - Buggy code: ${buggyResult.passed}/${buggyResult.total} passed (should be low)`)
    console.log(`  - Correct code: ${correctResult.passed}/${correctResult.total} passed (should be high)`)

    if (correctResult.passed === correctResult.total) {
      console.log(`  ✅ ${language.toUpperCase()} compiler working correctly!`)
    } else {
      console.log(`  ❌ ${language.toUpperCase()} compiler has issues!`)
    }
  }

  console.log("\n" + "=".repeat(60))
  console.log("🎉 Compiler testing complete!")
}

// Run the tests
runAllTests().catch(console.error)
