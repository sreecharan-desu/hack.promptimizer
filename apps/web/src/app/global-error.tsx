"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          background: "#0f1115",
          color: "#f4f1ea",
        }}
      >
        <div style={{ maxWidth: 420, padding: 24 }}>
          <p style={{ letterSpacing: "0.12em", fontSize: 11, opacity: 0.7 }}>
            PROMPTIMIZER
          </p>
          <h1 style={{ fontSize: 28, margin: "12px 0" }}>
            The app failed to load
          </h1>
          <p style={{ lineHeight: 1.6, opacity: 0.75 }}>
            Reload the page. If this continues, check the deployment logs.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 20,
              height: 40,
              padding: "0 16px",
              border: 0,
              borderRadius: 999,
              background: "#f4f1ea",
              color: "#111",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
