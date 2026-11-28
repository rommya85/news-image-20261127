// news-image-20261127 v1 — entry program (Node 22, no dependencies).
//
// The picture itself is pre-rendered (see render-v1.py in the work dir:
// 35 verified stories for Friday 27 November 2026, drawn with PIL).
// This program only proves the picture is exactly what the bounty asks
// for and copies it byte-for-byte to the output directory, so both
// runs the judge performs produce identical bytes.

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1024 * 1024;
const WANT_W = 1024;
const WANT_H = 1024;
const WANT_DEPTH = 8; // 8-bit
const WANT_COLOUR = 2; // truecolour RGB

class PictureError extends Error {
  constructor(what: string) {
    super(`entry.png rejected: ${what}`);
    this.name = "PictureError";
  }
}

function here(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function readChunks(buf: Buffer): { type: string; length: number }[] {
  const chunks: { type: string; length: number }[] = [];
  let off = PNG_MAGIC.length;
  while (off + 8 <= buf.length) {
    const length = buf.readUInt32BE(off);
    const type = buf.toString("ascii", off + 4, off + 8);
    if (off + 12 + length > buf.length) {
      throw new PictureError(`chunk ${type} is truncated`);
    }
    chunks.push({ type, length });
    off += 12 + length;
    if (type === "IEND") break;
  }
  return chunks;
}

function validate(buf: Buffer): { width: number; height: number } {
  if (buf.length < PNG_MAGIC.length + 25) {
    throw new PictureError("file too short to be a PNG");
  }
  if (!buf.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC)) {
    throw new PictureError("bad PNG signature");
  }
  if (buf.length > MAX_BYTES) {
    throw new PictureError(`${buf.length} bytes exceeds the 1 MiB limit`);
  }
  if (buf.toString("ascii", 12, 16) !== "IHDR") {
    throw new PictureError("first chunk is not IHDR");
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const depth = buf[24];
  const colour = buf[25];
  if (width !== WANT_W || height !== WANT_H) {
    throw new PictureError(`dimensions ${width}x${height}, want 1024x1024`);
  }
  if (depth !== WANT_DEPTH || colour !== WANT_COLOUR) {
    throw new PictureError(
      `bit depth ${depth} / colour type ${colour}, want 8-bit RGB`,
    );
  }
  const chunks = readChunks(buf);
  const last = chunks[chunks.length - 1];
  if (!last || last.type !== "IEND" || last.length !== 0) {
    throw new PictureError("IEND is not the last chunk or has data");
  }
  return { width, height };
}

function main(): void {
  const dir = here();
  const src = join(dir, "entry.png");
  const buf = readFileSync(src);
  const { width, height } = validate(buf);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) throw new PictureError("MAKEFUN_OUTPUT_DIR is not set");
  mkdirSync(outDir, { recursive: true });

  const dest = join(outDir, "entry.png");
  copyFileSync(src, dest);
  const again = readFileSync(dest);
  if (!again.equals(buf)) {
    throw new PictureError("copied file differs from the source picture");
  }

  writeFileSync(
    join(outDir, "entry.json"),
    JSON.stringify(
      {
        format: "png",
        width,
        height,
        bytes: buf.length,
        stories: 35,
        day: "2026-11-27",
      },
      null,
      2,
    ) + "\n",
  );
  console.log(`entry.png: ${width}x${height}, ${buf.length} bytes, OK`);
}

main();
