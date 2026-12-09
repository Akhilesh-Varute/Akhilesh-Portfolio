import animate from "tailwindcss-animate";
import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  corePlugins: { preflight: false },
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['var(--font-body)'],
        mono: ['var(--font-outlier)'],
        serif: ['var(--font-display)'],
      },
      colors: {
        border: "var(--color-rule)",
        input: "var(--color-rule-2)",
        ring: "var(--color-focus)",
        background: "var(--color-paper)",
        foreground: "var(--color-ink)",
        primary: { DEFAULT: "var(--color-accent)", foreground: "var(--color-accent-ink)" },
        secondary: { DEFAULT: "var(--color-paper-2)", foreground: "var(--color-ink)" },
        destructive: { DEFAULT: "var(--color-error)", foreground: "var(--color-paper)" },
        muted: { DEFAULT: "var(--color-paper-2)", foreground: "var(--color-muted)" },
        accent: { DEFAULT: "var(--color-paper-3)", foreground: "var(--color-ink)" },
        popover: { DEFAULT: "var(--color-paper-2)", foreground: "var(--color-ink)" },
        card: { DEFAULT: "var(--color-paper-2)", foreground: "var(--color-ink)" },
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
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-up": "fade-up 0.6s ease-out forwards",
        "fade-in": "fade-in 0.6s ease-out forwards",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
