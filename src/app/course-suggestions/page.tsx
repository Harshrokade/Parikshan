"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ExternalLink, Star, Clock, Home, BookOpen, Briefcase, Users, TrendingUp } from "lucide-react"
import { Footer } from "@/components/footer"
import { useUserStore } from "@/lib/store"

type Course = {
  id: number
  title: string
  provider: string
  providerLogo: string
  description: string
  level: string
  duration: string
  rating: number
  url: string
  tags: string[]
  topics: string[]
  prerequisites?: string[]
}

type CourseCategories = {
  technical: Course[]
  soft: Course[]
  career: Course[]
  industry: Course[]
}

export default function CourseSuggestionsPage() {
  const { userData, setCurrentStep } = useUserStore()

  const [activeTab, setActiveTab] = useState("technical")
  const [isLoading, setIsLoading] = useState(true)
  const [courses, setCourses] = useState<CourseCategories | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Set current step in the journey and fetch course suggestions
  useEffect(() => {
    setCurrentStep(4)

    const fetchCourses = async () => {
      try {
        const response = await fetch("/api/courses", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            resumeAnalysis: userData.resumeAnalysis,
            aptitudeFeedback: userData.aptitudeFeedback,
            interviewFeedback: userData.interviewFeedback,
            domain: userData.domain || "frontend",
          }),
        })

        if (!response.ok) {
          throw new Error("Failed to fetch course suggestions")
        }

        const data = await response.json()
        const parsedCourses = parseCoursesFromText(data.result)
        setCourses(parsedCourses)
      } catch (err) {
        console.error("Error fetching course suggestions:", err)
        setError("Failed to fetch course suggestions. Please try again later.")
      } finally {
        setIsLoading(false)
      }
    }

    fetchCourses()
  }, [setCurrentStep, userData.aptitudeFeedback, userData.domain, userData.interviewFeedback, userData.resumeAnalysis])

  // Function to parse courses from the AI-generated text
  const parseCoursesFromText = (text: string): CourseCategories => {
    const defaultCourses: CourseCategories = {
      technical: [],
      soft: [],
      career: [],
      industry: [],
    }

    try {
      // Extract sections
      const technicalSection = extractSection(text, "Technical Skills", "Soft Skills")
      const softSection = extractSection(text, "Soft Skills", "Career Development")
      const careerSection = extractSection(text, "Career Development", "Industry-Specific Skills")
      const industrySection = extractSection(text, "Industry-Specific Skills", "")

      // Parse courses from each section
      if (technicalSection) {
        defaultCourses.technical = extractCoursesFromSection(technicalSection, "technical")
      }
      if (softSection) {
        defaultCourses.soft = extractCoursesFromSection(softSection, "soft")
      }
      if (careerSection) {
        defaultCourses.career = extractCoursesFromSection(careerSection, "career")
      }
      if (industrySection) {
        defaultCourses.industry = extractCoursesFromSection(industrySection, "industry")
      }
    } catch (error) {
      console.error("Error parsing courses:", error)
    }

    return defaultCourses
  }

  const extractSection = (text: string, startMarker: string, endMarker: string): string | null => {
    const startIndex = text.indexOf(startMarker)
    if (startIndex === -1) return null

    const endIndex = endMarker ? text.indexOf(endMarker, startIndex) : text.length
    return text.slice(startIndex + startMarker.length, endIndex).trim()
  }

  const extractCoursesFromSection = (section: string, category: string): Course[] => {
    const courses: Course[] = []
    const courseBlocks = section.split(/(?=Course Title:)/)

    courseBlocks.forEach((block, index) => {
      if (!block.trim()) return

      // Remove any asterisks from the text before matching
      const cleanBlock = block.replace(/\*/g, '')

      const titleMatch = cleanBlock.match(/Course Title:?\s*(.+?)(?=\n|$)/i)
      const providerMatch = cleanBlock.match(/Provider:?\s*(.+?)(?=\n|$)/i)
      const descriptionMatch = cleanBlock.match(/Description:?\s*(.+?)(?=\n|$)/i)
      const levelMatch = cleanBlock.match(/Level:?\s*(.+?)(?=\n|$)/i)
      const durationMatch = cleanBlock.match(/Duration:?\s*(.+?)(?=\n|$)/i)
      const topicsMatch = cleanBlock.match(/Topics:?\s*(.+?)(?=\n|$)/i)
      const urlMatch = cleanBlock.match(/URL:?\s*(.+?)(?=\n|$)/i)
      const ratingMatch = cleanBlock.match(/Rating:?\s*(\d+\.?\d*)/i)

      if (titleMatch && providerMatch && descriptionMatch) {
        courses.push({
          id: index + 1,
          title: titleMatch[1].trim().replace(/\*/g, ''),
          provider: providerMatch[1].trim().replace(/\*/g, ''),
          providerLogo: getProviderUrl(providerMatch[1].trim().replace(/\*/g, '')),
          description: descriptionMatch[1].trim().replace(/\*/g, ''),
          level: (levelMatch ? levelMatch[1].trim() : getRandomLevel()).replace(/\*/g, ''),
          duration: (durationMatch ? durationMatch[1].trim() : getRandomDuration()).replace(/\*/g, ''),
          rating: ratingMatch ? parseFloat(ratingMatch[1]) : 4.5,
          url: (urlMatch ? urlMatch[1].trim() : "#").replace(/\*/g, ''),
          tags: [category, (levelMatch ? levelMatch[1].trim() : getRandomLevel()).replace(/\*/g, '')],
          topics: topicsMatch 
            ? topicsMatch[1].split(",").map(t => t.trim().replace(/\*/g, ''))
            : [],
        })
      }
    })

    return courses
  }

  const getRandomProvider = () => {
    const providers = ["Coursera", "edX", "Udemy", "LinkedIn Learning"]
    return providers[Math.floor(Math.random() * providers.length)]
  }

  const getRandomLevel = () => {
    const levels = ["Beginner", "Intermediate", "Advanced"]
    return levels[Math.floor(Math.random() * levels.length)]
  }

  const getRandomDuration = () => {
    const durations = ["4 weeks", "6 weeks", "8 weeks", "12 weeks"]
    return durations[Math.floor(Math.random() * durations.length)]
  }

  const getProviderUrl = (provider: string) => {
    const providerUrls: { [key: string]: string } = {
      "Coursera": "/providers/coursera.png",
      "edX": "/providers/edx.png",
      "Udemy": "/providers/udemy.png",
      "LinkedIn Learning": "/providers/linkedin.png",
    }
    return providerUrls[provider] || "/providers/default.png"
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading course suggestions...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-destructive">{error}</p>
          <Button onClick={() => window.location.reload()} className="mt-4">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Recommended Courses</h1>
        <p className="text-muted-foreground">
          Based on your profile and assessment results, here are personalized course recommendations to help you improve your skills.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="technical" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Technical
          </TabsTrigger>
          <TabsTrigger value="soft" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Soft Skills
          </TabsTrigger>
          <TabsTrigger value="career" className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            Career
          </TabsTrigger>
          <TabsTrigger value="industry" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Industry
          </TabsTrigger>
        </TabsList>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses && courses[activeTab as keyof CourseCategories].map((course) => (
            <Card key={course.id} className="hover-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center gap-2">
                  <Image
                    src={course.providerLogo}
                    alt={course.provider}
                    width={24}
                    height={24}
                    className="rounded-sm"
                  />
                  <span className="text-sm font-medium">{course.provider}</span>
                </div>
                <Badge variant="outline">{course.level}</Badge>
              </CardHeader>
              <CardContent>
                <h3 className="font-semibold mb-2">{course.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">{course.description}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {course.duration}
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4" />
                    {course.rating.toFixed(1)}
                  </div>
                </div>
                {course.topics.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium mb-2">Key Topics:</h4>
                    <div className="flex flex-wrap gap-2">
                      {course.topics.slice(0, 3).map((topic, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                <Link href={course.url} target="_blank" rel="noopener noreferrer">
                  <Button className="w-full" variant="outline">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Course
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </Tabs>
    </div>
  )
}