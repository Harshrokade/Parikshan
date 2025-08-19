"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bot, Menu, User, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { useState, useEffect } from "react"
import { useUserStore } from "@/lib/store"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ThemeToggle } from "@/components/theme-toggle"

export function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)
  const { resetUserData } = useUserStore()

  // Handle scroll behavior
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY

      // Show/hide navbar based on scroll direction
      if (currentScrollY > lastScrollY) {
        // Scrolling down
        setIsVisible(false)
      } else {
        // Scrolling up
        setIsVisible(true)
      }

      // Add shadow when scrolled
      setScrolled(currentScrollY > 10)
      setLastScrollY(currentScrollY)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [lastScrollY])

  const routes = [
    {
      href: "/",
      label: "Home",
      active: pathname === "/",
    },
    {
      href: "/resume-parsing",
      label: "Resume Analysis",
      active: pathname === "/resume-parsing",
    },
    {
      href: "/aptitude-test",
      label: "Aptitude Test",
      active: pathname === "/aptitude-test",
    },
    {
      href: "/virtual-interview",
      label: "Virtual Interview",
      active: pathname === "/virtual-interview",
    },
    {
      href: "/complete-preparation",
      label: "Complete Preparation",
      active: pathname === "/complete-preparation",
    },
  ]

  const handleStartNew = () => {
    if (confirm("Are you sure you want to start a new session? This will reset all your data.")) {
      resetUserData()
      window.location.href = "/"
    }
  }

  return (
    <header
      className={`glass-effect fixed top-0 z-50 w-full transition-all duration-300 ${scrolled ? "shadow-lg" : ""} ${
        isVisible ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="container flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 transition-all hover:opacity-80 hover:scale-105">
          <Bot className="h-6 w-6 text-primary-500 animate-float dark:text-[#00A3FF]" />
          <span className="text-xl font-bold text-gradient-primary-accent">Parikshan.io</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={`animated-underline py-1 ${
                route.active
                  ? "text-primary-600 dark:text-[#00A3FF] font-medium"
                  : "text-neutral-600 hover:text-primary-600 dark:text-[#E0E0E0] dark:hover:text-[#00A3FF]"
              }`}
            >
              {route.label}
            </Link>
          ))}

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="ml-4 gap-2 hover:bg-primary-50 dark:hover:bg-[rgba(0,163,255,0.1)] transition-colors dark:btn-dark-enhanced"
                >
                  <User className="h-4 w-4" />
                  <span>Account</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 dark:glassmorphism">
                <DropdownMenuItem className="cursor-pointer hover:bg-primary-50 dark:hover:bg-[rgba(0,163,255,0.1)] transition-colors">
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer hover:bg-primary-50 dark:hover:bg-[rgba(0,163,255,0.1)] transition-colors">
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator className="dark:bg-[rgba(255,255,255,0.07)]" />
                <DropdownMenuItem
                  className="cursor-pointer text-destructive-500 hover:bg-destructive-50 dark:hover:bg-[rgba(248,113,113,0.1)] transition-colors"
                  onClick={handleStartNew}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Start New
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </nav>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 hover:bg-primary-50 dark:hover:bg-[rgba(0,163,255,0.1)] transition-colors"
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="glass-effect w-[280px] sm:w-[340px] dark:glassmorphism">
            <div className="flex flex-col space-y-4 mt-8">
              {routes.map((route) => (
                <Link
                  key={route.href}
                  href={route.href}
                  className={`px-4 py-2.5 rounded-lg ${
                    route.active
                      ? "text-primary-600 dark:text-[#00A3FF] bg-primary-50 dark:bg-[rgba(0,163,255,0.1)]"
                      : "text-neutral-600 dark:text-[#E0E0E0] hover:bg-primary-50 dark:hover:bg-[rgba(0,163,255,0.05)]"
                  }`}
                  onClick={() => setOpen(false)}
                >
                  {route.label}
                </Link>
              ))}
              <Button
                variant="destructive"
                onClick={handleStartNew}
                className="mt-6 w-full bg-destructive-500 hover:bg-destructive-600 transition-colors dark:bg-[#F87171] dark:hover:bg-[#EF4444]"
                size="sm"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Start New
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}

