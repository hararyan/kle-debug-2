"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Code, Trophy, Clock, CheckCircle, User } from "lucide-react"

export default function ResultsPage() {
  const [participant, setParticipant] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const participantData = localStorage.getItem("participant")
    if (!participantData) {
      router.push("/")
      return
    }

    const parsed = JSON.parse(participantData)
    setParticipant(parsed)
  }, [router])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const getPerformanceMessage = () => {
    if (!participant) return ""

    const score = participant.totalScore
    const maxScore = 100
    const percentage = (score / maxScore) * 100

    if (percentage === 100) return "Perfect Score! 🏆"
    if (percentage >= 75) return "Excellent Work! 🌟"
    if (percentage >= 50) return "Good Job! 👍"
    if (percentage >= 25) return "Keep Practicing! 💪"
    return "Don't Give Up! 🚀"
  }

  if (!participant) return <div>Loading...</div>

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2">
            <Code className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">DebugMaster</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Results Header */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Competition Complete!</h2>
            <p className="text-xl text-gray-600 mb-8">{getPerformanceMessage()}</p>
          </div>

          {/* Personal Results */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-6 w-6" />
                Your Results
              </CardTitle>
              <CardDescription>Here's how you performed in the competition</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Trophy className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-blue-900">{participant.totalScore}</div>
                  <div className="text-sm text-blue-700">Total Score</div>
                </div>

                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-green-900">{participant.completedQuestions.length}</div>
                  <div className="text-sm text-green-700">Questions Solved</div>
                </div>

                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <Clock className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-purple-900">
                    {participant.completionTime ? formatTime(participant.completionTime) : "N/A"}
                  </div>
                  <div className="text-sm text-purple-700">Time Taken</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-6 w-6" />
                Competition Status
              </CardTitle>
              <CardDescription>Your submission has been recorded</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <div className="text-lg text-gray-700 mb-4">
                  Thank you for participating in the debugging competition!
                </div>
                <div className="text-gray-600">
                  Your results have been saved. The final rankings will be announced by the organizers.
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="text-center mt-8 space-y-4">
            <Button onClick={() => router.push("/")} size="lg">
              Start New Competition
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
