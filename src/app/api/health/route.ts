import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Check if the API key is set
    const apiKey = process.env.GOOGLE_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        {
          status: "error",
          message: "GOOGLE_API_KEY environment variable is not set",
        },
        { status: 500 },
      )
    }

    return NextResponse.json(
      {
        status: "ok",
        message: "API is healthy and API key is configured",
      },
      { status: 200 },
    )
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Health check failed" }, { status: 500 })
  }
}

