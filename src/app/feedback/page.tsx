"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Download, ArrowRight } from "lucide-react"
import { Footer } from "@/components/footer"
import { useUserStore } from "@/lib/store"

export default function FeedbackPage() {
  const { userData, setInterviewFeedback, setCurrentStep } = useUserStore()

  const [activeTab, setActiveTab] = useState("overall")
  const [isLoading, setIsLoading] = useState(true)
  const [feedback, setFeedback] = useState<{
    overall: { score: number; summary: string }
    technical: { score: number; summary: string }
    communication: { score: number; summary: string }
  } | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Load data from store and set current step
  useEffect(() => {
    // Set current step in the journey
    setCurrentStep(3)

    const fetchFeedback = async () => {
      // If we already have feedback in the store, parse and use it
      if (userData.interviewFeedback) {
        try {
          // Try to parse the stored feedback
          const parsedFeedback = parseFeedbackText(userData.interviewFeedback)
          setFeedback(parsedFeedback)
          setIsLoading(false)
          return
        } catch (err) {
          console.error("Error parsing stored feedback:", err)
          // If parsing fails, we'll fetch new feedback
        }
      }

      // Check if we have enough data to generate feedback
      if (userData.interviewMessages.length === 0 && Object.keys(userData.aptitudeAnswers).length === 0) {
        setError("Not enough data to generate feedback. Please complete the aptitude test and virtual interview first.")
        setIsLoading(false)
        return
      }

      try {
        const response = await fetch("/api/feedback", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            interviewResponses: userData.interviewMessages,
            aptitudeAnswers: userData.aptitudeAnswers,
            domain: userData.domain,
          }),
        })

        if (!response.ok) {
          throw new Error("Failed to generate feedback")
        }

        const data = await response.json()

        // Store the raw feedback in the global state
        setInterviewFeedback(data.result)

        // Parse the feedback into sections
        const parsedFeedback = parseFeedbackText(data.result)
        setFeedback(parsedFeedback)
      } catch (err) {
        console.error("Error fetching feedback:", err)
        setError("Failed to generate feedback. Please try again later.")
      } finally {
        setIsLoading(false)
      }
    }

    fetchFeedback()
  }, [
    setCurrentStep,
    setInterviewFeedback,
    userData.aptitudeAnswers,
    userData.domain,
    userData.interviewFeedback,
    userData.interviewMessages,
  ])

  const parseFeedbackText = (text: string) => {
    // Default scores in case we can't extract them
    let overallScore = 75
    let technicalScore = 70
    let communicationScore = 80

    // Try to extract scores using regex
    const overallScoreMatch = text.match(/Overall Assessment[\s\S]*?Score.*?(\d+)/i)
    const technicalScoreMatch = text.match(/Technical Skills Assessment[\s\S]*?Score.*?(\d+)/i)
    const communicationScoreMatch = text.match(/Communication Skills Assessment[\s\S]*?Score.*?(\d+)/i)

    if (overallScoreMatch && overallScoreMatch[1]) {
      overallScore = Number.parseInt(overallScoreMatch[1])
    }
    if (technicalScoreMatch && technicalScoreMatch[1]) {
      technicalScore = Number.parseInt(technicalScoreMatch[1])
    }
    if (communicationScoreMatch && communicationScoreMatch[1]) {
      communicationScore = Number.parseInt(communicationScoreMatch[1])
    }

    // Extract sections
    const overallSection = extractSection(text, "Overall Assessment", "Technical Skills Assessment")
    const technicalSection = extractSection(text, "Technical Skills Assessment", "Communication Skills Assessment")
    const communicationSection = extractSection(text, "Communication Skills Assessment", "")

    return {
      overall: {
        score: overallScore,
        summary: overallSection || "No overall assessment available.",
      },
      technical: {
        score: technicalScore,
        summary: technicalSection || "No technical skills assessment available.",
      },
      communication: {
        score: communicationScore,
        summary: communicationSection || "No communication skills assessment available.",
      },
    }
  }

  const extractSection = (text: string, startMarker: string, endMarker: string) => {
    const startIndex = text.indexOf(startMarker)
    if (startIndex === -1) return null

    const endIndex = endMarker ? text.indexOf(endMarker, startIndex) : text.length
    if (endIndex === -1) return text.substring(startIndex)

    return text.substring(startIndex, endIndex).trim()
  }

  const downloadFeedback = () => {
    if (!feedback) return

    const element = document.createElement("a")
    const file = new Blob(
      [
        `# Parikshan.io Interview Feedback\n\n` +
          `## Overall Assessment\n\n${feedback.overall.summary}\n\n` +
          `## Technical Skills\n\n${feedback.technical.summary}\n\n` +
          `## Communication Skills\n\n${feedback.communication.summary}`,
      ],
      { type: "text/plain" },
    )
    element.href = URL.createObjectURL(file)
    element.download = "interview_feedback.md"
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  // Function to convert markdown-like text to HTML
  const formatText = (text: string) => {
    if (!text) return ""

    return text
      .replace(/^# (.*$)/gm, '<h1 class="text-2xl font-bold my-4">$1</h1>')
      .replace(/^## (.*$)/gm, '<h2 class="text-xl font-bold my-3">$1</h2>')
      .replace(/^### (.*$)/gm, '<h3 class="text-lg font-bold my-2">$1</h3>')
      .replace(/^\* (.*$)/gm, '<li class="ml-6 list-disc">$1</li>')
      .replace(/^- (.*$)/gm, '<li class="ml-6 list-disc">$1</li>')
      .replace(/^\d+\. (.*$)/gm, '<li class="ml-6 list-decimal">$1</li>')
      .replace(/^(?!<[hl]|<li)(.*$)/gm, '<p class="my-2">$1</p>')
      .replace(/<li class="ml-6 list-disc">(.*?)<\/li>(?!\s*<li class="ml-6 list-disc">)/gs, '<ul class="my-2">$&</ul>')
      .replace(
        /<li class="ml-6 list-decimal">(.*?)<\/li>(?!\s*<li class="ml-6 list-decimal">)/gs,
        '<ol class="my-2">$&</ol>',
      )
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br />")
  }

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 container py-8">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Interview Feedback</h1>
            {feedback && (
              <Button variant="outline" size="sm" onClick={downloadFeedback}>
                <Download className="h-4 w-4 mr-2" />
                Download Feedback
              </Button>
            )}
          </div>

          {isLoading ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mb-4"></div>
                <p>Generating your detailed feedback...</p>
              </CardContent>
            </Card>
          ) : error ? (
            <Card>
              <CardContent className="py-8">
                <div className="text-center">
                  <p className="text-red-500 mb-4">{error}</p>
                  <Button asChild>
                    <Link href="/virtual-interview">Go to Virtual Interview</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : feedback ? (
            <>
              <Card className="mb-6">
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center">
                    <div className="relative w-32 h-32 mb-4">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-3xl font-bold">
                          {feedback[activeTab as keyof typeof feedback].score}%
                        </span>
                      </div>
                      <svg className="w-full h-full" viewBox="0 0 100 100">
                        <circle
                          className="text-gray-200 stroke-current"
                          strokeWidth="10"
                          cx="50"
                          cy="50"
                          r="40"
                          fill="transparent"
                        ></circle>
                        <circle
                          className="text-primary stroke-current"
                          strokeWidth="10"
                          strokeLinecap="round"
                          cx="50"
                          cy="50"
                          r="40"
                          fill="transparent"
                          strokeDasharray={`${2 * Math.PI * 40}`}
                          strokeDashoffset={`${2 * Math.PI * 40 * (1 - feedback[activeTab as keyof typeof feedback].score / 100)}`}
                          transform="rotate(-90 50 50)"
                        ></circle>
                      </svg>
                    </div>
                    <h2 className="text-xl font-bold mb-1">
                      {activeTab === "overall" && "Overall Performance"}
                      {activeTab === "technical" && "Technical Skills"}
                      {activeTab === "communication" && "Communication Skills"}
                    </h2>
                    <p className="text-sm text-gray-500 mb-4">
                      {feedback[activeTab as keyof typeof feedback].score >= 80 && "Excellent"}
                      {feedback[activeTab as keyof typeof feedback].score >= 70 &&
                        feedback[activeTab as keyof typeof feedback].score < 80 &&
                        "Good"}
                      {feedback[activeTab as keyof typeof feedback].score >= 60 &&
                        feedback[activeTab as keyof typeof feedback].score < 70 &&
                        "Satisfactory"}
                      {feedback[activeTab as keyof typeof feedback].score < 60 && "Needs Improvement"}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Tabs defaultValue="overall" onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="overall">Overall</TabsTrigger>
                      <TabsTrigger value="technical">Technical</TabsTrigger>
                      <TabsTrigger value="communication">Communication</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </CardHeader>
                <CardContent>
                  <div
                    className="prose prose-blue max-w-none dark:prose-invert"
                    dangerouslySetInnerHTML={{
                      __html: formatText(feedback[activeTab as keyof typeof feedback].summary),
                    }}
                  />
                </CardContent>
                <CardFooter className="flex justify-end">
                  <Button asChild>
                    <Link href="/course-suggestions">
                      Continue to Course Suggestions
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </>
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  )
}

