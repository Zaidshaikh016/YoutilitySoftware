import "server-only";
import { fromBuffer } from "yauzl";
import { validateCvMetadata } from "../schemas";
export async function validateCv(file: File) {
  const error = validateCvMetadata(file);
  if (error) throw new Error(error);
  const bytes = Buffer.from(await file.arrayBuffer());
  if (file.type === "application/pdf") {
    if (
      bytes.subarray(0, 5).toString() !== "%PDF-" ||
      !bytes.subarray(-2048).toString().includes("%%EOF")
    )
      throw new Error("Invalid PDF");
    return bytes;
  }
  await new Promise<void>((resolve, reject) => {
    fromBuffer(
      bytes,
      { lazyEntries: true, validateEntrySizes: true },
      (error, zip) => {
        if (error || !zip) {
          reject(new Error("Invalid DOCX"));
          return;
        }
        let count = 0,
          size = 0;
        const names = new Set<string>();
        zip.on("error", reject);
        zip.on("entry", (entry) => {
          count++;
          size += entry.uncompressedSize;
          if (
            count > 1000 ||
            size > 25 * 1024 * 1024 ||
            entry.generalPurposeBitFlag & 1 ||
            entry.fileName.includes("..") ||
            /vbaProject\.bin/i.test(entry.fileName)
          ) {
            zip.close();
            reject(new Error("Unsafe DOCX archive"));
            return;
          }
          names.add(entry.fileName);
          zip.readEntry();
        });
        zip.on("end", () => {
          if (
            !names.has("[Content_Types].xml") ||
            !names.has("word/document.xml")
          )
            reject(new Error("Invalid DOCX structure"));
          else resolve();
        });
        zip.readEntry();
      },
    );
  });
  return bytes;
}
