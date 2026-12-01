import { ImageResponse } from "next/og";
export const alt = "Youtility Software — Building software. Empowering people.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        background: "#000",
        color: "#fff",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 70,
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ fontSize: 24, letterSpacing: 5 }}>
        YOUTILITY SOFTWARE LTD
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 76,
          fontWeight: 700,
          letterSpacing: -4,
        }}
      >
        <span>Building software.</span>
        <span style={{ color: "#aaa" }}>Empowering people.</span>
      </div>
      <div style={{ fontSize: 24 }}>Software with purpose.</div>
    </div>,
    size,
  );
}
