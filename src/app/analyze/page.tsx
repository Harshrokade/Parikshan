"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileUploader } from "@/components/file-uploader"
import { AnalysisResult } from "@/components/analysis-result"
import { Loader2 } from "lucide-react"
// Add the ApiStatus component at the top of the main content
import { ApiStatus } from "@/components/api-status"

export default function AnalyzePage() {
  const [jobDescription, setJobDescription] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisType, setAnalysisType] = useState<"detailed" | "percentage">("detailed")
  const [result, setResult] = useState<string | null>(null)

  const handleFileChange = (file: File | null) => {
    setFile(file)
  }

  // Update the handleAnalyze function to improve error handling
  const handleAnalyze = async () => {
    if (!jobDescription || !file) {
      alert("Please provide both a job description and resume file")
      return
    }

    setIsAnalyzing(true)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("jobDescription", jobDescription)
      formData.append("analysisType", analysisType)

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed")
      }

      setResult(data.result)
    } catch (error: any) {
      console.error("Error analyzing resume:", error)
      alert(`Error: ${error.message || "Analysis failed. Please try again."}`)
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="border-b">
        <div className="container flex h-16 items-center px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl font-bold">Parikshan.io</span>
          </Link>
        </div>
      </header>
      <main className="flex-1 container py-8">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-bold mb-6">Resume Analysis</h1>
          <ApiStatus />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <Card>
              <CardHeader>
                <CardTitle>Job Description</CardTitle>
                <CardDescription>Paste the job description you're applying for</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Paste the full job description here..."
                  className="min-h-[200px]"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Your Resume</CardTitle>
                <CardDescription>Upload your resume in PDF format</CardDescription>
              </CardHeader>
              <CardContent>
                <FileUploader onChange={handleFileChange} />
              </CardContent>
            </Card>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Analysis Options</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs
                defaultValue="detailed"
                onValueChange={(value) => setAnalysisType(value as "detailed" | "percentage")}
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="detailed">Detailed Review</TabsTrigger>
                  <TabsTrigger value="percentage">Match Percentage</TabsTrigger>
                </TabsList>
                <TabsContent value="detailed" className="mt-4">
                  <p className="text-sm text-gray-500">
                    Get a comprehensive review of your resume with detailed feedback on strengths and weaknesses.
                  </p>
                </TabsContent>
                <TabsContent value="percentage" className="mt-4">
                  <p className="text-sm text-gray-500">
                    Get a match percentage score along with key matches, missing keywords, and recommendations.
                  </p>
                </TabsContent>
              </Tabs>

              <Button
                className="w-full mt-4"
                onClick={handleAnalyze}
                disabled={!jobDescription || !file || isAnalyzing}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  "Analyze Resume"
                )}
              </Button>
            </CardContent>
          </Card>

          {result && <AnalysisResult result={result} analysisType={analysisType} />}
        </div>
      </main>
      <footer className="border-t py-6">
        <div className="container flex flex-col items-center justify-between gap-4 px-4 md:flex-row md:px-6">
          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            © {new Date().getFullYear()} Parikshan.io. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

