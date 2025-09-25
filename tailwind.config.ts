import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        serif: ["var(--font-serif)"],
        mono: ["var(--font-mono)"],
        poppins: ["Poppins", "sans-serif"],
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        "fade-in": {
          "0%": {
            opacity: "0",
            transform: "translateY(10px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        "slide-in": {
          "0%": {
            transform: "translateX(-100%)",
          },
          "100%": {
            transform: "translateX(0)",
          },
        },
        "pulse-green": {
          "0%, 100%": {
            backgroundColor: "hsl(158 64% 52%)",
          },
          "50%": {
            backgroundColor: "hsl(158 64% 42%)",
          },
        },
        "bounce-gentle": {
          "0%, 100%": {
            transform: "translateY(0)",
          },
          "50%": {
            transform: "translateY(-5px)",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.5s ease-out",
        "slide-in": "slide-in 0.3s ease-out",
        "pulse-green": "pulse-green 2s ease-in-out infinite",
        "bounce-gentle": "bounce-gentle 2s ease-in-out infinite",
      },
      backgroundImage: {
        "gradient-emerald-blue": "linear-gradient(135deg, hsl(158 64% 95%) 0%, hsl(217 91% 95%) 100%)",
        "gradient-primary": "linear-gradient(90deg, hsl(158 64% 52%) 0%, hsl(158 64% 45%) 100%)",
        "gradient-secondary": "linear-gradient(90deg, hsl(217 91% 60%) 0%, hsl(217 91% 55%) 100%)",
      },
      boxShadow: {
        "soft": "0 2px 8px 0 rgba(0, 0, 0, 0.05)",
        "medium": "0 4px 12px 0 rgba(0, 0, 0, 0.1)",
        "strong": "0 8px 24px 0 rgba(0, 0, 0, 0.15)",
        "colored": "0 4px 12px 0 rgba(77, 201, 165, 0.2)",
      },
      spacing: {
        "18": "4.5rem",
        "88": "22rem",
        "128": "32rem",
      },
      maxWidth: {
        "8xl": "88rem",
        "9xl": "96rem",
      },
      zIndex: {
        "60": "60",
        "70": "70",
        "80": "80",
        "90": "90",
        "100": "100",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"), 
    require("@tailwindcss/typography"),
    // Custom plugin for SREC theme utilities
    function({ addUtilities }: { addUtilities: Function }) {
      const newUtilities = {
        ".gradient-emerald-blue": {
          background: "linear-gradient(135deg, hsl(158 64% 95%) 0%, hsl(217 91% 95%) 100%)",
        },
        ".text-gradient-primary": {
          background: "linear-gradient(90deg, hsl(158 64% 52%) 0%, hsl(158 64% 45%) 100%)",
          "-webkit-background-clip": "text",
          "-webkit-text-fill-color": "transparent",
          "background-clip": "text",
        },
        ".border-gradient": {
          border: "1px solid transparent",
          background: "linear-gradient(hsl(0 0% 100%), hsl(0 0% 100%)) padding-box, linear-gradient(90deg, hsl(158 64% 52%), hsl(217 91% 60%)) border-box",
        },
        ".shadow-primary": {
          "box-shadow": "0 4px 12px 0 rgba(77, 201, 165, 0.2)",
        },
        ".shadow-secondary": {
          "box-shadow": "0 4px 12px 0 rgba(74, 144, 226, 0.2)",
        },
      };
      addUtilities(newUtilities);
    },
  ],
} satisfies Config;
