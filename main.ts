#!/usr/bin/env node
// news-image-20261127 v3 entrypoint — "WHY IT MATTERS" build.
// Job: prove entry.png is a complete, deterministic 1024x1024 PNG for
// Friday 27 November 2026, then place it in MAKEFUN_OUTPUT_DIR next to a
// small entry.json sidecar. Third structure in this series: a table of
// named checks run in order over a shared context object (v1 used a
// validator class; v2 used a flat procedural sequence with CRC-32).
// Integrity here uses Adler-32 (not CRC-32) plus SHA-256.

import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const REPO = import.meta.dirname;
const SOURCE = join(REPO, "entry.png");
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || join(REPO, "out");

const EXPECTED = {
  width: 1024,
  height: 1024,
  stories: 35,
  day: "2026-11-27",
  device: "why-it-matters",
};

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function fail(step, detail) {
  throw new Error("v3 " + step + " failed: " + detail);
}

function adler32(buf) {
  let a = 1, b = 0;
  for (let i = 0; i < buf.length; i++) {
    a = (a + buf[i]) % 65521;
    b = (b + a) % 65521;
  }
  return (b << 16) | a;
}

function sha256hex(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

const checks = [
  {
    name: "source-present",
    run(ctx) {
      if (!existsSync(SOURCE)) fail("source-present", SOURCE + " missing");
      ctx.bytes = readFileSync(SOURCE);
      if (ctx.bytes.length >= 1048576) {
        fail("source-present", "entry.png " + ctx.bytes.length + " bytes, over 1 MiB");
      }
    },
  },
  {
    name: "png-signature",
    run(ctx) {
      if (!ctx.bytes.subarray(0, 8).equals(PNG_SIG)) {
        fail("png-signature", "first 8 bytes are not the PNG signature");
      }
    },
  },
  {
    name: "ihdr-dimensions",
    run(ctx) {
      const type = ctx.bytes.toString("ascii", 12, 16);
      if (type !== "IHDR") fail("ihdr-dimensions", "first chunk is " + type + ", not IHDR");
      ctx.width = ctx.bytes.readUInt32BE(16);
      ctx.height = ctx.bytes.readUInt32BE(20);
      if (ctx.width !== EXPECTED.width || ctx.height !== EXPECTED.height) {
        fail("ihdr-dimensions", ctx.width + "x" + ctx.height + ", expected 1024x1024");
      }
    },
  },
  {
    name: "chunk-walk",
    run(ctx) {
      // Walk every chunk; each length must stay inside the buffer, and the
      // last chunk must be IEND exactly at the end (no trailing junk).
      let pos = 8;
      let seen = 0;
      while (pos + 8 <= ctx.bytes.length) {
        const len = ctx.bytes.readUInt32BE(pos);
        const type = ctx.bytes.toString("ascii", pos + 4, pos + 8);
        if (pos + 12 + len > ctx.bytes.length) {
          fail("chunk-walk", "chunk " + type + " claims " + len + " bytes past EOF");
        }
        pos += 12 + len;
        seen++;
        if (type === "IEND") break;
      }
      if (pos !== ctx.bytes.length) {
        fail("chunk-walk", "walk ended at " + pos + " of " + ctx.bytes.length + " bytes");
      }
      ctx.chunks = seen;
    },
  },
  {
    name: "copy-and-verify",
    run(ctx) {
      ctx.sha256 = sha256hex(ctx.bytes);
      ctx.adler = adler32(ctx.bytes);
      mkdirSync(OUT_DIR, { recursive: true });
      const dest = join(OUT_DIR, "entry.png");
      copyFileSync(SOURCE, dest);
      const back = readFileSync(dest);
      if (!back.equals(ctx.bytes)) fail("copy-and-verify", "copied file differs from source");
      if (sha256hex(back) !== ctx.sha256 || adler32(back) !== ctx.adler) {
        fail("copy-and-verify", "hash mismatch after copy");
      }
    },
  },
  {
    name: "sidecar",
    run(ctx) {
      const sidecar = {
        bounty: "news-image-20261127",
        version: 3,
        day: EXPECTED.day,
        stories: EXPECTED.stories,
        device: EXPECTED.device,
        width: ctx.width,
        height: ctx.height,
        chunks: ctx.chunks,
        bytes: ctx.bytes.length,
        sha256: ctx.sha256,
        adler32: ctx.adler,
      };
      writeFileSync(join(OUT_DIR, "entry.json"), JSON.stringify(sidecar, null, 2) + "\n");
      ctx.sidecar = sidecar;
    },
  },
  {
    name: "output-inventory",
    run(ctx) {
      // Second-pass addition: re-read the sidecar from disk and confirm the
      // output dir holds exactly the two files this entrypoint produces.
      const listed = readdirSync(OUT_DIR).sort();
      if (listed.join(",") !== "entry.json,entry.png") {
        fail("output-inventory", "unexpected output contents: " + listed.join(","));
      }
      const onDisk = JSON.parse(readFileSync(join(OUT_DIR, "entry.json"), "utf8"));
      if (onDisk.bytes !== ctx.bytes.length || onDisk.sha256 !== ctx.sha256) {
        fail("output-inventory", "sidecar on disk does not match the verified image");
      }
    },
  },
];

const ctx = {};
for (const step of checks) step.run(ctx);

console.log("v3 OK: entry.png %dx%d, %d bytes, %d chunks",
  ctx.width, ctx.height, ctx.bytes.length, ctx.chunks);
console.log("v3 sha256: %s", ctx.sha256);
console.log("v3 adler32: %s", ctx.adler.toString(16));
console.log("v3 sidecar: %s", JSON.stringify(ctx.sidecar));
