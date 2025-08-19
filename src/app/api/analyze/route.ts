import { type NextRequest, NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "")

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const jobDescription = formData.get("jobDescription") as string
    const analysisType = formData.get("analysisType") as string

    if (!file || !jobDescription) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Convert file to base64
    const fileBuffer = await file.arrayBuffer()
    const fileBase64 = Buffer.from(fileBuffer).toString("base64")

    // Select the appropriate prompt based on analysis type
    const prompt = analysisType === "detailed" ? getDetailedReviewPrompt() : getMatchPercentagePrompt()

    // Call the Gemini API
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    const result = await model.generateContent([
      prompt,
      { text: jobDescription },
      {
        inlineData: {
          mimeType: "application/pdf",
          data: fileBase64,
        },
      },
    ])

    const response = result.response
    const text = response.text()

    return NextResponse.json({ result: text })
  } catch (error) {
    console.error("Error analyzing resume:", error)
    return NextResponse.json({ error: "Failed to analyze resume" }, { status: 500 })
  }
}

function getDetailedReviewPrompt() {
  return `
You are an experienced Technical Human Resource Manager, your task is to review the provided resume against the job description. 
Please share your professional evaluation on whether the candidate's profile aligns with the role. 
Highlight the strengths and weaknesses of the applicant in relation to the specified job requirements.
Structure your response with clear headings and bullet points for better readability.
`
}

function getMatchPercentagePrompt() {
  return `
You are an skilled ATS (Applicant Tracking System) scanner with a deep understanding of data science and ATS functionality, 
your task is to evaluate the resume against the provided job description. 

Please structure your response in the following format:
1. MATCH PERCENTAGE: Provide a clear percentage of how well the resume matches the job description
2. KEY MATCHES: List the key skills and qualifications that match the job requirements
3. MISSING KEYWORDS: List important keywords from the job description that are missing in the resume
4. RECOMMENDATIONS: Provide specific suggestions to improve the resume for this particular job
5. FINAL THOUGHTS: Give a brief overall assessment

Make your response visually organized with clear sections and bullet points.
`
}

