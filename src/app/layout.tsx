import type React from "react"
import "@/app/globals.css"
import { Inter, Poppins } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { Navbar } from "@/components/navbar"
import type { Metadata } from "next"

const inter = Inter({ subsets: ["latin"] })
const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Parikshan.io - AI-Powered Interview Preparation",
  description:
    "Your One-Stop AI Companion for Interview Preparation. Resume parsing, aptitude tests, virtual interviews, and personalized feedback.",
  generator: "v0.dev",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.className} ${poppins.className} dark`}>
      <body className={`min-h-screen font-sans antialiased bg-background`}>
        <ThemeProvider>
          <div className="relative flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1 pt-16">{children}</main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}

