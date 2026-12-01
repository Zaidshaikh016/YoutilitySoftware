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
createRoot(document.getElementById("root")!).render(
  <main>
    <h1>Isolated component tests</h1>
    <ScreenshotGallery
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
  </main>,
);
