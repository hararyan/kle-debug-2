"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle, Clock, Code, Play } from "lucide-react"
import Link from "next/link"

interface Question {
  id: string
  question_number: number
  title: string
  description: string
  buggy_code: any
  test_cases: any
}

interface Submission {
  id: string
  question_id: string
  status: string
  score: number
  submitted_at: string
}

interface QuestionGridProps {
  questions: Question[]
  submissions: Submission[]
}

export function QuestionGrid({ questions, submissions }: QuestionGridProps) {
  const getQuestionStatus = (questionId: string) => {
    const submission = submissions.find((s) => s.question_id === questionId)
    if (!submission) return "not-started"
    return submission.status
  }

  const getQuestionScore = (questionId: string) => {
    const submission = submissions.find((s) => s.question_id === questionId)
    return submission?.score || 0
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "correct":
        return "bg-green-100 text-green-800"
      case "incorrect":
        return "bg-red-100 text-red-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "correct":
        return <CheckCircle className="h-4 w-4" />
      case "incorrect":
        return <Clock className="h-4 w-4" />
      case "pending":
        return <Clock className="h-4 w-4" />
      default:
        return <Play className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-gray-900">Debugging Questions</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {questions.map((question) => {
          const status = getQuestionStatus(question.id)
          const score = getQuestionScore(question.id)
          const languages = Object.keys(question.buggy_code || {})

          return (
            <Card key={question.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Code className="h-5 w-5 text-blue-600" />
                      Question {question.question_number}
                    </CardTitle>
                    <CardDescription className="mt-1">{question.title}</CardDescription>
                  </div>
                  <Badge className={getStatusColor(status)}>
                    <div className="flex items-center gap-1">
                      {getStatusIcon(status)}
                      {status === "not-started" ? "Start" : status}
                    </div>
                  </Badge>
                </div>
              </CardHeader>

              <CardContent>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{question.description}</p>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex flex-wrap gap-1">
                    {languages.map((lang) => (
                      <Badge key={lang} variant="outline" className="text-xs">
                        {lang}
                      </Badge>
                    ))}
                  </div>
                  {status === "correct" && <div className="text-sm font-medium text-green-600">Score: {score}/100</div>}
                </div>

                <Link href={`/question/${question.question_number}`}>
                  <Button className="w-full">{status === "not-started" ? "Start Debugging" : "Continue"}</Button>
                </Link>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
