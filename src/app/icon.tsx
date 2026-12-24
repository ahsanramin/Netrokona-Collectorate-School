import { ImageResponse } from "next/og";

/* Favicon / app icon generated from the official school logo.
 * 480x480 is a multiple of 48px, as Google recommends for favicons,
 * so the Google search result shows the NCS logo instead of a
 * generic hosting-provider mark. */
export const size = { width: 480, height: 480 };
export const contentType = "image/png";

const LOGO = "https://i.ibb.co.com/DBVgsGm/LOGO-2.jpg";

export default function Icon() {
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
          width={480}
          height={480}
          style={{ objectFit: "contain" }}
        />
      </div>
    ),
    { ...size },
  );
}
