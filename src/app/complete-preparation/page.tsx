"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Bot, FileText, Brain, Video, MessageSquare, BookOpen } from "lucide-react"
import { Footer } from "@/components/footer"
import { useUserStore } from "@/lib/store"

export default function CompletePreparationPage() {
  const { userData, setCurrentStep } = useUserStore()
  const [currentStepLocal, setCurrentStepLocal] = useState(0)

  // Sync with global state - only run once on mount
  useEffect(() => {
    setCurrentStepLocal(userData.currentStep)
  }, []) // Empty dependency array to run only once on mount

  // Update global state when local state changes
  useEffect(() => {
    setCurrentStep(currentStepLocal)
  }, [currentStepLocal, setCurrentStep]) // Only depend on local state changes

  const steps = [
    {
      id: "resume",
      title: "Resume Analysis",
      description: "Upload your resume for AI analysis",
      icon: <FileText className="h-6 w-6" />,
      link: "/resume-parsing",
    },
    {
      id: "aptitude",
      title: "Aptitude Test",
      description: "Test your technical knowledge",
      icon: <Brain className="h-6 w-6" />,
      link: "/aptitude-test",
    },
    {
      id: "interview",
      title: "Virtual Interview",
      description: "Practice with our AI interviewer",
      icon: <Video className="h-6 w-6" />,
      link: "/virtual-interview",
    },
    {
      id: "feedback",
      title: "Performance Feedback",
      description: "Get detailed feedback on your performance",
      icon: <MessageSquare className="h-6 w-6" />,
      link: "/feedback",
    },
    {
      id: "courses",
      title: "Course Suggestions",
      description: "Discover courses to enhance your skills",
      icon: <BookOpen className="h-6 w-6" />,
      link: "/course-suggestions",
    },
  ]

  const progress = ((currentStepLocal + 1) / steps.length) * 100

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 container py-8">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-3xl font-bold mb-6">Complete Preparation</h1>

          {/* Dark themed card matching the provided image */}
          <Card className="mb-6 bg-black text-white">
            <div className="md:flex">
              <div className="md:w-1/3 p-8 flex items-center justify-center">
                <div className="text-center">
                  <Bot className="h-24 w-24 mx-auto text-white" />
                  <h3 className="mt-4 text-2xl font-bold text-white">Parikshan.io</h3>
                  <p className="mt-2 text-gray-300">Your AI Interview Companion</p>
                </div>
              </div>
              <div className="md:w-2/3 p-8">
                <h2 className="text-3xl font-bold">Complete Interview Preparation</h2>
                <p className="mt-4 text-gray-300">
                  Experience the full power of Parikshan.io with our comprehensive preparation package. From resume
                  analysis to mock interviews and personalized feedback, we've got you covered.
                </p>
                <ul className="mt-6 space-y-2">
                  {[
                    "Resume Analysis & Optimization",
                    "Aptitude & Technical Assessment",
                    "Virtual Interview Simulation",
                    "Detailed Performance Feedback",
                    "Personalized Course Recommendations",
                  ].map((item, index) => (
                    <li key={index} className="flex items-center">
                      <div className="mr-2 h-4 w-4 rounded-full bg-green-500"></div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>

          {/* Progress tracker card matching the provided image */}
          <Card className="mb-6 bg-black text-white">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div className="text-sm font-medium">
                  Step {currentStepLocal + 1} of {steps.length}
                </div>
                <div className="text-sm font-medium">Progress: {Math.round(progress)}%</div>
              </div>
              <Progress value={progress} className="h-2 mt-2" />
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {steps.map((step, index) => (
                  <div
                    key={step.id}
                    className={`
                      flex flex-col items-center p-4 rounded-lg text-center
                      ${index === currentStepLocal ? "bg-gray-700" : "bg-gray-800"}
                    `}
                  >
                    <div
                      className={`
                      w-12 h-12 rounded-full flex items-center justify-center mb-2
                      ${index === currentStepLocal ? "bg-white text-black" : "bg-gray-700 text-gray-300"}
                    `}
                    >
                      {step.icon}
                    </div>
                    <h3 className="font-medium text-sm">{step.title}</h3>
                    <p className="text-xs text-gray-400 mt-1">{step.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => setCurrentStepLocal(Math.max(0, currentStepLocal - 1))}
                disabled={currentStepLocal === 0}
                className="bg-gray-700 hover:bg-gray-600 text-white border-gray-600"
              >
                Previous Step
              </Button>
              <Button asChild className="bg-white text-black hover:bg-gray-200">
                <Link href={steps[currentStepLocal].link}>Continue to {steps[currentStepLocal].title}</Link>
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Your Complete Interview Preparation Journey</CardTitle>
              <CardDescription>Follow these steps in sequence for comprehensive interview preparation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-2">
                  <h3 className="text-lg font-medium">1. Resume Analysis</h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Upload your resume and a job description to receive a detailed analysis of how well your resume
                    matches the job requirements. Get actionable feedback to improve your resume before applying.
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-medium">2. Aptitude Test</h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Take our comprehensive aptitude test to assess your technical knowledge and problem-solving skills.
                    The test includes multiple-choice and text-based questions on various technical topics.
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-medium">3. Virtual Interview</h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Practice with our AI interviewer in a simulated interview environment. Answer domain-specific
                    questions and get comfortable with the interview process.
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-medium">4. Performance Feedback</h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Receive detailed feedback on your interview performance, including strengths, areas for improvement,
                    and specific recommendations to enhance your interview skills.
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-medium">5. Course Suggestions</h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Based on your resume analysis and interview performance, get personalized recommendations for free
                    courses that will help you develop the skills employers are looking for.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}

