import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 20, color: "#b91c1c", background: "#fef2f2", minHeight: "100vh", direction: "ltr", fontFamily: "sans-serif" }}>
          <h2 style={{ marginTop: 50 }}>⚠️ Erreur dans l'application</h2>
          <p style={{ fontSize: 14, fontWeight: "bold" }}>Veuillez copier ce message :</p>
          <pre style={{ whiteSpace: "pre-wrap", fontSize: 12, background: "#fff", padding: 10, borderRadius: 8, border: "1px solid #fecaca" }}>
            {this.state.error.toString()}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}