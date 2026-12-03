import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./style.css";

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("AI Video Studio render error:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{
          minHeight: "100vh",
          padding: "32px 20px",
          background: "#090b10",
          color: "#f3f4f6",
          fontFamily: "system-ui, sans-serif"
        }}>
          <h1>AI Video Studio could not start</h1>
          <p>The app loaded, but a component failed while rendering.</p>
          <pre style={{
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
            padding: "16px",
            borderRadius: "8px",
            background: "#1b1d25",
            color: "#ffb4b4"
          }}>{String(this.state.error?.stack || this.state.error)}</pre>
          <p>Please send this error message to ChatGPT so it can be fixed.</p>
        </main>
      );
    }
    return this.props.children;
  }
}

window.addEventListener("error", (event) => {
  console.error("AI Video Studio browser error:", event.message, event.filename, event.lineno);
});

window.addEventListener("unhandledrejection", (event) => {
  console.error("AI Video Studio promise error:", event.reason);
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>
);