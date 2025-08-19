"use client"

import { useEffect, useState } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"

export function ApiStatus() {
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading")
  const [message, setMessage] = useState("")
  
  useEffect(() => {
    const checkApiStatus = async () => {
      try {
        const response = await fetch("/api/health")
        const data = await response.json()
        
        if (response.ok) {
          setStatus("ok")
        } else {
          setStatus("error")
          setMessage(data.message || "API health check failed")
        }
      } catch (error) {
        setStatus("error")
        setMessage("Could not connect to API")
      }
    }
    
    checkApiStatus()
  }, [])
  
  if (status === "loading") {
    return null
  }
  
  if (status === "error") {
    return (
      <Alert variant="destructive" className="mb-6">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>API Configuration Error</AlertTitle>
        <AlertDescription>
          {message || "There was an error with the API configuration. Please check your API key."}
        </AlertDescription>
      </Alert>
    )
  }
  
  return null
}