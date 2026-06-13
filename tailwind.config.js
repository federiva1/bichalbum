/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        aaaj: {
          red: "#D7263D",
          dark: "#5c0a14",
          deep: "#3a0309",
        },
      },
      fontFamily: {
        sans: ["system-ui", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};
