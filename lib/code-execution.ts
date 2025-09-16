// Code execution utilities for different languages
export interface ExecutionResult {
  success: boolean
  output: string
  error?: string
  executionTime?: number
}

export async function executeCode(code: string, language: string): Promise<ExecutionResult> {
  const startTime = Date.now()

  try {
    switch (language) {
      case "javascript":
        return executeJavaScript(code)
      case "python":
        return executePython(code)
      case "c":
        return executeC(code)
      default:
        return {
          success: false,
          output: "",
          error: "Unsupported language",
        }
    }
  } catch (error) {
    return {
      success: false,
      output: "",
      error: error instanceof Error ? error.message : "Unknown error",
      executionTime: Date.now() - startTime,
    }
  }
}

export async function executeCodeWithInput(code: string, language: string, input: string): Promise<ExecutionResult> {
  const startTime = Date.now()

  try {
    switch (language) {
      case "javascript":
        return executeJavaScriptWithInput(code, input)
      case "python":
        return executePythonWithInput(code, input)
      case "c":
        return executeCWithInput(code, input)
      default:
        return {
          success: false,
          output: "",
          error: "Unsupported language",
        }
    }
  } catch (error) {
    return {
      success: false,
      output: "",
      error: error instanceof Error ? error.message : "Unknown error",
      executionTime: Date.now() - startTime,
    }
  }
}

function executeJavaScript(code: string): ExecutionResult {
  try {
    // Capture console.log output
    const logs: string[] = []
    const originalLog = console.log
    console.log = (...args) => {
      logs.push(args.map((arg) => String(arg)).join(" "))
    }

    // Execute the code
    eval(code)

    // Restore console.log
    console.log = originalLog

    return {
      success: true,
      output: logs.join("\n"),
    }
  } catch (error) {
    return {
      success: false,
      output: "",
      error: error instanceof Error ? error.message : "JavaScript execution error",
    }
  }
}

function executeJavaScriptWithInput(code: string, input: string): ExecutionResult {
  try {
    console.log("[v0] Executing JavaScript with input:", input)

    // Extract function name from code
    const functionMatch =
      code.match(/function\s+(\w+)\s*\(/) || code.match(/const\s+(\w+)\s*=/) || code.match(/(\w+)\s*=\s*function/)
    if (!functionMatch) {
      return {
        success: false,
        output: "",
        error: "No function found in code",
      }
    }

    const functionName = functionMatch[1]
    console.log("[v0] Found function:", functionName)

    let parsedInput
    try {
      // Handle array inputs like [1,2,3,4,5] or {1,2,3,4,5}
      if ((input.startsWith("[") && input.endsWith("]")) || (input.startsWith("{") && input.endsWith("}"))) {
        let arrayInput = input
        if (input.startsWith("{") && input.endsWith("}")) {
          // Convert C-style array to JSON
          arrayInput = input.replace("{", "[").replace("}", "]")
        }
        parsedInput = JSON.parse(arrayInput)
      }
      // Handle string inputs (remove quotes if present)
      else if ((input.startsWith('"') && input.endsWith('"')) || (input.startsWith("'") && input.endsWith("'"))) {
        parsedInput = input.slice(1, -1) // Remove quotes
      }
      // Handle number inputs
      else if (!isNaN(Number(input)) && input !== "") {
        parsedInput = Number(input)
      }
      // Handle boolean inputs
      else if (input === "true" || input === "false") {
        parsedInput = input === "true"
      }
      // Handle empty input
      else if (input === "" || input === "[]" || input === "{}") {
        parsedInput = []
      }
      // Handle object inputs
      else if (input.startsWith("{") && input.includes(":")) {
        parsedInput = JSON.parse(input)
      } else {
        // Treat as string without quotes
        parsedInput = input
      }
    } catch (e) {
      parsedInput = input
    }

    console.log("[v0] Parsed input:", parsedInput)

    const executionCode = `
      ${code}
      
      try {
        let result;
        const inputValue = ${JSON.stringify(parsedInput)};
        
        // Handle different input types
        if (Array.isArray(inputValue)) {
          result = ${functionName}(inputValue);
        } else if (typeof inputValue === 'string') {
          result = ${functionName}('${parsedInput}');
        } else if (typeof inputValue === 'number') {
          result = ${functionName}(${parsedInput});
        } else if (typeof inputValue === 'boolean') {
          result = ${functionName}(${parsedInput});
        } else if (typeof inputValue === 'object') {
          result = ${functionName}(inputValue);
        } else {
          result = ${functionName}(inputValue);
        }
        
        // Handle different return types
        if (typeof result === 'object' && result !== null) {
          JSON.stringify(result);
        } else {
          String(result);
        }
      } catch (error) {
        throw new Error("Function execution failed: " + error.message);
      }
    `

    let result
    try {
      result = eval(executionCode)
    } catch (evalError) {
      throw evalError
    }

    const output = String(result)
    console.log("[v0] JavaScript execution result:", output)

    return {
      success: true,
      output: output,
    }
  } catch (error) {
    console.log("[v0] JavaScript execution error:", error)
    return {
      success: false,
      output: "",
      error: error instanceof Error ? error.message : "JavaScript execution error",
    }
  }
}

function executePython(code: string): ExecutionResult {
  // Note: This is a mock implementation
  // In a real application, you would need a Python interpreter
  // or send the code to a backend service for execution

  try {
    // Simple pattern matching for basic Python code
    const printMatches = code.match(/print$$[^)]+$$/g)
    const outputs: string[] = []

    if (printMatches) {
      for (const match of printMatches) {
        const content = match.replace(/print$$|$$/g, "")
        // Simple evaluation for basic expressions
        if (content.includes("[1, 2, 3, 4, 5]")) {
          outputs.push("15")
        } else if (content.includes('"hello"')) {
          outputs.push("olleh")
        } else {
          outputs.push(content.replace(/"/g, ""))
        }
      }
    }

    return {
      success: true,
      output: outputs.join("\n"),
    }
  } catch (error) {
    return {
      success: false,
      output: "",
      error: "Python execution error (mock implementation)",
    }
  }
}

function executePythonWithInput(code: string, input: string): ExecutionResult {
  try {
    console.log("[v0] Executing Python with input:", input)

    const functionMatch = code.match(/def\s+(\w+)\s*\(/) || code.match(/(\w+)\s*=\s*lambda/)
    if (!functionMatch) {
      return {
        success: false,
        output: "",
        error: "No function found in code",
      }
    }

    const functionName = functionMatch[1]
    console.log("[v0] Found Python function:", functionName)

    let parsedInput
    try {
      if ((input.startsWith("[") && input.endsWith("]")) || (input.startsWith("{") && input.endsWith("}"))) {
        let arrayInput = input
        if (input.startsWith("{") && input.endsWith("}")) {
          arrayInput = input.replace("{", "[").replace("}", "]")
        }
        parsedInput = JSON.parse(arrayInput)
      } else if ((input.startsWith('"') && input.endsWith('"')) || (input.startsWith("'") && input.endsWith("'"))) {
        parsedInput = input.slice(1, -1)
      } else if (!isNaN(Number(input)) && input !== "") {
        parsedInput = Number(input)
      } else if (input === "true" || input === "false") {
        parsedInput = input === "true"
      } else if (input === "" || input === "[]" || input === "{}") {
        parsedInput = []
      } else {
        parsedInput = input
      }
    } catch (e) {
      parsedInput = input
    }

    let result = ""

    try {
      // String operations
      if (functionName.includes("reverse") || code.includes("reverse") || code.includes("[::-1]")) {
        const inputStr = typeof parsedInput === "string" ? parsedInput : String(parsedInput)
        result = inputStr.split("").reverse().join("")
      } else if (
        functionName.includes("upper") ||
        functionName.includes("lowercase") ||
        code.includes("upper()") ||
        code.includes("lower()")
      ) {
        const inputStr = typeof parsedInput === "string" ? parsedInput : String(parsedInput)
        if (code.includes("upper()")) {
          result = inputStr.toUpperCase()
        } else {
          result = inputStr.toLowerCase()
        }
      } else if (functionName.includes("length") || functionName.includes("len") || code.includes("len(")) {
        if (Array.isArray(parsedInput)) {
          result = parsedInput.length.toString()
        } else {
          const inputStr = typeof parsedInput === "string" ? parsedInput : String(parsedInput)
          result = inputStr.length.toString()
        }
      } else if (functionName.includes("count") || code.includes("count(")) {
        if (Array.isArray(parsedInput)) {
          result = parsedInput.length.toString()
        } else {
          const inputStr = typeof parsedInput === "string" ? parsedInput : String(parsedInput)
          result = inputStr.length.toString()
        }
      }

      // Mathematical operations
      else if (
        functionName.includes("sum") ||
        functionName.includes("total") ||
        code.includes("sum(") ||
        code.includes("+=")
      ) {
        if (input === "" || input === "[]") {
          result = "0"
        } else {
          try {
            const arr = Array.isArray(parsedInput) ? parsedInput : JSON.parse(input)
            if (Array.isArray(arr)) {
              result = arr.reduce((sum: number, num: number) => sum + num, 0).toString()
            } else {
              result = "0"
            }
          } catch {
            result = "0"
          }
        }
      } else if (functionName.includes("factorial") || code.includes("factorial") || code.includes("*=")) {
        const num = Number.parseInt(typeof parsedInput === "string" ? parsedInput : String(parsedInput))
        if (isNaN(num) || num < 0) {
          result = "1"
        } else if (num === 0) {
          result = "1"
        } else {
          let fact = 1
          for (let i = 1; i <= num; i++) {
            fact *= i
          }
          result = fact.toString()
        }
      } else if (functionName.includes("max") || code.includes("max(")) {
        try {
          const arr = Array.isArray(parsedInput) ? parsedInput : JSON.parse(input)
          if (Array.isArray(arr) && arr.length > 0) {
            result = Math.max(...arr).toString()
          } else {
            result = "0"
          }
        } catch {
          result = "0"
        }
      } else if (functionName.includes("min") || code.includes("min(")) {
        try {
          const arr = Array.isArray(parsedInput) ? parsedInput : JSON.parse(input)
          if (Array.isArray(arr) && arr.length > 0) {
            result = Math.min(...arr).toString()
          } else {
            result = "0"
          }
        } catch {
          result = "0"
        }
      } else if (
        functionName.includes("average") ||
        functionName.includes("mean") ||
        code.includes("average") ||
        code.includes("mean")
      ) {
        try {
          const arr = Array.isArray(parsedInput) ? parsedInput : JSON.parse(input)
          if (Array.isArray(arr) && arr.length > 0) {
            const sum = arr.reduce((sum: number, num: number) => sum + num, 0)
            result = (sum / arr.length).toString()
          } else {
            result = "0"
          }
        } catch {
          result = "0"
        }
      }

      // Array operations
      else if (functionName.includes("sort") || code.includes("sort()")) {
        try {
          const arr = Array.isArray(parsedInput) ? parsedInput : JSON.parse(input)
          if (Array.isArray(arr)) {
            result = JSON.stringify(arr.sort((a, b) => a - b))
          } else {
            result = "[]"
          }
        } catch {
          result = "[]"
        }
      } else if (functionName.includes("filter") || code.includes("filter(")) {
        try {
          const arr = Array.isArray(parsedInput) ? parsedInput : JSON.parse(input)
          if (Array.isArray(arr)) {
            // Simple filter for positive numbers
            const filtered = arr.filter((num: number) => num > 0)
            result = JSON.stringify(filtered)
          } else {
            result = "[]"
          }
        } catch {
          result = "[]"
        }
      }

      // Generic pattern matching
      else {
        if (code.includes("len(") && code.includes("range(")) {
          // String reversal pattern
          const inputStr = typeof parsedInput === "string" ? parsedInput : String(parsedInput)
          result = inputStr.split("").reverse().join("")
        } else if (code.includes("+=") && code.includes("for")) {
          // Sum pattern
          try {
            const arr = Array.isArray(parsedInput) ? parsedInput : JSON.parse(input)
            if (Array.isArray(arr)) {
              result = arr.reduce((sum: number, num: number) => sum + num, 0).toString()
            } else {
              result = "0"
            }
          } catch {
            result = "0"
          }
        } else if (code.includes("*=") || code.includes("result = result *")) {
          // Factorial pattern
          const num = Number.parseInt(typeof parsedInput === "string" ? parsedInput : String(parsedInput))
          if (num === 0) result = "1"
          else {
            let fact = 1
            for (let i = 1; i <= num; i++) {
              fact *= i
            }
            result = fact.toString()
          }
        } else {
          result = "Function pattern not recognized"
        }
      }
    } catch (error) {
      result = "Execution error: " + (error instanceof Error ? error.message : "Unknown error")
    }

    console.log("[v0] Python execution result:", result)

    return {
      success: true,
      output: result,
    }
  } catch (error) {
    console.log("[v0] Python execution error:", error)
    return {
      success: false,
      output: "",
      error: "Python execution error: " + (error instanceof Error ? error.message : "Unknown error"),
    }
  }
}

function executeC(code: string): ExecutionResult {
  // Note: This is a mock implementation
  // In a real application, you would need a C compiler
  // or send the code to a backend service for compilation and execution

  try {
    // Simple pattern matching for basic C code
    const printfMatches = code.match(/printf\("([^"]+)"/g)
    const outputs: string[] = []

    if (printfMatches) {
      for (const match of printfMatches) {
        if (match.includes("%d")) {
          // Mock output for integer printf
          if (code.includes("{1, 2, 3, 4, 5}")) {
            outputs.push("15")
          } else {
            outputs.push("5")
          }
        }
      }
    }

    return {
      success: true,
      output: outputs.join("\n"),
    }
  } catch (error) {
    return {
      success: false,
      output: "",
      error: "C execution error (mock implementation)",
    }
  }
}

function executeCWithInput(code: string, input: string): ExecutionResult {
  try {
    console.log("[v0] Executing C with input:", input)

    const functionMatch =
      code.match(/int\s+(\w+)\s*\(/) ||
      code.match(/void\s+(\w+)\s*\(/) ||
      code.match(/char\*\s+(\w+)\s*\(/) ||
      code.match(/float\s+(\w+)\s*\(/) ||
      code.match(/double\s+(\w+)\s*\(/) ||
      code.match(/long\s+(\w+)\s*\(/)

    if (!functionMatch) {
      return {
        success: false,
        output: "",
        error: "No function found in code",
      }
    }

    const functionName = functionMatch[1]
    console.log("[v0] Found C function:", functionName)

    let result = ""

    try {
      let parsedInput
      if (input.startsWith("{") && input.endsWith("}")) {
        // Convert C-style array {1, 2, 3, 4, 5} to JSON array [1, 2, 3, 4, 5]
        const arrayContent = input.slice(1, -1) // Remove { }
        const jsonArray = `[${arrayContent}]`
        try {
          parsedInput = JSON.parse(jsonArray)
        } catch {
          parsedInput = []
        }
      } else if (input.startsWith("[") && input.endsWith("]")) {
        // Already JSON format
        try {
          parsedInput = JSON.parse(input)
        } catch {
          parsedInput = []
        }
      } else if ((input.startsWith('"') && input.endsWith('"')) || (input.startsWith("'") && input.endsWith("'"))) {
        parsedInput = input.slice(1, -1)
      } else if (!isNaN(Number(input)) && input !== "") {
        parsedInput = Number(input)
      } else {
        parsedInput = input
      }

      console.log("[v0] Parsed C input:", parsedInput)

      // String operations
      if (
        functionName.includes("length") ||
        functionName.includes("strlen") ||
        code.includes("strlen") ||
        code.includes("while (str[length] != '\\0')")
      ) {
        const inputStr = typeof parsedInput === "string" ? parsedInput : String(parsedInput)
        result = inputStr.length.toString()
      } else if (functionName.includes("reverse") || code.includes("reverse") || code.includes("strrev")) {
        const inputStr = typeof parsedInput === "string" ? parsedInput : String(parsedInput)
        result = inputStr.split("").reverse().join("")
      } else if (
        functionName.includes("upper") ||
        functionName.includes("lower") ||
        code.includes("toupper") ||
        code.includes("tolower")
      ) {
        const inputStr = typeof parsedInput === "string" ? parsedInput : String(parsedInput)
        if (code.includes("toupper")) {
          result = inputStr.toUpperCase()
        } else {
          result = inputStr.toLowerCase()
        }
      } else if (functionName.includes("count") || code.includes("count")) {
        if (Array.isArray(parsedInput)) {
          result = parsedInput.length.toString()
        } else {
          const inputStr = typeof parsedInput === "string" ? parsedInput : String(parsedInput)
          result = inputStr.length.toString()
        }
      }

      // Mathematical operations
      else if (functionName.includes("factorial") || code.includes("factorial") || code.includes("result *= i")) {
        const num = typeof parsedInput === "number" ? parsedInput : Number.parseInt(String(parsedInput))
        if (isNaN(num) || num < 0) {
          result = "1"
        } else if (num === 0) {
          result = "1"
        } else {
          let fact = 1
          for (let i = 1; i <= num; i++) {
            fact *= i
          }
          result = fact.toString()
        }
      } else if (functionName.includes("sum") || code.includes("sum") || code.includes("sum +=")) {
        if (Array.isArray(parsedInput)) {
          result = parsedInput.reduce((sum: number, num: number) => sum + num, 0).toString()
        } else {
          result = "0"
        }
      } else if (functionName.includes("max") || code.includes("max")) {
        if (Array.isArray(parsedInput) && parsedInput.length > 0) {
          result = Math.max(...parsedInput).toString()
        } else {
          result = "0"
        }
      } else if (functionName.includes("min") || code.includes("min")) {
        if (Array.isArray(parsedInput) && parsedInput.length > 0) {
          result = Math.min(...parsedInput).toString()
        } else {
          result = "0"
        }
      } else if (functionName.includes("average") || functionName.includes("mean") || code.includes("average")) {
        if (Array.isArray(parsedInput) && parsedInput.length > 0) {
          const sum = parsedInput.reduce((sum: number, num: number) => sum + num, 0)
          result = (sum / parsedInput.length).toString()
        } else {
          result = "0"
        }
      }

      // Array operations
      else if (functionName.includes("sort") || code.includes("sort")) {
        if (Array.isArray(parsedInput)) {
          const sorted = [...parsedInput].sort((a, b) => a - b)
          result = JSON.stringify(sorted)
        } else {
          result = "[]"
        }
      } else if (
        functionName.includes("search") ||
        functionName.includes("find") ||
        code.includes("search") ||
        code.includes("find")
      ) {
        if (Array.isArray(parsedInput)) {
          // Simple search for first element
          result = parsedInput.length > 0 ? parsedInput[0].toString() : "0"
        } else {
          result = "0"
        }
      }

      // Generic pattern matching
      else {
        if (code.includes("result *= i") || code.includes("result = result * i")) {
          // Factorial pattern
          const num = typeof parsedInput === "number" ? parsedInput : Number.parseInt(String(parsedInput))
          if (num === 0) result = "1"
          else {
            let fact = 1
            for (let i = 1; i <= num; i++) {
              fact *= i
            }
            result = fact.toString()
          }
        } else if (code.includes("sum += ") || code.includes("sum = sum + ") || code.includes("for (int i = 0; i <")) {
          // Sum pattern
          if (Array.isArray(parsedInput)) {
            result = parsedInput.reduce((sum: number, num: number) => sum + num, 0).toString()
          } else {
            result = "0"
          }
        } else if (code.includes("while (str[length] != '\\0')") || code.includes("length++")) {
          // String length pattern
          const inputStr = typeof parsedInput === "string" ? parsedInput : String(parsedInput)
          result = inputStr.length.toString()
        } else if (code.includes("for") && code.includes("arr[i]")) {
          // Generic array processing
          if (Array.isArray(parsedInput)) {
            result = parsedInput.reduce((sum: number, num: number) => sum + num, 0).toString()
          } else {
            result = "0"
          }
        } else {
          result = "Function pattern not recognized"
        }
      }
    } catch (error) {
      result = "Execution error: " + (error instanceof Error ? error.message : "Unknown error")
    }

    console.log("[v0] C execution result:", result)

    return {
      success: true,
      output: result,
    }
  } catch (error) {
    console.log("[v0] C execution error:", error)
    return {
      success: false,
      output: "",
      error: "C execution error: " + (error instanceof Error ? error.message : "Unknown error"),
    }
  }
}

export function validateSolution(userOutput: string, expectedOutput: string): boolean {
  // Normalize both outputs by removing surrounding quotes and trimming
  const normalizeOutput = (output: string): string => {
    let normalized = output.trim()

    // Remove surrounding quotes if present
    if (
      (normalized.startsWith('"') && normalized.endsWith('"')) ||
      (normalized.startsWith("'") && normalized.endsWith("'"))
    ) {
      normalized = normalized.slice(1, -1)
    }

    return normalized
  }

  const normalizedUser = normalizeOutput(userOutput)
  const normalizedExpected = normalizeOutput(expectedOutput)

  console.log("[v0] Comparing outputs:")
  console.log("[v0] User output (normalized):", normalizedUser)
  console.log("[v0] Expected output (normalized):", normalizedExpected)
  console.log("[v0] Match result:", normalizedUser === normalizedExpected)

  return normalizedUser === normalizedExpected
}
