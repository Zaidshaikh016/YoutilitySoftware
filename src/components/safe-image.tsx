"use client";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";
export function SafeImage(props: ImageProps) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <span
      className="image-fallback"
      role="img"
      aria-label={props.alt || "Product image unavailable"}
    >
      Image coming soon
    </span>
  ) : (
    <Image {...props} alt={props.alt} onError={() => setFailed(true)} />
  );
}
