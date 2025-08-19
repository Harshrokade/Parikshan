import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Bot, FileText, Brain, Video, CheckCircle, ArrowRight, Sparkles } from "lucide-react"
import { Footer } from "@/components/footer"

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        {/* Hero Section with enhanced dark mode styling */}
        <section className="w-full py-16 md:py-28 lg:py-36 bg-gradient-to-b from-white via-primary-50 to-primary-100 dark:bg-gradient-to-b dark:from-[#121212] dark:via-[#121218] dark:to-[#121220] dark:section-dark-enhanced relative overflow-hidden">
          {/* Animated background dots for dark mode */}
          <div className="absolute inset-0 z-0 opacity-10 dark:opacity-20">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: "radial-gradient(circle, rgba(0, 163, 255, 0.5) 1px, transparent 1px)",
                backgroundSize: "30px 30px",
              }}
            ></div>
          </div>

          <div className="container px-4 md:px-6 relative z-10">
            <div className="flex flex-col items-center justify-center space-y-6 text-center">
              <div className="space-y-4 max-w-4xl">
                <h1
                  className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-primary-600 via-primary-500 to-accent-500 dark:text-white dark:bg-none hero-heading"
                  data-text="Your One-Stop AI Companion for Interview Preparation"
                >
                  Your One-Stop AI Companion for Interview Preparation
                </h1>
                <p className="mx-auto max-w-[800px] text-neutral-600 text-lg md:text-xl lg:text-2xl dark:text-[#E0E0E0] dark:drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)] hero-subtitle">
                  Parikshan.io helps you prepare for interviews with AI-powered resume analysis, aptitude tests, virtual
                  interviews, and personalized feedback.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 mt-4">
                <Button
                  asChild
                  size="lg"
                  className="text-base px-8 py-6 font-semibold shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-md bg-primary-500 hover:bg-primary-600 text-white dark:bg-[#00A3FF] dark:hover:bg-[#0090E0] dark:btn-glow-primary"
                >
                  <Link href="#services">
                    <Sparkles className="mr-2 h-5 w-5" />
                    Get Started
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  asChild
                  className="text-base px-8 py-6 font-semibold border border-primary-200 hover:bg-primary-50 dark:border-[rgba(255,255,255,0.07)] dark:hover:bg-[rgba(0,163,255,0.1)] dark:btn-dark-enhanced"
                >
                  <Link href="#how-it-works">Learn More</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* All-in-one Service Card - Enhanced with better dark mode styling */}
        <section className="w-full py-16 md:py-20">
          <div className="container px-4 md:px-6">
            <Card className="w-full overflow-hidden bg-gradient-to-br from-primary-950 to-accent-900 text-white shadow-xl rounded-xl border-0 dark:gradient-border dark:glassmorphism">
              <div className="md:flex">
                <div className="md:w-1/3 bg-gradient-to-br from-primary-900 to-primary-800 p-10 flex items-center justify-center dark:from-[rgba(0,26,44,0.7)] dark:to-[rgba(45,26,84,0.7)]">
                  <div className="text-center">
                    <div className="p-4 rounded-full bg-primary-700/50 inline-block mb-2 dark:bg-[rgba(0,163,255,0.2)] dark:pulse">
                      <Bot className="h-24 w-24 text-primary-200 dark:text-[#00A3FF]" />
                    </div>
                    <h3 className="mt-4 text-2xl font-bold text-white">Parikshan.io</h3>
                    <p className="mt-2 text-primary-200 dark:text-[#B0B0B0]">Your AI Interview Companion</p>
                  </div>
                </div>
                <div className="md:w-2/3 p-10">
                  <h2 className="text-3xl md:text-4xl font-bold">Complete Interview Preparation</h2>
                  <p className="mt-4 text-primary-100 dark:text-[#E0E0E0] text-lg">
                    Experience the full power of Parikshan.io with our comprehensive preparation package. From resume
                    analysis to mock interviews and personalized feedback, we've got you covered.
                  </p>
                  <ul className="mt-6 space-y-3">
                    {[
                      "Resume Analysis & Optimization",
                      "Aptitude & Technical Assessment",
                      "Virtual Interview Simulation",
                      "Detailed Performance Feedback",
                      "Personalized Course Recommendations",
                    ].map((item, index) => (
                      <li key={index} className="flex items-center text-lg">
                        <CheckCircle className="mr-3 h-6 w-6 text-secondary-400 dark:text-[#10B981] flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="mt-8 bg-gradient-to-r from-secondary-500 to-secondary-600 hover:from-secondary-600 hover:to-secondary-700 text-white border-0 text-lg px-8 py-6 font-semibold shadow-lg btn-hover-effect dark:from-[#10B981] dark:to-[#0D9668] dark:btn-glow-secondary"
                    size="lg"
                    asChild
                  >
                    <Link href="/complete-preparation">
                      <span className="flex items-center">
                        Start Complete Preparation
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </span>
                    </Link>
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* Individual Services - Enhanced for dark mode */}
        <section id="services" className="w-full py-16 md:py-24 dark:section-dark-enhanced">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-gradient-primary-accent">
                Our Services
              </h2>
              <p className="mx-auto max-w-[700px] text-neutral-600 text-lg md:text-xl dark:text-[#E0E0E0]">
                Choose the specific service that meets your current needs
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Resume Parsing Card */}
              <Card className="card-primary flex flex-col h-full dark:glassmorphism dark:micro-scale">
                <CardHeader className="pb-4">
                  <div className="w-16 h-16 rounded-2xl bg-primary-100 dark:bg-[rgba(0,163,255,0.1)] flex items-center justify-center mb-4 shadow-sm dark:primary-glow">
                    <FileText className="h-8 w-8 text-primary-600 dark:text-[#00A3FF]" />
                  </div>
                  <CardTitle className="text-2xl">Resume Parsing</CardTitle>
                  <CardDescription className="text-base dark:text-[#B0B0B0]">
                    Get detailed analysis of your resume with AI-powered insights
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow text-base">
                  <p className="text-neutral-600 dark:text-[#B0B0B0]">
                    Upload your resume and receive a comprehensive analysis of your skills, experience, and
                    qualifications. Our AI will identify strengths and areas for improvement.
                  </p>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full group bg-primary-500 hover:bg-primary-600 dark:bg-[#00A3FF] dark:hover:bg-[#0090E0] dark:btn-glow-primary"
                    asChild
                  >
                    <Link href="/resume-parsing">
                      <span className="flex items-center justify-center">
                        Get Started
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </Link>
                  </Button>
                </CardFooter>
              </Card>

              {/* Aptitude Test Card */}
              <Card className="card-secondary flex flex-col h-full dark:glassmorphism dark:micro-scale">
                <CardHeader className="pb-4">
                  <div className="w-16 h-16 rounded-2xl bg-secondary-100 dark:bg-[rgba(16,185,129,0.1)] flex items-center justify-center mb-4 shadow-sm dark:secondary-glow">
                    <Brain className="h-8 w-8 text-secondary-600 dark:text-[#10B981]" />
                  </div>
                  <CardTitle className="text-2xl">Aptitude Test</CardTitle>
                  <CardDescription className="text-base dark:text-[#B0B0B0]">
                    Test your knowledge with tailored aptitude questions
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow text-base">
                  <p className="text-neutral-600 dark:text-[#B0B0B0]">
                    Take our comprehensive aptitude test featuring multiple-choice and text-based questions on
                    theoretical concepts and programming languages to assess your technical knowledge.
                  </p>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full group bg-secondary-500 hover:bg-secondary-600 dark:bg-[#10B981] dark:hover:bg-[#0D9668] dark:btn-glow-secondary"
                    asChild
                  >
                    <Link href="/aptitude-test">
                      <span className="flex items-center justify-center">
                        Get Started
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </Link>
                  </Button>
                </CardFooter>
              </Card>

              {/* Virtual Interview Card */}
              <Card className="card-accent flex flex-col h-full dark:glassmorphism dark:micro-scale">
                <CardHeader className="pb-4">
                  <div className="w-16 h-16 rounded-2xl bg-accent-100 dark:bg-[rgba(139,92,246,0.1)] flex items-center justify-center mb-4 shadow-sm dark:accent-glow">
                    <Video className="h-8 w-8 text-accent-600 dark:text-[#8B5CF6]" />
                  </div>
                  <CardTitle className="text-2xl">Virtual Interview</CardTitle>
                  <CardDescription className="text-base dark:text-[#B0B0B0]">
                    Practice with AI-powered mock interviews
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow text-base">
                  <p className="text-neutral-600 dark:text-[#B0B0B0]">
                    Experience a realistic interview simulation with our AI interviewer. Answer domain-specific
                    questions and receive instant feedback on your responses.
                  </p>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full group bg-accent-500 hover:bg-accent-600 dark:bg-[#8B5CF6] dark:hover:bg-[#7C4FE0] dark:btn-glow-accent"
                    asChild
                  >
                    <Link href="/virtual-interview">
                      <span className="flex items-center justify-center">
                        Get Started
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </section>

        {/* How It Works Section - Enhanced for dark mode */}
        <section
          id="how-it-works"
          className="w-full py-16 md:py-24 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-[#121212] dark:to-[#1E1E1E] dark:section-dark-enhanced relative"
        >
          {/* Animated particles for dark mode */}
          <div className="absolute inset-0 z-0 opacity-0 dark:opacity-10 pointer-events-none">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: "radial-gradient(circle, rgba(139, 92, 246, 0.3) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            ></div>
          </div>

          <div className="container px-4 md:px-6 relative z-10">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-primary-600 dark:text-white">
                How It Works
              </h2>
              <p className="mx-auto max-w-[700px] text-neutral-600 text-lg md:text-xl dark:text-[#E0E0E0]">
                Our AI-powered system helps you prepare for interviews in a few simple steps
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
              {/* Connecting line for desktop */}
              <div className="hidden lg:block absolute top-1/4 left-0 right-0 h-0.5 bg-gradient-to-r from-[#00A3FF] to-[#8B5CF6] z-0 dark:opacity-50 dark:glow-effect"></div>

              <div className="flex flex-col items-center text-center relative z-10 bg-white dark:glassmorphism p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 dark:micro-float how-it-works-card">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center mb-6 text-white font-bold text-2xl shadow-lg dark:from-[#00A3FF] dark:to-[#0090E0] dark:primary-glow">
                  1
                </div>
                <h3 className="text-2xl font-bold mb-3">Choose a Service</h3>
                <p className="text-base">
                  Select the specific service you need or opt for the complete preparation package.
                </p>
              </div>

              <div className="flex flex-col items-center text-center relative z-10 bg-white dark:glassmorphism p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 dark:micro-float how-it-works-card">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-600 to-accent-600 flex items-center justify-center mb-6 text-white font-bold text-2xl shadow-lg dark:from-[#00A3FF] dark:to-[#8B5CF6] dark:accent-glow">
                  2
                </div>
                <h3 className="text-2xl font-bold mb-3">Upload & Input</h3>
                <p className="text-base">
                  Upload your resume and provide any additional information required for your selected service.
                </p>
              </div>

              <div className="flex flex-col items-center text-center relative z-10 bg-white dark:glassmorphism p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 dark:micro-float how-it-works-card">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-accent-600 to-accent-700 flex items-center justify-center mb-6 text-white font-bold text-2xl shadow-lg dark:from-[#8B5CF6] dark:to-[#7C4FE0] dark:accent-glow">
                  3
                </div>
                <h3 className="text-2xl font-bold mb-3">AI Analysis</h3>
                <p className="text-base">
                  Our AI analyzes your inputs and generates personalized content based on your specific needs.
                </p>
              </div>

              <div className="flex flex-col items-center text-center relative z-10 bg-white dark:glassmorphism p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 dark:micro-float how-it-works-card">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-secondary-500 to-secondary-600 flex items-center justify-center mb-6 text-white font-bold text-2xl shadow-lg dark:from-[#10B981] dark:to-[#0D9668] dark:secondary-glow">
                  4
                </div>
                <h3 className="text-2xl font-bold mb-3">Review & Improve</h3>
                <p className="text-base">
                  Review the feedback and suggestions, then implement the recommendations to improve your chances.
                </p>
              </div>
            </div>

            {/* CTA Button */}
            <div className="flex justify-center mt-12">
              <Button
                asChild
                size="lg"
                className="text-base px-8 py-6 font-semibold shadow-lg bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 transition-all hover:scale-105 text-white border-0 dark:from-[#00A3FF] dark:to-[#8B5CF6] dark:hover:from-[#0090E0] dark:hover:to-[#7C4FE0] dark:btn-glow-primary"
              >
                <Link href="#services">
                  <span className="flex items-center">
                    <Sparkles className="mr-2 h-5 w-5" />
                    Start Your Preparation Today
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </span>
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

