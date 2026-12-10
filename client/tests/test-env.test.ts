import { describe, expect, it } from "vitest";
import { API_URL } from "../src/api";

// D-18 (NFR-08): the README copies client/.env, which sets VITE_API_URL=http://localhost:3000 for the dev
// server, before the client tests run. The suites mock same-origin "/api/..." requests, so the test run
// must never inherit that development base URL.
describe("client test configuration (AC-SR2.2, D-18)", () => {
  it("TEST-SR2.2u uses a same-origin API base even when client/.env sets VITE_API_URL", () => {
    expect(API_URL).toBe("");
  });
});
