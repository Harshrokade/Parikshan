import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        // Primary colors - Confidence Blue
        primary: {
          50: "#eef4ff",
          100: "#d9e5ff",
          200: "#bcd0ff",
          300: "#8fb0ff",
          400: "#5c85ff",
          500: "#3a5efd",
          600: "#2742e5",
          700: "#2235cc",
          800: "#212da5",
          900: "#232d82",
          950: "#171b4b",
        },
        // Secondary colors - Success Teal
        secondary: {
          50: "#eefcf7",
          100: "#d6f7eb",
          200: "#b0eed9",
          300: "#7ddec0",
          400: "#47c6a1",
          500: "#2aad88",
          600: "#1e8c6f",
          700: "#1c705b",
          800: "#1c5a4a",
          900: "#1a4a3e",
          950: "#0a2a23",
        },
        // Accent colors - Confidence Purple
        accent: {
          50: "#f5f3ff",
          100: "#ede8ff",
          200: "#dcd5ff",
          300: "#c3b5fe",
          400: "#a48bfc",
          500: "#8a63f9",
          600: "#7944f7",
          700: "#6932e4",
          800: "#582ac0",
          900: "#48249c",
          950: "#2c1465",
        },
        // Neutral colors - Refined Gray
        neutral: {
          50: "#f8f8f9",
          100: "#f0f0f2",
          200: "#e4e5e9",
          300: "#d1d2d8",
          400: "#a9aab4",
          500: "#8c8d9a",
          600: "#717281",
          700: "#5c5d6b",
          800: "#4c4d59",
          900: "#41424c",
          950: "#25262d",
        },
        // Semantic colors
        success: {
          50: "#eefdf5",
          100: "#d7f9e6",
          200: "#b2f2cf",
          300: "#7ee6af",
          400: "#48d288",
          500: "#25b86a",
          600: "#1a9554",
          700: "#197645",
          800: "#195c3a",
          900: "#174c32",
          950: "#082b1a",
        },
        warning: {
          50: "#fff9ed",
          100: "#fff1d3",
          200: "#ffe0a5",
          300: "#ffc96d",
          400: "#ffae36",
          500: "#ff9011",
          600: "#ff7707",
          700: "#cc5708",
          800: "#a1430f",
          900: "#823a10",
          950: "#461c05",
        },
        destructive: {
          50: "#fff1f1",
          100: "#ffe1e1",
          200: "#ffc7c7",
          300: "#ffa0a0",
          400: "#ff6b6b",
          500: "#f83b3b",
          600: "#e51d1d",
          700: "#c11818",
          800: "#a01919",
          900: "#841b1b",
          950: "#480909",
        },
        // Background colors
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        "card-foreground": "hsl(var(--card-foreground))",
        popover: "hsl(var(--popover))",
        "popover-foreground": "hsl(var(--popover-foreground))",
        muted: "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-5px)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        float: "float 3s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}

export default config

