module.exports = {
    content: [
      "./index.html",
      "./**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {
        colors: {
            border: "hsl(var(--border))",
            input: "hsl(var(--input))",
            ring: "hsl(var(--ring))",
            background: "hsl(var(--background))",
            foreground: "hsl(var(--foreground))",
            primary: {
              DEFAULT: "#f97316", // Orange-500
              foreground: "#ffffff",
            },
            secondary: {
              DEFAULT: "#f1f5f9", // Slate-100
              foreground: "#0f172a", // Slate-900
            },
            destructive: {
              DEFAULT: "#ef4444", // Red-500
              foreground: "#ffffff",
            },
            muted: {
              DEFAULT: "#f1f5f9",
              foreground: "#64748b",
            },
            accent: {
              DEFAULT: "#f1f5f9",
              foreground: "#0f172a",
            },
          },
          borderRadius: {
            lg: "0.5rem",
            md: "calc(0.5rem - 2px)",
            sm: "calc(0.5rem - 4px)",
          },
          fontFamily: {
            sans: ['JUZ40', 'system-ui', '-apple-system', 'sans-serif'],
            display: ['Intro', 'JUZ40', 'system-ui', 'sans-serif'],
            brand: ['UEFA Nations', 'JUZ40', 'system-ui', 'sans-serif'],
          },
      },
    },
    plugins: [],
  }
