import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const base = process.env.VITE_BASE_PATH || "/projects/grade-the-grader/";

export default defineConfig({
  base,
  plugins: [react()],
});
