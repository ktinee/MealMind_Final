jest.mock("./mealPlan", () => ({
  logoutCurrentSession: jest.fn(),
}));

import { act, fireEvent, render, screen } from "@testing-library/react";
import { logoutCurrentSession } from "./mealPlan";
import { AppFeedback, requestLogout } from "./AppFeedback";

beforeEach(() => {
  window.localStorage.setItem(
    "mealmind_session",
    JSON.stringify({ sessionToken: "test-token" }),
  );
  logoutCurrentSession.mockReset();
});

afterEach(() => {
  window.localStorage.clear();
});

test("cancelling logout does not revoke the server session", () => {
  render(<AppFeedback />);
  act(() => requestLogout());

  fireEvent.click(screen.getByRole("button", { name: "Stay Signed In" }));

  expect(logoutCurrentSession).not.toHaveBeenCalled();
  expect(window.localStorage.getItem("mealmind_session")).not.toBeNull();
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("keeps the confirmation open when session revocation fails", async () => {
  logoutCurrentSession.mockRejectedValueOnce(new Error("Server unavailable."));
  render(<AppFeedback />);
  act(() => requestLogout());

  fireEvent.click(screen.getByRole("button", { name: "Log Out" }));

  expect((await screen.findByRole("alert")).textContent).toContain("Server unavailable.");
  expect(logoutCurrentSession).toHaveBeenCalledTimes(1);
  expect(window.localStorage.getItem("mealmind_session")).not.toBeNull();
  expect(screen.getByRole("dialog")).toBeTruthy();
});
