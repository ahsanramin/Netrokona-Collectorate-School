import { ImageResponse } from "next/og";

/* Apple touch icon generated from the official school logo. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const LOGO = "https://i.ibb.co.com/DBVgsGm/LOGO-2.jpg";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={LOGO}
          alt="Netrokona Collectorate School"
          width={180}
          height={180}
          style={{ objectFit: "contain" }}
        />
      </div>
    ),
    { ...size },
  );
}
