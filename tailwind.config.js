/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,jsx,mdx}",
    "./src/components/**/*.{js,jsx,mdx}",
    "./src/app/**/*.{js,jsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        maroon: {
          950: "#1C0806",
          900: "#280D0A",
          800: "#3B130F",
          700: "#541B15",
          600: "#6E251D",
        },
        ivory: {
          50: "#FCF8F2",
          100: "#F6ECE0",
          200: "#EDE0CE",
          300: "#DECAB0",
        },
        gold: {
          300: "#F0D290",
          400: "#E2B86B",
          500: "#C99A49",
          600: "#A4762A",
        },
        ink: {
          dark: "#260F0C",
          muted: "#6E4F46",
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        royal: "0 20px 50px -15px rgba(28, 8, 6, 0.35)",
        card: "0 12px 32px -12px rgba(38, 15, 12, 0.16)",
      },
    },
  },
  plugins: [],
};
