import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import type { Fact } from "./facts.ts";
let saved: { version: number; facts: Fact[] } | undefined;
export async function knowledge() {
	const index = path.join(process.cwd(), ".assistant", "index.json");
	const { mtimeMs } = await stat(index);
	if (saved?.version !== mtimeMs)
		saved = {
			version: mtimeMs,
			facts: JSON.parse(await readFile(index, "utf8")),
		};
	return saved;
}
