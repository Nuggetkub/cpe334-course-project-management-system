/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./tests/setup.ts",
    include: ["tests/**/*.test.{ts,tsx}"],
    // D-18: tests mock same-origin "/api/..." requests, so never inherit the dev VITE_API_URL from client/.env.
    env: { VITE_API_URL: "" },
  },
});
