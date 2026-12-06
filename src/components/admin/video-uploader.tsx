"use client";
import { useEffect, useRef, useState } from "react";
export function VideoUploader({
  appId,
  value,
  local,
  onChange,
  label = "Application video",
}: {
  appId: string;
  value: string | null;
  local: boolean;
  onChange: (url: string | null) => void;
  label?: string;
}) {
  const [progress, setProgress] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const xhrRef = useRef<XMLHttpRequest | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      xhrRef.current?.abort();
    };
  }, []);
  async function upload(file?: File) {
    if (!file) return;
    if (
      !["video/mp4", "video/webm"].includes(file.type) ||
      !file.size ||
      file.size > 50 * 1024 * 1024
    ) {
      setMessage("Choose an MP4 or WebM video up to 50 MB.");
      return;
    }
    setProgress(0);
    setMessage("Checking video…");
    try {
      await new Promise<void>((resolve, reject) => {
        const url = URL.createObjectURL(file),
          video = document.createElement("video");
        const finish = (ok: boolean) => {
          clearTimeout(timer);
          video.onloadedmetadata = null;
          video.onerror = null;
          video.removeAttribute("src");
          video.load();
          URL.revokeObjectURL(url);
          if (ok) resolve();
          else
            reject(
              new Error(
                "No playable picture found. Export as MP4 with H.264 video and AAC audio, then try again.",
              ),
            );
        };
        const timer = setTimeout(() => finish(false), 15000);
        video.onloadedmetadata = () =>
          finish(video.videoWidth > 0 && video.videoHeight > 0);
        video.onerror = () => finish(false);
        video.preload = "metadata";
        video.src = url;
      });
      if (!mounted.current) return;
      const response = await fetch("/api/admin/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appId, type: file.type, size: file.size }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      if (!mounted.current) return;
      setMessage("Uploading to Supabase…");
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhrRef.current = xhr;
        xhr.open("PUT", result.uploadUrl);
        xhr.setRequestHeader("Content-Type", file.type);
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable)
            setProgress(Math.round((e.loaded / e.total) * 100));
        };
        xhr.onload = () =>
          xhr.status >= 200 && xhr.status < 300
            ? resolve()
            : reject(new Error("Upload failed. Please try again."));
        xhr.onerror = () =>
          reject(new Error("Connection lost. Please retry the upload."));
        xhr.onabort = () => reject(new Error("Upload cancelled."));
        xhr.send(file);
      });
      if (mounted.current) {
        onChange(result.videoUrl);
        setMessage(
          "Uploaded. Preview the video, then Save draft or Publish to update this application.",
        );
      }
    } catch (error) {
      if (mounted.current)
        setMessage(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      if (mounted.current) setProgress(null);
    }
  }
  return (
    <section className="admin-video-upload" aria-label={`${label} upload`}>
      <label>
        Upload {label.toLowerCase()}
        <input
          type="file"
          accept="video/mp4,video/webm"
          disabled={local || progress !== null}
          onChange={(e) => {
            void upload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      <p>
        MP4 (H.264/AAC recommended) or WebM, up to 50 MB. Uploaded clips are
        public assets; the page changes only when you publish.
      </p>
      {local && <p>Sign in to upload videos to Supabase.</p>}
      {progress !== null && (
        <progress
          aria-label="Video upload progress"
          value={progress}
          max={100}
        />
      )}
      <p role="status">{message}</p>
      {value && (
        <>
          <video
            key={value}
            src={value}
            controls
            playsInline
            preload="metadata"
            aria-label={`${label} preview`}
            style={{
              width: "100%",
              maxHeight: 420,
              background: "#000",
              position: "relative",
              zIndex: 1,
            }}
            onError={() =>
              setMessage(
                "Preview could not load. Try an MP4 encoded with H.264 video and AAC audio.",
              )
            }
          />
          <button
            type="button"
            disabled={progress !== null}
            onClick={() => onChange(null)}
          >
            Remove video from draft
          </button>
        </>
      )}
    </section>
  );
}
