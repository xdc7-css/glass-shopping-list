/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // يخلي Tailwind يشتغل على كل ملفاتك
  ],
  theme: {
    extend: {
      colors: {
        glass: {
          50: "rgba(255,255,255,0.04)",
        },
      },
      boxShadow: {
        glass: "0 8px 30px rgba(2,6,23,0.5)",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
}
