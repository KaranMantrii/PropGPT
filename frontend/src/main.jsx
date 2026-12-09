import React, { Component, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AlertTriangle } from "lucide-react";
import "./index.css";
import "leaflet/dist/leaflet.css";
import App from "./App.jsx";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("PropGPT Frontend Error Boundary caught:", error, errorInfo);
  }

  handleReset = () => {
    try {
      localStorage.removeItem("propgpt_sessions_v1");
      localStorage.removeItem("propgpt_current_session_id");
    } catch {
      // Ignore storage failures
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            background: "#080808",
            color: "#F5F5F5",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            fontFamily: "var(--font-body)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              maxWidth: "480px",
              width: "100%",
              background: "#171717",
              border: "1px solid #292929",
              borderRadius: "16px",
              padding: "32px 24px",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.85)",
            }}
          >
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "10px",
                background: "rgba(239, 68, 68, 0.12)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
                color: "#EF4444",
              }}
            >
              <AlertTriangle size={20} />
            </div>
            <h2
              style={{
                fontSize: "18px",
                fontWeight: 700,
                marginBottom: "8px",
                color: "#F5F5F5",
              }}
            >
              Something went wrong
            </h2>
            <p
              style={{
                fontSize: "13px",
                color: "#B3B3B3",
                lineHeight: 1.55,
                marginBottom: "18px",
              }}
            >
              An unexpected display error occurred. Reload the page or clear local session cache to recover.
            </p>
            <div
              style={{
                background: "#1C1C1C",
                border: "1px solid #292929",
                padding: "10px 14px",
                borderRadius: "8px",
                fontSize: "11px",
                color: "#EF4444",
                fontFamily: "var(--font-mono)",
                textAlign: "left",
                marginBottom: "20px",
                overflowX: "auto",
                maxHeight: "120px",
              }}
            >
              {this.state.error?.message || "Unknown render error"}
            </div>
            <div
              style={{ display: "flex", gap: "10px", justifyContent: "center" }}
            >
              <button
                onClick={() => window.location.reload()}
                className="btn-secondary"
                style={{
                  padding: "9px 16px",
                  fontSize: "13px",
                }}
              >
                Reload Page
              </button>
              <button
                onClick={this.handleReset}
                className="btn-primary"
                style={{
                  padding: "9px 16px",
                  fontSize: "13px",
                }}
              >
                Reset Cache &amp; Reload
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
