"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Trophy, Users, Clock, Target, Download, RefreshCw, Wifi, WifiOff, Activity, Settings } from "lucide-react"

interface ParticipantResult {
  id: string
  name: string
  email: string
  language: string
  score: number
  totalQuestions: number
  completionTime: number
  timestamp: number
  questionsDetails: Array<{
    questionId: string
    solved: boolean
    attempts: number
    timeSpent: number
  }>
}

export default function AdminDashboard() {
  const [accessCode, setAccessCode] = useState("")
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [results, setResults] = useState<ParticipantResult[]>([])
  const [connectionStatus, setConnectionStatus] = useState<"connected" | "disconnected" | "connecting">("connecting")
  const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null)
  const [activeParticipants, setActiveParticipants] = useState(0)
  const [stats, setStats] = useState({
    totalParticipants: 0,
    averageScore: 0,
    averageTime: 0,
    completionRate: 0,
    languageBreakdown: { javascript: 0, python: 0, c: 0 },
  })

  useEffect(() => {
    if (!isAuthenticated) return

    // Initial load
    fetchResults()

    // Set up polling for real-time updates every 2 seconds
    const interval = setInterval(fetchResults, 2000)

    return () => clearInterval(interval)
  }, [isAuthenticated])

  const handleLogin = () => {
    if (accessCode === "ADMIN2024") {
      setIsAuthenticated(true)
    } else {
      alert("Invalid access code")
    }
  }

  const fetchResults = async () => {
    try {
      setConnectionStatus("connecting")
      const response = await fetch("/api/admin/results")
      if (response.ok) {
        const data = await response.json()
        setResults(data.results)
        setStats(data.stats)
        setConnectionStatus("connected")
        setLastUpdateTime(new Date())

        const fiveMinutesAgo = Date.now() - 5 * 60 * 1000
        const recentParticipants = data.results.filter((r: ParticipantResult) => r.timestamp > fiveMinutesAgo)
        setActiveParticipants(recentParticipants.length)
      } else {
        setConnectionStatus("disconnected")
      }
    } catch (error) {
      console.error("Failed to fetch results:", error)
      setConnectionStatus("disconnected")
    }
  }

  const exportResults = () => {
    const csvContent = [
      ["Name", "Email", "Language", "Score", "Total Questions", "Completion Time (min)", "Timestamp"],
      ...results.map((r) => [
        r.name,
        r.email,
        r.language,
        r.score,
        r.totalQuestions,
        Math.round(r.completionTime / 60),
        new Date(r.timestamp).toLocaleString(),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `competition-results-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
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
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">Admin Access</CardTitle>
            <CardDescription>Enter admin access code to view live results</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              type="password"
              placeholder="Enter admin access code"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleLogin()}
            />
            <Button onClick={handleLogin} className="w-full">
              Access Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Competition Dashboard</h1>
            <p className="text-gray-600">Real-time monitoring of all participants</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => (window.location.href = "/admin/questions")} variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Manage Questions
            </Button>
            <Button onClick={fetchResults} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={exportResults} size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Connection Status Indicator */}
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  {connectionStatus === "connected" ? (
                    <Wifi className="w-5 h-5 text-green-600" />
                  ) : connectionStatus === "connecting" ? (
                    <Activity className="w-5 h-5 text-yellow-600 animate-pulse" />
                  ) : (
                    <WifiOff className="w-5 h-5 text-red-600" />
                  )}
                  <span className="font-medium">
                    {connectionStatus === "connected"
                      ? "Connected"
                      : connectionStatus === "connecting"
                        ? "Connecting..."
                        : "Disconnected"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-gray-600">{activeParticipants} active participants</span>
                </div>
              </div>

              <div className="text-sm text-gray-500">
                {lastUpdateTime ? <>Last update: {lastUpdateTime.toLocaleTimeString()}</> : "No updates yet"}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Participants</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalParticipants}</p>
                </div>
                <Users className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Average Score</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.averageScore.toFixed(1)}</p>
                </div>
                <Target className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Time</p>
                  <p className="text-2xl font-bold text-gray-900">{Math.round(stats.averageTime / 60)}m</p>
                </div>
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completion Rate</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.completionRate.toFixed(1)}%</p>
                </div>
                <Trophy className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Language Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Language Distribution</CardTitle>
            <CardDescription>Participants by programming language</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <Badge className="bg-yellow-100 text-yellow-800">JavaScript</Badge>
                <span className="text-sm text-gray-600">{stats.languageBreakdown.javascript} participants</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-blue-100 text-blue-800">Python</Badge>
                <span className="text-sm text-gray-600">{stats.languageBreakdown.python} participants</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-gray-100 text-gray-800">C</Badge>
                <span className="text-sm text-gray-600">{stats.languageBreakdown.c} participants</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Table */}
        <Card>
          <CardHeader>
            <CardTitle>Live Results</CardTitle>
            <CardDescription>Real-time participant results (updates every 2 seconds)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rank</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Language</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Questions</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results
                    .sort((a, b) => b.score - a.score || a.completionTime - b.completionTime)
                    .map((result, index) => (
                      <TableRow key={result.id}>
                        <TableCell className="font-medium">
                          {index + 1}
                          {index === 0 && <Trophy className="w-4 h-4 text-yellow-500 inline ml-1" />}
                        </TableCell>
                        <TableCell className="font-medium">{result.name}</TableCell>
                        <TableCell className="text-sm text-gray-600">{result.email}</TableCell>
                        <TableCell>
                          <Badge className={getLanguageColor(result.language)}>
                            {getLanguageDisplay(result.language)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              result.score === result.totalQuestions
                                ? "default"
                                : result.score >= Math.floor(result.totalQuestions / 2)
                                  ? "secondary"
                                  : "destructive"
                            }
                          >
                            {result.score}/{result.totalQuestions}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {result.questionsDetails.map((q, i) => (
                              <div
                                key={i}
                                className={`w-3 h-3 rounded-full ${q.solved ? "bg-green-500" : "bg-red-500"}`}
                                title={`Q${i + 1}: ${q.solved ? "Solved" : "Failed"} (${q.attempts} attempts)`}
                              />
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>{formatTime(result.completionTime)}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {result.score === result.totalQuestions ? "Complete" : "Partial"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {new Date(result.timestamp).toLocaleTimeString()}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
              {results.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No results yet. Waiting for participants to complete the competition...
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
