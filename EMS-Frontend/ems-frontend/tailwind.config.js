/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    // This tells Tailwind to scan all files in src/ for classes
    "./src/**/*.{js,jsx,ts,tsx}", 
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}