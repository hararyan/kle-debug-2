"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Code, Clock, Trophy, CheckCircle, XCircle, Play, SkipForward } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import { getQuestionsByLanguage } from "@/lib/questions"
import { executeCode, executeCodeWithInput, validateSolution } from "@/lib/code-execution"

export default function CompetitionPage() {
  const [participant, setParticipant] = useState<any>(null)
  const [questions, setQuestions] = useState<any[]>([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [userCode, setUserCode] = useState("")
  const [testResults, setTestResults] = useState<any[]>([])
  const [executionResult, setExecutionResult] = useState<any>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [skippedQuestions, setSkippedQuestions] = useState<number[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const initializeCompetition = async () => {
      const participantData = localStorage.getItem("participant")
      if (!participantData) {
        router.push("/")
        return
      }

      const parsed = JSON.parse(participantData)
      setParticipant(parsed)

      try {
        const languageQuestions = await getQuestionsByLanguage(parsed.language)
        console.log("[v0] Loaded questions:", languageQuestions.length)
        setQuestions(languageQuestions)

        if (languageQuestions.length > 0) {
          setUserCode(languageQuestions[0].buggyCode)
        }
      } catch (error) {
        console.error("[v0] Error loading questions:", error)
        setQuestions([])
      } finally {
        setIsLoading(false)
      }
    }

    initializeCompetition()

    const timer = setInterval(() => {
      setTimeElapsed((prev) => prev + 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [router])

  const handleRunCode = async () => {
    setIsRunning(true)
    try {
      const result = await executeCode(userCode, participant.language)
      setExecutionResult(result)
    } catch (error) {
      setExecutionResult({
        success: false,
        output: "",
        error: error instanceof Error ? error.message : "Unknown error",
      })
    }
    setIsRunning(false)
  }

  const runTests = async (code: string, question: any) => {
    console.log("[v0] Starting test execution for question:", question.title)
    const results = []

    try {
      if (question.testCases && Array.isArray(question.testCases)) {
        console.log("[v0] Running", question.testCases.length, "test cases")

        for (let i = 0; i < question.testCases.length; i++) {
          const testCase = question.testCases[i]
          console.log(`[v0] Running test case ${i + 1}:`, testCase)

          const executionResult = await executeCodeWithInput(code, participant.language, testCase.input)

          if (!executionResult.success) {
            console.log(`[v0] Test case ${i + 1} execution failed:`, executionResult.error)
            results.push({
              input: testCase.input,
              expected: testCase.expectedOutput,
              actual: executionResult.error || "Execution failed",
              passed: false,
            })
            continue
          }

          const passed = validateSolution(executionResult.output, testCase.expectedOutput)
          console.log(`[v0] Test case ${i + 1} result:`, {
            input: testCase.input,
            expected: testCase.expectedOutput,
            actual: executionResult.output,
            passed,
          })

          results.push({
            input: testCase.input,
            expected: testCase.expectedOutput,
            actual: executionResult.output,
            passed,
          })
        }
      } else {
        console.log("[v0] No test cases available")
        results.push({
          input: "No test cases",
          expected: "Test cases to be defined",
          actual: "Cannot validate without test cases",
          passed: false,
        })
      }
    } catch (error) {
      console.log("[v0] Test execution error:", error)
      results.push({
        input: "Code compilation",
        expected: "Valid function",
        actual: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
        passed: false,
      })
    }

    console.log("[v0] All test results:", results)
    return results
  }

  const handleSubmit = async () => {
    console.log("[v0] Starting test submission")
    setIsSubmitting(true)
    const question = questions[currentQuestion]
    const results = await runTests(userCode, question)
    setTestResults(results)

    const allPassed = results.every((r) => r.passed)
    console.log("[v0] All tests passed:", allPassed)

    if (allPassed) {
      const isAlreadyCompleted = participant.completedQuestions.includes(question.id)

      if (!isAlreadyCompleted) {
        const updatedParticipant = {
          ...participant,
          completedQuestions: [...participant.completedQuestions, question.id],
          totalScore: participant.totalScore + 25,
        }
        setParticipant(updatedParticipant)
        localStorage.setItem("participant", JSON.stringify(updatedParticipant))

        sendProgressUpdate(updatedParticipant, question.id)
      } else {
        console.log("[v0] Question already completed, no points awarded")
      }
    }

    setIsSubmitting(false)
  }

  const sendProgressUpdate = async (participantData: any, completedQuestionId: string) => {
    try {
      console.log("[v0] Sending progress update to admin")
      await fetch("/api/admin/results", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: participantData.name,
          email: participantData.email,
          language: participantData.language,
          score: participant.completedQuestions.length,
          totalQuestions: questions.length,
          completionTime: timeElapsed,
          isComplete: false,
          lastCompletedQuestion: completedQuestionId,
          questionsDetails: questions.map((q) => ({
            questionId: q.id,
            solved: participantData.completedQuestions.includes(q.id),
            attempts: 1,
            timeSpent: Math.floor(timeElapsed / questions.length),
          })),
        }),
      })
      console.log("[v0] Progress update sent successfully")
    } catch (error) {
      console.error("[v0] Failed to send progress update:", error)
    }
  }

  const skipQuestion = () => {
    const questionIndex = currentQuestion
    setSkippedQuestions((prev) => [...prev, questionIndex])

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setUserCode(questions[currentQuestion + 1].buggyCode)
      setTestResults([])
      setExecutionResult(null)
    } else {
      finishCompetition()
    }
  }

  const finishCompetition = async () => {
    const questionsDetails = questions.map((q, index) => ({
      questionId: q.id,
      solved: participant.completedQuestions.includes(q.id),
      skipped: skippedQuestions.includes(index),
      attempts: 1,
      timeSpent: Math.floor(timeElapsed / questions.length),
    }))

    const finalParticipant = {
      ...participant,
      completionTime: timeElapsed,
      completedAt: Date.now(),
      questionsDetails,
      skippedQuestions,
    }

    try {
      console.log("[v0] Sending final results to admin")
      await fetch("/api/admin/results", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: participant.name,
          email: participant.email,
          language: participant.language,
          score: participant.totalScore / 25,
          totalQuestions: questions.length,
          completionTime: timeElapsed,
          isComplete: true,
          questionsDetails,
          skippedCount: skippedQuestions.length,
        }),
      })
      console.log("[v0] Final results sent successfully")
    } catch (error) {
      console.error("[v0] Failed to submit final results to admin:", error)
    }

    localStorage.setItem("participant", JSON.stringify(finalParticipant))
    router.push("/results")
  }

  const nextQuestion = async () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setUserCode(questions[currentQuestion + 1].buggyCode)
      setTestResults([])
      setExecutionResult(null)
    } else {
      await finishCompetition()
    }
  }

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
      setUserCode(questions[currentQuestion - 1].buggyCode)
      setTestResults([])
      setExecutionResult(null)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  if (!participant || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading competition...</p>
        </div>
      </div>
    )
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Code className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Questions Available</h2>
          <p className="text-gray-600 mb-4">
            No questions found for {participant.language}. Please contact the administrator.
          </p>
          <Button onClick={() => router.push("/")} variant="outline">
            Go Back
          </Button>
        </div>
      </div>
    )
  }

  const question = questions[currentQuestion]
  if (!question) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Question not found. Please refresh the page.</p>
          <Button onClick={() => window.location.reload()} className="mt-4">
            Refresh
          </Button>
        </div>
      </div>
    )
  }

  const allTestsPassed = testResults.length > 0 && testResults.every((r) => r.passed)
  const isCurrentQuestionSkipped = skippedQuestions.includes(currentQuestion)

  const getLanguageDisplay = (lang: string) => {
    switch (lang) {
      case "javascript":
        return "JavaScript"
      case "python":
        return "Python"
      case "c":
        return "C"
      default:
        return lang
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">DebugMaster</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-gray-600" />
                <span className="font-mono text-lg">{formatTime(timeElapsed)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-600" />
                <span className="font-semibold">{participant.totalScore} pts</span>
              </div>
              {skippedQuestions.length > 0 && (
                <div className="flex items-center gap-2">
                  <SkipForward className="h-5 w-5 text-orange-600" />
                  <span className="text-sm text-orange-600">{skippedQuestions.length} skipped</span>
                </div>
              )}
              <Badge variant="outline">{getLanguageDisplay(participant.language)}</Badge>
              <Badge variant="outline">{participant.name}</Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold">
                Question {currentQuestion + 1} of {questions.length}
                {isCurrentQuestionSkipped && (
                  <Badge variant="secondary" className="ml-2">
                    Skipped
                  </Badge>
                )}
              </h2>
              <div className="text-sm text-gray-600">25 points</div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {isCurrentQuestionSkipped && (
            <Alert className="mb-6 bg-orange-50 border-orange-200">
              <SkipForward className="h-4 w-4 text-orange-600" />
              <AlertDescription className="text-orange-800">
                You skipped this question. You can still solve it if you have time!
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {question.title}
                    <Badge variant="secondary">{question.difficulty}</Badge>
                  </CardTitle>
                  <CardDescription>{question.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-2">Buggy Code:</h4>
                      <pre className="bg-gray-100 p-4 rounded text-sm overflow-x-auto">
                        <code>{question.buggyCode}</code>
                      </pre>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Test Cases:</h4>
                      <div className="space-y-2">
                        {question.testCases && Array.isArray(question.testCases) ? (
                          question.testCases.map((test: any, idx: number) => (
                            <div key={idx} className="bg-gray-50 p-3 rounded text-sm">
                              <div>
                                <strong>Input:</strong> {test.input}
                              </div>
                              <div>
                                <strong>Expected Output:</strong> {test.expectedOutput}
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="bg-gray-50 p-3 rounded text-sm text-gray-600">
                            No test cases available for this question.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Your Solution</CardTitle>
                  <CardDescription>
                    Fix the bugs in the {getLanguageDisplay(participant.language)} code below
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Textarea
                      value={userCode}
                      onChange={(e) => setUserCode(e.target.value)}
                      className="font-mono text-sm min-h-[300px]"
                      placeholder="Enter your fixed code here..."
                    />

                    <div className="flex gap-2">
                      <Button
                        onClick={handleRunCode}
                        disabled={isRunning}
                        variant="outline"
                        className="flex-1 bg-transparent"
                      >
                        <Play className="h-4 w-4 mr-2" />
                        {isRunning ? "Running..." : "Run Code"}
                      </Button>
                      <Button onClick={handleSubmit} disabled={isSubmitting} className="flex-1">
                        {isSubmitting ? "Testing..." : "Run Tests"}
                      </Button>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={skipQuestion}
                        variant="outline"
                        className="flex-1 text-orange-600 border-orange-200 hover:bg-orange-50 bg-transparent"
                      >
                        <SkipForward className="h-4 w-4 mr-2" />
                        Skip Question
                      </Button>
                      {currentQuestion > 0 && (
                        <Button
                          onClick={previousQuestion}
                          variant="outline"
                          className="flex-1 text-blue-600 border-blue-200 hover:bg-blue-50 bg-transparent"
                        >
                          ← Previous
                        </Button>
                      )}
                    </div>

                    {executionResult && (
                      <div className="space-y-2">
                        <h4 className="font-semibold">Code Output:</h4>
                        <div
                          className={`p-3 rounded border ${
                            executionResult.success ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"
                          }`}
                        >
                          {executionResult.success ? (
                            <pre className="text-sm whitespace-pre-wrap">{executionResult.output || "No output"}</pre>
                          ) : (
                            <div className="text-red-600 text-sm">{executionResult.error}</div>
                          )}
                        </div>
                      </div>
                    )}

                    {testResults.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-semibold">Test Results:</h4>
                        {testResults.map((result, idx) => (
                          <div
                            key={idx}
                            className={`p-3 rounded border ${result.passed ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              {result.passed ? (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              ) : (
                                <XCircle className="h-4 w-4 text-red-600" />
                              )}
                              <span className="font-medium">{result.passed ? "PASSED" : "FAILED"}</span>
                            </div>
                            <div className="text-sm space-y-1">
                              <div>
                                <strong>Input:</strong> {result.input}
                              </div>
                              <div>
                                <strong>Expected:</strong> {result.expected}
                              </div>
                              <div>
                                <strong>Actual:</strong> {result.actual}
                              </div>
                            </div>
                          </div>
                        ))}

                        {allTestsPassed && (
                          <Alert className="bg-green-50 border-green-200">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <AlertDescription className="text-green-800">
                              All tests passed! You earned 25 points.
                            </AlertDescription>
                          </Alert>
                        )}

                        <Button onClick={nextQuestion} disabled={!allTestsPassed} className="w-full">
                          {currentQuestion === questions.length - 1 ? "Finish Competition" : "Next Question"}
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
