import Link from "next/link"
import { Bot } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 dark:border-[rgba(255,255,255,0.07)] py-8 bg-white dark:bg-[rgba(30,30,30,0.8)] dark:backdrop-blur-md">
      <div className="container flex flex-col items-center justify-between gap-6 px-4 md:flex-row md:px-6">
        <div className="flex flex-col items-center md:items-start gap-2">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary-500 dark:text-[#00A3FF]" />
            <span className="text-lg font-bold text-gradient-primary-accent">Parikshan.io</span>
          </div>
          <p className="text-center md:text-left text-sm text-neutral-500 dark:text-[#B0B0B0]">
            Your AI companion for interview preparation
          </p>
        </div>

        <div className="flex flex-col items-center md:items-end gap-2">
          <p className="text-center md:text-right text-sm text-neutral-500 dark:text-[#B0B0B0]">
            © {new Date().getFullYear()} Parikshan.io. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link
              href="/privacy"
              className="text-sm text-neutral-500 hover:text-primary-500 dark:text-[#B0B0B0] dark:hover:text-[#00A3FF] animated-underline"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="text-sm text-neutral-500 hover:text-primary-500 dark:text-[#B0B0B0] dark:hover:text-[#00A3FF] animated-underline"
            >
              Terms
            </Link>
            <Link
              href="/contact"
              className="text-sm text-neutral-500 hover:text-primary-500 dark:text-[#B0B0B0] dark:hover:text-[#00A3FF] animated-underline"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

