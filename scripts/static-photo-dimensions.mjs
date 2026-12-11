import { readdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const directory = new URL("../public/photos/", import.meta.url);
const target = new URL("../shared/static-photo-dimensions.json", import.meta.url);
const names = (await readdir(directory)).filter(name => /^p\d{3}\.jpg$/.test(name)).sort();
const entries = await Promise.all(names.map(async name => {
  const { autoOrient } = await sharp(await readFile(new URL(name, directory))).metadata();
  return [`static:/photos/${name}`, { width: autoOrient.width, height: autoOrient.height }];
}));
const output = JSON.stringify(Object.fromEntries(entries), null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (await readFile(target, "utf8") !== output) throw new Error("Static photo dimensions are out of date.");
} else {
  await writeFile(target, output);
}
console.log(`${names.length} original photo dimensions verified`);
