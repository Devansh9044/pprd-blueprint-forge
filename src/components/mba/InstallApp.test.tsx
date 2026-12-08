import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InstallApp } from "./InstallApp";
import { LangProvider } from "@/lib/i18n";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

function renderControl() {
  return render(<LangProvider><InstallApp /></LangProvider>);
}

describe("Android install control", () => {
  it("shows manual installation instructions when the browser has no install prompt", () => {
    renderControl();
    expect(screen.getByRole("button", { name: "How to install" })).toBeInTheDocument();
    expect(screen.getByText(/Open the published app in Android Chrome/)).toBeInTheDocument();
  });

  it("opens the browser install prompt and consumes it only once", async () => {
    renderControl();
    const prompt = vi.fn().mockResolvedValue(undefined);
    const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt,
      userChoice: Promise.resolve({ outcome: "accepted", platform: "web" }),
    });
    act(() => { window.dispatchEvent(event); });
    expect(event.defaultPrevented).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Install MBA app" }));
    await waitFor(() => expect(prompt).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("button", { name: "How to install" })).toBeInTheDocument();
  });
});
