"use client";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";
export function SafeImage(props: ImageProps) {
  return (
    <ImageState
      key={
        typeof props.src === "string" ? props.src : JSON.stringify(props.src)
      }
      {...props}
    />
  );
}
function ImageState(props: ImageProps) {
  const [failed, setFailed] = useState(false);
  const invalid =
    typeof props.src === "string" &&
    (!props.src.startsWith("/") ||
      props.src.startsWith("//") ||
      props.src.includes(".."));
  return failed || invalid ? (
    <span
      className="image-fallback"
      role="img"
      aria-label={props.alt || "Product image unavailable"}
    >
      Image coming soon
    </span>
  ) : (
    <Image
      {...props}
      unoptimized={
        typeof props.src === "string" && props.src.startsWith("/media/")
          ? true
          : props.unoptimized
      }
      alt={props.alt}
      onError={() => setFailed(true)}
    />
  );
}
