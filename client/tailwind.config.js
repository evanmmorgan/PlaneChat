/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#17324d",
        sky: "#eaf2f8",
        calm: "#f7fafc",
      },
    },
  },
  plugins: [],
};
