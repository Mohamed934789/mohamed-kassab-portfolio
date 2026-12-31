import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";
export const alt = "Mohamed Kassab — AI Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0b0b0e",
          color: "#edf0ef",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 70,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 24,
            letterSpacing: 5,
            color: "#e5484d",
          }}
        >
          {profile.name.toUpperCase()}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 76,
            letterSpacing: -4,
          }}
        >
          <span>AI that shows</span>
          <span style={{ color: "#e5484d" }}>its evidence.</span>
        </div>
        <div style={{ display: "flex", fontSize: 26 }}>
          {`${profile.role}, ${profile.focusLine}`}
        </div>
      </div>
    ),
    size,
  );
}
