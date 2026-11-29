import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/App";

// CR-02 (Final): the Lab 5 release marker (Issue #21) is removed before `v1.0.0`; the deployed
// release is identified by GET /api/health `commit`. These cases replace the marker checks.
const OLD_MARKER = /Lab 5 deployment demo/;

beforeEach(() => sessionStorage.clear());

function showLogin() {
  render(<MemoryRouter initialEntries={["/login"]}><App /></MemoryRouter>);
}

describe("Issue #21 release marker removed (CR-02)", () => {
  it("TEST-C06.1 (CR-02) shows no release marker and keeps the sign-in controls, without requesting data", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    showLogin();

    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeVisible();
    expect(screen.queryByRole("region", { name: "Release information" })).not.toBeInTheDocument();
    expect(screen.queryByText(OLD_MARKER)).not.toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveValue("");
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("TEST-C06.2 (CR-02) signs in normally with no marker before or after", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(Response.json({
      token: "t".repeat(43),
      user: { id: 1, name: "Demo Student", email: "student@example.test", role: "STUDENT" },
    }))));
    showLogin();
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeVisible();
    expect(screen.queryByText(OLD_MARKER)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "student@example.test" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "test-only-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("link", { name: "My team" })).toBeVisible();
    expect(screen.queryByText(OLD_MARKER)).not.toBeInTheDocument();
  });
});
