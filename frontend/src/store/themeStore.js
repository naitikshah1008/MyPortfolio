import { create } from "zustand";
import { persist } from "zustand/middleware";

// index.html applies the theme before first paint (saved choice, otherwise the
// system preference). This store starts from whatever that script decided.
const initialTheme = () =>
  typeof document !== "undefined" &&
  document.documentElement.classList.contains("dark")
    ? "dark"
    : "light";

const applyTheme = (theme) => {
  document.documentElement.classList.toggle("dark", theme === "dark");
};

const useThemeStore = create(
  persist(
    (set) => ({
      theme: initialTheme(),

      toggleTheme: () =>
        set((state) => {
          const theme = state.theme === "light" ? "dark" : "light";
          applyTheme(theme);
          return { theme };
        }),

      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
    }),
    {
      name: "theme-storage",
    }
  )
);

export default useThemeStore;
