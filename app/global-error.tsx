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
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
          textAlign: "center",
          padding: "24px",
          background: "#f4f5f7",
          color: "#0b0d12",
        }}
      >
        <h1 style={{ fontSize: 32, fontWeight: 500, letterSpacing: "-0.02em", margin: 0 }}>Something went wrong.</h1>
        <p style={{ marginTop: 12, color: "#474c59", fontSize: 17 }}>
          That’s on us. Try again, or come back in a few minutes.
        </p>
        <button
          onClick={() => reset()}
          style={{
            marginTop: 24,
            borderRadius: 9999,
            background: "#2438eb",
            color: "#fff",
            border: "none",
            padding: "14px 26px",
            fontSize: 16,
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
