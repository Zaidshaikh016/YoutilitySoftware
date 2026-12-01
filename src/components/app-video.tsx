"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";
export function AppVideo({ src, name }: { src: string; name: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const [screenWidth, setScreenWidth] = useState(360);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let active = true;
    let visible = false;
    let playbackRequest = 0;
    const start = async () => {
      if (!active || !visible || userPaused.current || document.hidden) return;
      const request = ++playbackRequest;
      try {
        await video.play();
      } catch {
        if (
          !active ||
          request !== playbackRequest ||
          !visible ||
          document.hidden ||
          userPaused.current
        )
          return;
        video.muted = true;
        setMuted(true);
        try {
          await video.play();
        } catch {
          /* Play control remains available. */
        }
      }
    };
    const stop = () => {
      playbackRequest++;
      video.pause();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        if (visible) void start();
        else stop();
      },
      { threshold: 0.25 },
    );
    const visibility = () => {
      if (document.hidden) stop();
      else if (visible) void start();
    };
    observer.observe(video);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      active = false;
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      video.pause();
    };
  }, [src]);
  const togglePlay = async () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      try {
        await video.play();
      } catch {
        setFailed(true);
      }
    } else {
      userPaused.current = true;
      video.pause();
    }
  };
  return (
    <div
      className={`app-video ${!playing ? "is-paused" : ""}`}
      style={{ width: `min(100%, ${screenWidth}px)` }}
      role="group"
      aria-label={`${name} video player`}
    >
      <video
        ref={ref}
        src={src}
        playsInline
        loop
        preload="metadata"
        aria-label={`${name} application video`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onVolumeChange={() => setMuted(ref.current?.muted ?? true)}
        onLoadedMetadata={() => {
          const video = ref.current;
          if (video?.videoWidth && video.videoHeight)
            setScreenWidth(
              Math.min(640, (560 * video.videoWidth) / video.videoHeight),
            );
          setDuration(
            Number.isFinite(ref.current?.duration) ? ref.current!.duration : 0,
          );
        }}
        onTimeUpdate={() => setTime(ref.current?.currentTime ?? 0)}
        onError={() => setFailed(true)}
      />
      <div className="app-video-controls">
        <button
          type="button"
          aria-label={playing ? "Pause video" : "Play video"}
          onClick={togglePlay}
        >
          {playing ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <button
          type="button"
          aria-label={muted ? "Enable sound" : "Mute video"}
          onClick={() => {
            if (ref.current) {
              ref.current.muted = !ref.current.muted;
              setMuted(ref.current.muted);
            }
          }}
        >
          {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <input
          type="range"
          aria-label="Video progress"
          min="0"
          max={duration || 1}
          step="0.1"
          value={Math.min(time, duration || 1)}
          disabled={!duration}
          onChange={(e) => {
            if (ref.current) ref.current.currentTime = Number(e.target.value);
            setTime(Number(e.target.value));
          }}
        />
        <span>
          {Math.floor(time / 60)}:
          {String(Math.floor(time % 60)).padStart(2, "0")}
        </span>
      </div>
      {failed && (
        <p role="status">
          This video could not be played. Please try again later.
        </p>
      )}
    </div>
  );
}
