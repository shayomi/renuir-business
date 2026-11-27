import { ImageResponse } from "next/og";
import { RenuirMark } from '@/lib/brand-mark';

export const alt = "Renuir API — build recovery into your own product";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0b1220",
          padding: 80,
          fontFamily: "sans-serif",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <RenuirMark size={60} />
          <div style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.02em" }}>
            Renuir Developer Platform
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              fontSize: 72,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              maxWidth: 940,
            }}
          >
            Build recovery into your own product.
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#7581ff",
              fontFamily: "monospace",
            }}
          >
            Explore API access with our team.
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
