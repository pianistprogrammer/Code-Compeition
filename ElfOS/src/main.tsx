import React from "react";
import ReactDOM from "react-dom/client";
import "./fonts.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./styles.css";
import "./immersive.css";
import "./operations.css";
import App from "./App";
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="fatal-error">
        <img src="/brand/mark.svg" width="64" />
        <h1>Let’s find our North Star again.</h1>
        <p>
          This view could not load. Reload to restore your saved scenario, or
          reset it if the issue persists.
        </p>
        <button
          className="button button-primary"
          onClick={() => location.reload()}
        >
          Reload application
        </button>
        <button
          className="button button-secondary"
          onClick={() => {
            localStorage.removeItem("elfos.scenario.v1");
            location.reload();
          }}
        >
          Reset saved scenario
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
