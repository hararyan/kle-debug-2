"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Trophy, Target, Clock, CheckCircle } from "lucide-react"

interface Submission {
  id: string
  status: string
  score: number
  submitted_at: string
}

interface UserStatsProps {
  submissions: Submission[]
  totalQuestions: number
}

export function UserStats({ submissions, totalQuestions }: UserStatsProps) {
  const correctSubmissions = submissions.filter((s) => s.status === "correct").length
  const totalScore = submissions.reduce((sum, s) => sum + (s.score || 0), 0)
  const averageScore = submissions.length > 0 ? Math.round(totalScore / submissions.length) : 0
  const completionRate = totalQuestions > 0 ? Math.round((correctSubmissions / totalQuestions) * 100) : 0

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Score</CardTitle>
          <Trophy className="h-4 w-4 text-yellow-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalScore}</div>
          <p className="text-xs text-muted-foreground">Average: {averageScore}/100</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completed</CardTitle>
          <CheckCircle className="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {correctSubmissions}/{totalQuestions}
          </div>
          <p className="text-xs text-muted-foreground">{completionRate}% completion rate</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Attempts</CardTitle>
          <Target className="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{submissions.length}</div>
          <p className="text-xs text-muted-foreground">Total submissions</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Time Active</CardTitle>
          <Clock className="h-4 w-4 text-purple-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">Live</div>
          <p className="text-xs text-muted-foreground">Competition ongoing</p>
        </CardContent>
      </Card>
    </div>
  )
}
