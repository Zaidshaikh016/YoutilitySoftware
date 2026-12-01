import { NextResponse } from "next/server";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
import {
  getAdministrator,
  sameOrigin,
  serviceClient,
} from "@/lib/server/supabase";
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const admin = await getAdministrator();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    if (Number(request.headers.get("content-length")) > 11 * 1024 * 1024)
      return NextResponse.json({ error: "File too large" }, { status: 413 });
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || !file.size || file.size > 10 * 1024 * 1024)
      return NextResponse.json(
        { error: "Use an image smaller than 10 MB." },
        { status: 400 },
      );
    const accepted = [
      "image/png",
      "image/jpeg",
      "image/webp",
      "image/avif",
      "image/svg+xml",
    ];
    if (!accepted.includes(file.type))
      return NextResponse.json(
        { error: "Unsupported image type" },
        { status: 400 },
      );
    const bytes = Buffer.from(await file.arrayBuffer());
    if (
      file.type === "image/svg+xml" &&
      /(<script|foreignObject|\bon\w+\s*=|href\s*=|url\s*\(|<!DOCTYPE|<!ENTITY)/i.test(
        bytes.toString("utf8"),
      )
    )
      return NextResponse.json(
        { error: "SVG contains unsafe or external content." },
        { status: 400 },
      );
    const image = sharp(bytes, {
      limitInputPixels: 40_000_000,
      animated: false,
    });
    const metadata = await image.metadata();
    const formatMap: Record<string, string[]> = {
      "image/png": ["png"],
      "image/jpeg": ["jpeg"],
      "image/webp": ["webp"],
      "image/avif": ["heif", "avif"],
      "image/svg+xml": ["svg"],
    };
    if (!metadata.format || !formatMap[file.type].includes(metadata.format))
      return NextResponse.json(
        { error: "File content does not match its type." },
        { status: 400 },
      );
    const { data, info } = await image
      .rotate()
      .resize({
        width: 2400,
        height: 2400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 85 })
      .toBuffer({ resolveWithObject: true });
    const id = randomUUID();
    const path = `${id}.webp`;
    const service = serviceClient();
    const upload = await service.storage
      .from("website-media")
      .upload(path, data, { contentType: "image/webp", upsert: false });
    if (upload.error) throw upload.error;
    const asset = {
      id,
      path,
      mime: "image/webp",
      width: info.width,
      height: info.height,
      alt: "",
      original_name: file.name.slice(0, 200),
    };
    const insert = await admin.client.from("media_assets").insert(asset);
    if (insert.error) {
      await service.storage.from("website-media").remove([path]);
      throw insert.error;
    }
    return NextResponse.json({ asset: { ...asset, url: `/media/${id}` } });
  } catch {
    return NextResponse.json(
      { error: "The image could not be processed or stored." },
      { status: 400 },
    );
  }
}
