import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // EDUCARE OCEAN DESIGN SYSTEM — Primary Ocean & Role Accent Palette
        ocean: {
          DEFAULT: "var(--accent)",
          primary: "var(--accent)",
          deep: "var(--accent-hover)",
          sky: "#0284C7",
          light: "var(--accent-soft)",
          navy: "#0F172A",
          50: "#EFF6FF",
          100: "#DBEAFE",
          200: "#BFDBFE",
          300: "#93C5FD",
          400: "#60A5FA",
          500: "#3B82F6",
          600: "#2563EB",
          700: "#1D4ED8",
          800: "#1E40AF",
          900: "#0F172A",
          950: "#0B1120",
        },
        // Secondary Semantic Accents
        accent: {
          DEFAULT: "var(--accent)",
          hover: "var(--accent-hover)",
          soft: "var(--accent-soft)",
          violet: "#8B5CF6",
          "violet-soft": "#F3E8FF",
          emerald: "#10B981",
          "emerald-soft": "#ECFDF5",
          amber: "#F59E0B",
          "amber-soft": "#FFFBEB",
          orange: "#F97316",
          "orange-soft": "#FFF7ED",
          pink: "#EC4899",
          "pink-soft": "#FDF2F8",
          cyan: "#06B6D4",
          "cyan-soft": "#ECFEFF",
          sky: "#0284C7",
          "sky-soft": "#E0F2FE",
        },
        // Layer 2 Semantic Surface & Text Tokens (auto-adapt to Light & Dark modes)
        canvas: "var(--bg)",
        surface: {
          DEFAULT: "var(--surface-1)",
          1: "var(--surface-1)",
          2: "var(--surface-2)",
          3: "var(--surface-3)",
          muted: "var(--surface-2)",
        },
        ink: {
          DEFAULT: "var(--text)",
          muted: "var(--text-muted)",
        },
        border: {
          DEFAULT: "var(--border)",
          subtle: "var(--border-subtle)",
          strong: "var(--border-strong)",
        },
        // Accessible Semantic Status Palette (WCAG 2.2 AA in both Light & Dark)
        status: {
          success: "var(--status-success-fg)",
          "success-accent": "#10B981",
          "success-soft": "var(--status-success-bg)",
          "success-border": "var(--status-success-border)",
          warning: "var(--status-warning-fg)",
          "warning-accent": "#F59E0B",
          "warning-soft": "var(--status-warning-bg)",
          "warning-border": "var(--status-warning-border)",
          danger: "var(--status-danger-fg)",
          "danger-accent": "#EF4444",
          "danger-soft": "var(--status-danger-bg)",
          "danger-border": "var(--status-danger-border)",
          info: "var(--status-info-fg)",
          "info-accent": "#2563EB",
          "info-soft": "var(--status-info-bg)",
          "info-border": "var(--status-info-border)",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "Plus Jakarta Sans",
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        mono: ["var(--font-mono)", "JetBrains Mono", "ui-monospace", "monospace"],
      },
      boxShadow: {
        1: "var(--shadow-1)",
        2: "var(--shadow-2)",
        3: "var(--shadow-3)",
        4: "var(--shadow-4)",
        card: "var(--shadow-1)",
        "card-hover": "var(--shadow-3)",
        panel: "var(--shadow-2)",
        dialog: "var(--shadow-4)",
        ocean: "0 8px 24px -4px rgba(37, 99, 235, 0.28)",
        ai: "0 8px 24px -4px rgba(139, 92, 246, 0.28)",
      },
      borderRadius: {
        sm: "8px",
        button: "12px",
        panel: "16px",
        bento: "24px",
      },
      keyframes: {
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
