import { VideoUploader } from "../../src/components/admin/video-uploader";
import { AppVideo } from "../../src/components/app-video";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { ScreenshotGallery } from "../../src/components/gallery";
import { StoreButtons } from "../../src/components/products";
import { SafeImage } from "../../src/components/safe-image";
import { Carousel } from "../../src/components/carousel";
import type { Product } from "../../src/lib/schemas";
const product = {
  status: "released",
  platforms: { android: "https://example.com/android", ios: null, web: null },
  betaUrl: null,
} as Product;
function Fixture() {
  const [ratio, setRatio] = useState<"original" | "9:16" | "16:9">("original");
  const [store, setStore] = useState(false);
  return (
    <main>
      <label>
        Store artwork
        <input
          type="checkbox"
          checked={store}
          onChange={(e) => setStore(e.target.checked)}
        />
      </label>
      <label>
        Artwork ratio
        <select
          aria-label="Artwork ratio"
          value={ratio}
          onChange={(e) => setRatio(e.target.value as typeof ratio)}
        >
          <option>original</option>
          <option>9:16</option>
          <option>16:9</option>
        </select>
      </label>
      <h1>Isolated component tests</h1>
      <ScreenshotGallery
        appearance={{
          style: store ? "store" : "cards",
          aspectRatio: ratio,
          showCaptions: !store,
        }}
        screenshots={[
          {
            image: "/test-portrait.svg",
            title: "Portrait fixture",
            description: "Synthetic test asset",
            alt: "Portrait test pattern",
            width: 300,
            height: 600,
          },
          {
            image: "/test-landscape.svg",
            title: "Landscape fixture",
            description: "Synthetic test asset",
            alt: "Landscape test pattern",
            width: 600,
            height: 300,
          },
        ]}
      />
      <StoreButtons product={product} />
      <SafeImage
        src="/missing-test.png"
        alt="Missing test image"
        width={100}
        height={100}
      />
      {[1, 2, 5].map((count) => (
        <Carousel key={count} label={`Fixture ${count}`} count={count}>
          {Array.from({ length: count }, (_, i) => (
            <div className="carousel-slide" key={i}>
              <p>Item {i + 1}</p>
            </div>
          ))}
        </Carousel>
      ))}
    </main>
  );
}
function UploadFixture() {
  const [url, setUrl] = useState<string | null>(null);
  return (
    <VideoUploader
      appId="checkmate"
      value={url}
      local={false}
      onChange={setUrl}
    />
  );
}
createRoot(document.getElementById("root")!).render(
  location.pathname.endsWith("upload-tests") ? (
    <UploadFixture />
  ) : location.pathname.endsWith("video-tests") ? (
    <AppVideo src="https://example.com/test.webm" name="Synthetic test" />
  ) : (
    <Fixture />
  ),
);
