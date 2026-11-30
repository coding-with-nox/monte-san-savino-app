import React from "react";

/** App icon: the Monte San Savino Show emblem (Roman legionary and orc) on a red badge. Same image as the favicon. */
export default function AppLogo({ size = 32 }: { size?: number }) {
  return (
    <img
      src="/icon-192.png"
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      style={{ display: "block", flexShrink: 0 }}
    />
  );
}
