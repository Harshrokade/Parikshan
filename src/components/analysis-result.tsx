"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

interface AnalysisResultProps {
  result: string
  analysisType: "detailed" | "percentage"
}

export function AnalysisResult({ result, analysisType }: AnalysisResultProps) {
  const downloadAnalysis = () => {
    const element = document.createElement("a")
    const file = new Blob([result], { type: "text/plain" })
    element.href = URL.createObjectURL(file)
    element.download = `resume_analysis_${analysisType}.txt`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  // Function to convert markdown-like text to HTML
  const formatResult = (text: string) => {
    // Replace headings
    const formattedText = text
      .replace(/^# (.*$)/gm, '<h1 class="text-2xl font-bold my-4">$1</h1>')
      .replace(/^## (.*$)/gm, '<h2 class="text-xl font-bold my-3">$1</h2>')
      .replace(/^### (.*$)/gm, '<h3 class="text-lg font-bold my-2">$1</h3>')

      // Replace bullet points
      .replace(/^\* (.*$)/gm, '<li class="ml-6 list-disc">$1</li>')
      .replace(/^- (.*$)/gm, '<li class="ml-6 list-disc">$1</li>')

      // Replace numbered lists
      .replace(/^\d+\. (.*$)/gm, '<li class="ml-6 list-decimal">$1</li>')

      // Replace paragraphs
      .replace(/^(?!<[hl]|<li)(.*$)/gm, '<p class="my-2">$1</p>')

      // Wrap lists
      .replace(/<li class="ml-6 list-disc">(.*?)<\/li>(?!\s*<li class="ml-6 list-disc">)/gs, '<ul class="my-2">$&</ul>')
      .replace(
        /<li class="ml-6 list-decimal">(.*?)<\/li>(?!\s*<li class="ml-6 list-decimal">)/gs,
        '<ol class="my-2">$&</ol>',
      )

      // Replace bold and italic
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")

      // Replace line breaks
      .replace(/\n/g, "<br />")

    return formattedText
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Analysis Results</CardTitle>
        <Button variant="outline" size="sm" onClick={downloadAnalysis}>
          <Download className="h-4 w-4 mr-2" />
          Download
        </Button>
      </CardHeader>
      <CardContent>
        <div
          className="prose prose-blue max-w-none dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: formatResult(result) }}
        />
      </CardContent>
    </Card>
  )
}

