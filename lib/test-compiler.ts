import { executeCodeWithInput } from "./code-execution"

export interface TestCase {
  input: string
  expected: string
}

export interface TestResult {
  language: string
  functionName: string
  passed: number
  total: number
  results: Array<{
    input: string
    expected: string
    actual: string
    passed: boolean
  }>
}

export async function testCompiler(language: string, code: string, testCases: TestCase[]): Promise<TestResult> {
  const results = []
  let passed = 0

  for (const testCase of testCases) {
    const result = await executeCodeWithInput(code, language, testCase.input)
    const actualOutput = result.output.trim()
    const expectedOutput = testCase.expected.trim()
    const testPassed = actualOutput === expectedOutput

    if (testPassed) passed++

    results.push({
      input: testCase.input,
      expected: expectedOutput,
      actual: actualOutput,
      passed: testPassed,
    })

    console.log(
      `[v0] Test ${testCase.input}: Expected "${expectedOutput}", Got "${actualOutput}", Passed: ${testPassed}`,
    )
  }

  return {
    language,
    functionName: extractFunctionName(code, language),
    passed,
    total: testCases.length,
    results,
  }
}

function extractFunctionName(code: string, language: string): string {
  let match
  switch (language) {
    case "javascript":
      match = code.match(/function\s+(\w+)\s*\(/)
      break
    case "python":
      match = code.match(/def\s+(\w+)\s*\(/)
      break
    case "c":
      match = code.match(/(?:int|void|char\*)\s+(\w+)\s*\(/)
      break
  }
  return match ? match[1] : "unknown"
}
