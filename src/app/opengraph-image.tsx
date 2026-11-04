import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";
export const alt = "Mohamed Kassab — AI Engineering & Generative AI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0b1014",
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
            color: "#a3efdb",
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
          <span>{profile.headline[0]}</span>
          <span style={{ color: "#a3efdb" }}>{profile.headline[1]}</span>
        </div>
        <div style={{ display: "flex", fontSize: 20, letterSpacing: 4 }}>
          {profile.disciplines.join(" / ").toUpperCase()}
        </div>
      </div>
    ),
    size,
  );
}
