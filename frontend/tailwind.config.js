/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Accent: a deep ink blue. Used sparingly — links, focus, primary action.
        primary: {
          50: "#eef2ff",
          100: "#dfe6fd",
          200: "#c0cdfb",
          300: "#93a9f6",
          400: "#6683ee",
          500: "#4662e2",
          600: "#3249cf",
          700: "#2a3caa",
          800: "#26358a",
          900: "#23306e",
        },
        // Secondary warm tone, for small highlights only.
        accent: {
          50: "#fbf7ef",
          100: "#f5ecd8",
          200: "#ead6ae",
          300: "#dcb97b",
          400: "#cf9c50",
          500: "#bd8338",
          600: "#a1672c",
          700: "#824f27",
          800: "#6b4126",
          900: "#5a3723",
        },
        // Neutral dark-mode greys (no blue tint).
        dark: {
          50: "#f6f6f7",
          100: "#e9e9ec",
          200: "#d2d2d7",
          300: "#a9a9b2",
          400: "#7c7c87",
          500: "#5e5e68",
          600: "#43434b",
          700: "#2b2b31",
          800: "#1b1b1f",
          900: "#121214",
          950: "#0c0c0e",
        },
      },
      fontFamily: {
        sans: [
          '"IBM Plex Sans"',
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "sans-serif",
        ],
        display: [
          '"IBM Plex Sans"',
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: [
          '"IBM Plex Mono"',
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      maxWidth: {
        prose: "68ch",
      },
      // Kept for components that still reference these utilities.
      animation: {
        gradient: "gradient 8s linear infinite",
        float: "float 6s ease-in-out infinite",
        glow: "glow 2s ease-in-out infinite",
        heartbeat: "heartbeat 1.5s ease-in-out infinite",
      },
      keyframes: {
        gradient: {
          "0%, 100%": {
            "background-size": "200% 200%",
            "background-position": "left center",
          },
          "50%": {
            "background-size": "200% 200%",
            "background-position": "right center",
          },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        glow: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
        heartbeat: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.05)" },
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};
