"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Code, Trophy, Users, Clock } from "lucide-react"

const ACCESS_CODE = "DEBUG2024"

export default function HomePage() {
  const [accessCode, setAccessCode] = useState("")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [language, setLanguage] = useState("")
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleJoinCompetition = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    console.log("[v0] Form submitted with:", { accessCode, name, email, language })

    if (accessCode.toUpperCase() !== ACCESS_CODE) {
      console.log("[v0] Access code validation failed:", accessCode.toUpperCase(), "vs", ACCESS_CODE)
      setError("Invalid access code")
      return
    }

    if (!name.trim()) {
      console.log("[v0] Name validation failed")
      setError("Please enter your name")
      return
    }

    if (!email.trim()) {
      console.log("[v0] Email validation failed")
      setError("Please enter your email")
      return
    }

    if (!language) {
      console.log("[v0] Language validation failed")
      setError("Please select a programming language")
      return
    }

    console.log("[v0] All validations passed, storing participant data")

    const participantData = {
      name: name.trim(),
      email: email.trim(),
      language: language,
      startTime: Date.now(),
      completedQuestions: [],
      totalScore: 0,
    }

    localStorage.setItem("participant", JSON.stringify(participantData))
    console.log("[v0] Participant data stored:", participantData)
    console.log("[v0] Navigating to /competition")

    router.push("/competition")
  }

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
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4 text-balance">College Debugging Competition</h2>
            <p className="text-xl text-gray-600 mb-8 text-pretty">
              Test your debugging skills with challenging code problems. Choose your language and fix bugs in
              JavaScript, Python, or C code.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="flex items-center justify-center gap-3 p-4 bg-white rounded-lg shadow-sm">
                <Trophy className="h-8 w-8 text-yellow-500" />
                <div>
                  <div className="text-2xl font-bold text-gray-900">3</div>
                  <div className="text-sm text-gray-600">Languages</div>
                </div>
              </div>
              <div className="flex items-center justify-center gap-3 p-4 bg-white rounded-lg shadow-sm">
                <Users className="h-8 w-8 text-blue-500" />
                <div>
                  <div className="text-2xl font-bold text-gray-900">Live</div>
                  <div className="text-sm text-gray-600">Competition</div>
                </div>
              </div>
              <div className="flex items-center justify-center gap-3 p-4 bg-white rounded-lg shadow-sm">
                <Clock className="h-8 w-8 text-green-500" />
                <div>
                  <div className="text-2xl font-bold text-gray-900">Timed</div>
                  <div className="text-sm text-gray-600">Challenge</div>
                </div>
              </div>
            </div>
          </div>

          {/* Access Code Display */}
          <div className="max-w-md mx-auto mb-8">
            <Card className="bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-center text-blue-800">Access Code</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-mono font-bold text-blue-900 bg-white px-4 py-2 rounded border-2 border-blue-300">
                    {ACCESS_CODE}
                  </div>
                  <p className="text-sm text-blue-700 mt-2">Use this code to join the competition</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Registration Form */}
          <div className="max-w-md mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl text-center">Join Competition</CardTitle>
                <CardDescription className="text-center">Enter your details to start debugging</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleJoinCompetition} className="space-y-4">
                  <div>
                    <Label htmlFor="accessCode">Access Code</Label>
                    <Input
                      id="accessCode"
                      type="text"
                      placeholder="DEBUG2024"
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value)}
                      required
                      className="uppercase"
                    />
                  </div>

                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="language">Programming Language</Label>
                    <Select value={language} onValueChange={setLanguage} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose your language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="javascript">JavaScript</SelectItem>
                        <SelectItem value="python">Python</SelectItem>
                        <SelectItem value="c">C</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Button type="submit" className="w-full">
                    Start Competition
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Features */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-6">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Code className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">JavaScript Focus</h3>
              <p className="text-sm text-gray-600">Debug JavaScript code with various bug types</p>
            </div>

            <div className="text-center p-6">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Trophy className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold mb-2">Instant Results</h3>
              <p className="text-sm text-gray-600">Get immediate feedback on your solutions</p>
            </div>

            <div className="text-center p-6">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-2">Live Tracking</h3>
              <p className="text-sm text-gray-600">Track your progress and see results</p>
            </div>

            <div className="text-center p-6">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
              <h3 className="font-semibold mb-2">Timed Challenge</h3>
              <p className="text-sm text-gray-600">Race against time to solve all problems</p>
            </div>

            <div className="text-center p-6">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Code className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">Multi-Language</h3>
              <p className="text-sm text-gray-600">Debug code in JavaScript, Python, or C</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
