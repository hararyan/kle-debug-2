"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Code, Plus, Trash2, Edit, Save, X } from "lucide-react"
import {
  type Question,
  getCustomQuestions,
  saveCustomQuestion,
  deleteCustomQuestion,
  DEFAULT_QUESTIONS,
} from "@/lib/questions"

const ADMIN_CODE = "ADMIN2024"

export default function AdminQuestionsPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [adminCode, setAdminCode] = useState("")
  const [customQuestions, setCustomQuestions] = useState<Question[]>([])
  const [editingQuestion, setEditingQuestion] = useState<string | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Form state for new/editing questions
  const [formData, setFormData] = useState({
    title: "",
    language: "",
    description: "",
    buggyCode: "",
    correctCode: "",
    testCases: [{ input: "", expectedOutput: "" }],
    difficulty: "easy",
  })

  useEffect(() => {
    if (isAuthenticated) {
      loadCustomQuestions()
    }
  }, [isAuthenticated])

  const loadCustomQuestions = async () => {
    const questions = await getCustomQuestions()
    setCustomQuestions(questions)
  }

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (adminCode.toUpperCase() === ADMIN_CODE) {
      setIsAuthenticated(true)
      setError(null)
    } else {
      setError("Invalid admin code")
    }
  }

  const resetForm = () => {
    setFormData({
      title: "",
      language: "",
      description: "",
      buggyCode: "",
      correctCode: "",
      testCases: [{ input: "", expectedOutput: "" }],
      difficulty: "easy",
    })
    setShowAddForm(false)
    setEditingQuestion(null)
  }

  const handleAddTestCase = () => {
    setFormData({
      ...formData,
      testCases: [...formData.testCases, { input: "", expectedOutput: "" }],
    })
  }

  const handleRemoveTestCase = (index: number) => {
    const newTestCases = formData.testCases.filter((_, i) => i !== index)
    setFormData({ ...formData, testCases: newTestCases })
  }

  const handleTestCaseChange = (index: number, field: "input" | "expectedOutput", value: string) => {
    const newTestCases = [...formData.testCases]
    newTestCases[index][field] = value
    setFormData({ ...formData, testCases: newTestCases })
  }

  const handleSaveQuestion = async () => {
    setError(null)
    setSuccess(null)

    // Validation
    if (
      !formData.title ||
      !formData.language ||
      !formData.description ||
      !formData.buggyCode ||
      !formData.correctCode
    ) {
      setError("Please fill in all required fields")
      return
    }

    if (formData.testCases.some((tc) => !tc.input || !tc.expectedOutput)) {
      setError("Please fill in all test cases")
      return
    }

    const question: Question = {
      id: editingQuestion || `custom-${Date.now()}`,
      title: formData.title,
      language: formData.language as "javascript" | "python" | "c",
      description: formData.description,
      buggyCode: formData.buggyCode,
      correctCode: formData.correctCode,
      testCases: formData.testCases,
      difficulty: formData.difficulty as "easy" | "medium" | "hard",
      createdAt: new Date().toISOString(),
      createdBy: "admin",
    }

    let success = false
    if (editingQuestion) {
      // For updates, we need to delete and recreate since we don't have update function yet
      await deleteCustomQuestion(editingQuestion)
      success = await saveCustomQuestion(question)
    } else {
      success = await saveCustomQuestion(question)
    }

    if (success) {
      setSuccess(editingQuestion ? "Question updated successfully!" : "Question added successfully!")
      await loadCustomQuestions()
      resetForm()
    } else {
      setError("Failed to save question. Please try again.")
    }
  }

  const handleEditQuestion = (question: Question) => {
    setFormData({
      title: question.title,
      language: question.language,
      description: question.description,
      buggyCode: question.buggyCode,
      correctCode: question.correctCode,
      testCases: question.testCases,
      difficulty: question.difficulty,
    })
    setEditingQuestion(question.id)
    setShowAddForm(true)
  }

  const handleDeleteQuestion = async (questionId: string) => {
    if (confirm("Are you sure you want to delete this question?")) {
      const success = await deleteCustomQuestion(questionId)
      if (success) {
        await loadCustomQuestions()
        setSuccess("Question deleted successfully!")
      } else {
        setError("Failed to delete question. Please try again.")
      }
    }
  }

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

  const getLanguageColor = (lang: string) => {
    switch (lang) {
      case "javascript":
        return "bg-yellow-100 text-yellow-800"
      case "python":
        return "bg-blue-100 text-blue-800"
      case "c":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Admin Access</CardTitle>
            <CardDescription className="text-center">Enter admin code to manage questions</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <Label htmlFor="adminCode">Admin Code</Label>
                <Input
                  id="adminCode"
                  type="password"
                  value={adminCode}
                  onChange={(e) => setAdminCode(e.target.value)}
                  required
                />
              </div>
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <Button type="submit" className="w-full">
                Access Admin Panel
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Question Management</h1>
            </div>
            <div className="flex items-center gap-4">
              <Button onClick={() => setShowAddForm(true)} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Question
              </Button>
              <Button variant="outline" onClick={() => (window.location.href = "/admin")}>
                Back to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-6 bg-green-50 border-green-200">
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        {/* Add/Edit Question Form */}
        {showAddForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {editingQuestion ? "Edit Question" : "Add New Question"}
                <Button variant="ghost" size="sm" onClick={resetForm}>
                  <X className="h-4 w-4" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Question Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Array Sum Bug"
                  />
                </div>
                <div>
                  <Label htmlFor="language">Programming Language</Label>
                  <Select
                    value={formData.language}
                    onValueChange={(value) => setFormData({ ...formData, language: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="javascript">JavaScript</SelectItem>
                      <SelectItem value="python">Python</SelectItem>
                      <SelectItem value="c">C</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe what the student needs to fix..."
                  rows={2}
                />
              </div>

              <div>
                <Label htmlFor="difficulty">Difficulty</Label>
                <Select
                  value={formData.difficulty}
                  onValueChange={(value) => setFormData({ ...formData, difficulty: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="buggyCode">Buggy Code</Label>
                <Textarea
                  id="buggyCode"
                  value={formData.buggyCode}
                  onChange={(e) => setFormData({ ...formData, buggyCode: e.target.value })}
                  placeholder="Enter the code with bugs..."
                  rows={8}
                  className="font-mono text-sm"
                />
              </div>

              <div>
                <Label htmlFor="correctCode">Correct Code</Label>
                <Textarea
                  id="correctCode"
                  value={formData.correctCode}
                  onChange={(e) => setFormData({ ...formData, correctCode: e.target.value })}
                  placeholder="Enter the corrected code..."
                  rows={8}
                  className="font-mono text-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Test Cases</Label>
                  <Button type="button" variant="outline" size="sm" onClick={handleAddTestCase}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Test Case
                  </Button>
                </div>
                <div className="space-y-3">
                  {formData.testCases.map((testCase, index) => (
                    <div key={index} className="flex gap-2 items-end">
                      <div className="flex-1">
                        <Label className="text-xs">Input</Label>
                        <Input
                          value={testCase.input}
                          onChange={(e) => handleTestCaseChange(index, "input", e.target.value)}
                          placeholder="Test input"
                        />
                      </div>
                      <div className="flex-1">
                        <Label className="text-xs">Expected Output</Label>
                        <Input
                          value={testCase.expectedOutput}
                          onChange={(e) => handleTestCaseChange(index, "expectedOutput", e.target.value)}
                          placeholder="Expected output"
                        />
                      </div>
                      {formData.testCases.length > 1 && (
                        <Button type="button" variant="outline" size="sm" onClick={() => handleRemoveTestCase(index)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSaveQuestion} className="flex items-center gap-2">
                  <Save className="h-4 w-4" />
                  {editingQuestion ? "Update Question" : "Save Question"}
                </Button>
                <Button variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Questions List */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList>
            <TabsTrigger value="all">All Questions</TabsTrigger>
            <TabsTrigger value="javascript">JavaScript</TabsTrigger>
            <TabsTrigger value="python">Python</TabsTrigger>
            <TabsTrigger value="c">C</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <div className="grid gap-4">
              {/* Default Questions */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Default Questions</h3>
                <div className="grid gap-4">
                  {Object.entries(DEFAULT_QUESTIONS).map(([language, questions]) =>
                    questions.map((question) => (
                      <Card key={question.id}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                              {question.title}
                              <Badge className={getLanguageColor(question.language)}>
                                {getLanguageDisplay(question.language)}
                              </Badge>
                              <Badge variant="outline">{question.difficulty}</Badge>
                            </CardTitle>
                            <Badge variant="secondary">System</Badge>
                          </div>
                          <CardDescription>{question.description}</CardDescription>
                        </CardHeader>
                      </Card>
                    )),
                  )}
                </div>
              </div>

              {/* Custom Questions */}
              {customQuestions.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Custom Questions</h3>
                  <div className="grid gap-4">
                    {customQuestions.map((question) => (
                      <Card key={question.id}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                              {question.title}
                              <Badge className={getLanguageColor(question.language)}>
                                {getLanguageDisplay(question.language)}
                              </Badge>
                              <Badge variant="outline">{question.difficulty}</Badge>
                            </CardTitle>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm" onClick={() => handleEditQuestion(question)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => handleDeleteQuestion(question.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <CardDescription>{question.description}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="text-sm text-gray-600">
                            Test Cases: {question.testCases.length} | Created:{" "}
                            {new Date(question.createdAt).toLocaleDateString()}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          {["javascript", "python", "c"].map((lang) => (
            <TabsContent key={lang} value={lang} className="space-y-4">
              <div className="grid gap-4">
                {/* Default questions for this language */}
                {DEFAULT_QUESTIONS[lang]?.map((question) => (
                  <Card key={question.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          {question.title}
                          <Badge variant="outline">{question.difficulty}</Badge>
                        </CardTitle>
                        <Badge variant="secondary">System</Badge>
                      </div>
                      <CardDescription>{question.description}</CardDescription>
                    </CardHeader>
                  </Card>
                ))}

                {/* Custom questions for this language */}
                {customQuestions
                  .filter((q) => q.language === lang)
                  .map((question) => (
                    <Card key={question.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="flex items-center gap-2">
                            {question.title}
                            <Badge variant="outline">{question.difficulty}</Badge>
                          </CardTitle>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleEditQuestion(question)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleDeleteQuestion(question.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <CardDescription>{question.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="text-sm text-gray-600">
                          Test Cases: {question.testCases.length} | Created:{" "}
                          {new Date(question.createdAt).toLocaleDateString()}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </div>
  )
}
