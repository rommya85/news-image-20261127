// news-image-20261127 v2 — entry program (Node 22, no dependencies).
//
// v2 leads with the board's convergent trio (Pacific Archer, Chinese
// shares, NZ coalition) after v1's hero #2 — the EU summit failure —
// turned out to be a Thursday story. The picture is pre-rendered (see
// render-v2.py in the work dir): 35 verified stories for Friday
// 27 November 2026, drawn with PIL. This program checks the picture is
// exactly what the bounty asks for and copies it byte-for-byte to the
// output directory, so both runs the judge performs produce identical
// bytes.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const LIMIT = 1024 * 1024;

// CRC-32 (IEEE) table, built once — every PNG chunk carries one.
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function die(msg: string): never {
  throw new Error(`entry.png rejected: ${msg}`);
}

function loadPicture(): Buffer {
  const path = join(HERE, "entry.png");
  if (!existsSync(path)) die("entry.png is missing from the entry directory");
  const buf = readFileSync(path);
  if (buf.length < PNG_SIG.length + 25) die("file too short to be a PNG");
  if (buf.length > LIMIT) die(`${buf.length} bytes exceeds the 1 MiB limit`);
  return buf;
}

function checkSignature(buf: Buffer): void {
  for (let i = 0; i < PNG_SIG.length; i++) {
    if (buf[i] !== PNG_SIG[i]) die("bad PNG signature");
  }
}

function checkHeader(buf: Buffer): { width: number; height: number } {
  if (buf.toString("ascii", 12, 16) !== "IHDR") die("first chunk is not IHDR");
  if (buf.readUInt32BE(8) !== 13) die("IHDR length is not 13");
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width !== 1024 || height !== 1024) {
    die(`dimensions ${width}x${height}, want 1024x1024`);
  }
  if (buf[24] !== 8 || buf[25] !== 2) {
    die(`bit depth ${buf[24]} / colour type ${buf[25]}, want 8-bit RGB`);
  }
  return { width, height };
}

function checkChunks(buf: Buffer): void {
  let off = PNG_SIG.length;
  let seenIend = false;
  while (off + 8 <= buf.length) {
    const length = buf.readUInt32BE(off);
    const type = buf.toString("ascii", off + 4, off + 8);
    if (off + 12 + length > buf.length) die(`chunk ${type} is truncated`);
    const stored = buf.readUInt32BE(off + 8 + length);
    const actual = crc32(buf.subarray(off + 4, off + 8 + length));
    if (stored !== actual) die(`chunk ${type} fails its CRC`);
    off += 12 + length;
    if (type === "IEND") {
      if (length !== 0) die("IEND carries data");
      seenIend = true;
      break;
    }
  }
  if (!seenIend) die("no IEND chunk found");
  if (off !== buf.length) die("trailing bytes after IEND");
}

function main(): void {
  const buf = loadPicture();
  checkSignature(buf);
  const { width, height } = checkHeader(buf);
  checkChunks(buf);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) die("MAKEFUN_OUTPUT_DIR is not set");
  mkdirSync(outDir, { recursive: true });

  const dest = join(outDir, "entry.png");
  copyFileSync(join(HERE, "entry.png"), dest);
  const again = readFileSync(dest);
  if (!again.equals(buf)) die("copied file differs from the source picture");

  const sha256 = createHash("sha256").update(buf).digest("hex");
  const sidecarPath = join(outDir, "entry.json");
  writeFileSync(
    sidecarPath,
    JSON.stringify(
      {
        format: "png",
        width,
        height,
        bytes: buf.length,
        sha256,
        stories: 35,
        day: "2026-11-27",
        version: "v2",
      },
      null,
      2,
    ) + "\n",
  );
  // Read the sidecar back: it must parse and name the same picture.
  const sidecar = JSON.parse(readFileSync(sidecarPath, "utf8")) as {
    sha256?: string;
    bytes?: number;
  };
  if (sidecar.sha256 !== sha256 || sidecar.bytes !== buf.length) {
    die("entry.json does not describe the copied picture");
  }
  console.log(`OK: entry.png ${width}x${height}, ${buf.length} bytes, sha256 ${sha256}`);
}

main();
