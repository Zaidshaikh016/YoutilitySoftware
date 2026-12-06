"use client";
import { useRef, useState } from "react";

export function SecondaryVideo({ src, title }: { src: string; title: string }) {
  const [opened, setOpened] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  return (
    <details
      className="secondary-video"
      onToggle={(event) => {
        const isOpen = event.currentTarget.open;
        setOpened(isOpen);
        if (!isOpen) video.current?.pause();
      }}
    >
      <summary>{title}</summary>
      {opened && (
        <div className="secondary-video-content">
          <video
            ref={video}
            src={src}
            controls
            playsInline
            preload="metadata"
            aria-label={title}
          />
          <a
            className="text-link"
            href={src}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open walkthrough video
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      )}
    </details>
  );
}
