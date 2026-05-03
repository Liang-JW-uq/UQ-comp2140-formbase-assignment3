/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require("nativewind/preset")],
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
  ],
  // theme: {
  //   extend: {
  //     colors: {
  //       'dark-background': '#100b16',  // Main screen background (Deepest)
  //       'dark-surface': '#1b1424',     // Card/Container background (Slightly lighter)
  //       'text-muted': '#E0E0E0',       // Main text color
  //       'accent': {
  //         'start': '#8a2be2',          // Primary accent color (Purple)
  //         'end': '#ff1493',            // Secondary accent color (Pink)
  //       },
  //       'accent-border': '#333042',    // Subtle border color
  //     },
  //   },
  // },
  plugins: [],
};
