import React, { useEffect, useState } from "react";
import { logoutCurrentSession } from "./mealPlan";

export function showAppToast(message, type = "success", action = null) {
  window.dispatchEvent(
    new CustomEvent("mealmind-toast", {
      detail: { message, type, action }
    })
  );
}

export function requestLogout() {
  window.dispatchEvent(new Event("mealmind-request-logout"));
}

export function AppFeedback() {
  const [toast, setToast] = useState(null);
  const [logoutPrompt, setLogoutPrompt] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const handleToast = event => {
      setToast({
        id: Date.now(),
        message: event.detail?.message || "Changes saved.",
        type: event.detail?.type || "success",
        action: event.detail?.action || null
      });
    };
    const handleLogout = () => setLogoutPrompt(true);

    window.addEventListener("mealmind-toast", handleToast);
    window.addEventListener("mealmind-request-logout", handleLogout);

    return () => {
      window.removeEventListener("mealmind-toast", handleToast);
      window.removeEventListener("mealmind-request-logout", handleLogout);
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timeoutId = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  async function confirmLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    try {
      await logoutCurrentSession();
      setLogoutPrompt(false);
      window.location.assign("/login");
    } catch (error) {
      setToast({
        id: Date.now(),
        message: error instanceof Error
          ? error.message
          : "Unable to log out right now. Please try again.",
        type: "error",
        action: null
      });
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <>
      {toast && (
        <div
          className={`app-toast app-toast--${toast.type}`}
          role={toast.type === "error" ? "alert" : "status"}
          key={toast.id}
        >
          <span>{toast.message}</span>
          <div className="app-toast-actions">
            {toast.action?.label && (
              <button
                type="button"
                className="app-toast-action"
                onClick={() => {
                  toast.action.onAction?.();
                  setToast(null);
                }}
              >
                {toast.action.label}
              </button>
            )}
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {logoutPrompt && (
        <div
          className="app-confirm-backdrop"
          role="presentation"
          onMouseDown={event => {
            if (!isLoggingOut && event.target === event.currentTarget) {
              setLogoutPrompt(false);
            }
          }}
        >
          <div
            className="app-confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-confirm-title"
          >
            <h2 id="logout-confirm-title">Log out of MealMind?</h2>
            <p>Your saved meals and plans will remain available.</p>
            <div className="app-confirm-actions">
              <button
                type="button"
                className="app-confirm-cancel"
                disabled={isLoggingOut}
                onClick={() => setLogoutPrompt(false)}
              >
                Stay Signed In
              </button>
              <button
                type="button"
                className="app-confirm-logout"
                disabled={isLoggingOut}
                onClick={confirmLogout}
              >
                {isLoggingOut ? "Logging Out..." : "Log Out"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
