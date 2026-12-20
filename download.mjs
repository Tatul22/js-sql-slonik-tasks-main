import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const urls = [
  "https://get.enterprisedb.com/postgresql/postgresql-16.4-1-windows-x64-binaries.zip",
  "https://get.enterprisedb.com/postgresql/postgresql-16.3-1-windows-x64-binaries.zip",
  "https://get.enterprisedb.com/postgresql/postgresql-16.2-1-windows-x64-binaries.zip",
];

const out = process.argv[2];

for (const url of urls) {
  try {
    console.log("trying", url);
    const res = await fetch(url, { redirect: "follow" });
    if (!res.ok) {
      console.log("http status", res.status);
      continue;
    }
    await pipeline(Readable.fromWeb(res.body), createWriteStream(out));
    console.log("DOWNLOAD_OK", url);
    process.exit(0);
  } catch (err) {
    console.log("err", err.message);
  }
}

console.log("ALL_FAILED");
process.exit(1);
