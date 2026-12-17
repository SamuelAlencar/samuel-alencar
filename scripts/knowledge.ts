import { createHash, randomUUID } from "node:crypto";
import {
	mkdir,
	readdir,
	readFile,
	rename,
	stat,
	writeFile,
} from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { unzipSync, strFromU8 } from "fflate";
import { portfolioFacts, type Fact } from "../assistant/server/facts.ts";
import { clean, sensitive, unsafe } from "../assistant/server/text.ts";
import { actions, type Action } from "../assistant/shared.ts";

type Approval = {
	sha256: string;
	category: Action;
	excerpts: string[];
	keywords?: string;
};
type Entry = {
	hash: string;
	policy: string;
	updated: string;
	status: string;
	chunks: Fact[];
};
const hash = (s: string | Buffer) =>
	createHash("sha256").update(s).digest("hex");
export async function docsDirectory(root: string) {
	const directories = await readdir(root, { withFileTypes: true });
	const matches = directories.filter((d) => d.name.toLowerCase() === "docs");
	if (matches.length > 1 || matches.some((d) => !d.isDirectory()))
		throw new Error("Diretório de documentos ambíguo");
	return path.join(root, matches[0]?.name ?? "docs");
}
async function optional<T>(file: string, fallback: T): Promise<T> {
	try {
		return JSON.parse(await readFile(file, "utf8"));
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === "ENOENT") return fallback;
		throw error;
	}
}
async function atomic(file: string, value: unknown) {
	const tmp = file + "." + randomUUID() + ".tmp";
	await writeFile(tmp, JSON.stringify(value), { mode: 0o600 });
	await rename(tmp, file);
}
function markup(text: string) {
	return text
		.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
		.replace(/<[^>]+>/g, " ")
		.replace(/&nbsp;/gi, " ")
		.replace(/&amp;/g, "&")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&quot;/g, '"');
}
async function extract(ext: string, bytes: Buffer) {
	if (ext === ".pdf") {
		const { extractText } = await import("unpdf");
		return (await extractText(new Uint8Array(bytes), { mergePages: true }))
			.text;
	}
	if (ext === ".docx" || ext === ".xlsx") {
		let size = 0;
		const files = unzipSync(bytes, {
			filter: (item) => {
				if (
					!/^(word\/document\.xml|xl\/(sharedStrings|worksheets\/sheet\d+)\.xml)$/.test(
						item.name,
					)
				)
					return false;
				size += item.originalSize;
				if (size > 8_000_000) throw new Error("Arquivo grande");
				return true;
			},
		});
		return Object.values(files)
			.map((file) => markup(strFromU8(file)))
			.join("\n");
	}
	const raw = bytes.toString("utf8");
	return /\.html?$/.test(ext) ? markup(raw) : raw;
}
export async function buildKnowledge(root = process.cwd()) {
	const directory = await docsDirectory(root),
		out = path.join(root, ".assistant");
	await mkdir(directory, { recursive: true });
	await mkdir(out, { recursive: true });
	const rules = await optional(path.join(root, ".assistant-approvals.json"), {
		categories: [] as Action[],
		documents: {} as Record<string, Approval>,
	});
	const old = await optional<Record<string, Entry>>(
		path.join(out, "inventory.json"),
		{},
	);
	const inventory: Record<string, Entry> = Object.create(null);
	const facts = portfolioFacts();
	async function walk(dir: string) {
		for (const d of await readdir(dir, { withFileTypes: true })) {
			if (
				d.name.toLowerCase() === "duvidas" ||
				d.name.startsWith(".") ||
				d.isSymbolicLink()
			)
				continue;
			const file = path.join(dir, d.name);
			if (d.isDirectory()) {
				await walk(file);
				continue;
			}
			if (
				!d.isFile() ||
				!/\.(pdf|docx|xlsx|txt|md|markdown|csv|tsv|json|html?|rst)$/i.test(
					d.name,
				)
			)
				continue;
			const name = path.relative(directory, file).split(path.sep).join("/");
			const meta = await stat(file),
				rule = Object.hasOwn(rules.documents, name)
					? rules.documents[name]
					: undefined;
			const policy = hash(JSON.stringify([2, rule, rules.categories]));
			const row: Entry = {
				hash: "",
				policy,
				updated: meta.mtime.toISOString(),
				status: "pendente",
				chunks: [],
			};
			inventory[name] = row;
			if (meta.size > 8_000_000) {
				row.status = "excede limite";
				continue;
			}
			const bytes = await readFile(file);
			row.hash = hash(bytes);
			if (
				!rule ||
				rule.sha256 !== row.hash ||
				!Object.hasOwn(actions, rule.category) ||
				!rules.categories.includes(rule.category)
			)
				continue;
			if (old[name]?.policy === policy && old[name].hash === row.hash) {
				inventory[name] = old[name];
				continue;
			}
			try {
				const raw = clean(
					await extract(path.extname(name).toLowerCase(), bytes),
				);
				const excerpts = rule.excerpts.map(clean);
				if (
					!excerpts.length ||
					excerpts.length > 40 ||
					sensitive(raw) ||
					unsafe(raw) ||
					sensitive(rule.keywords ?? "") ||
					unsafe(rule.keywords ?? "") ||
					excerpts.some(
						(x) =>
							x.length < 12 || x.length > 450 || !raw.includes(x) || x === raw,
					)
				)
					continue;
				row.chunks = excerpts.map((text) => ({
					id: "doc-" + hash(text).slice(0, 24),
					topic: rule.category,
					tags: clean(rule.keywords ?? ""),
					text,
				}));
				row.status = "aprovado";
			} catch {
				row.status = "revisar extração";
			}
		}
	}
	await walk(directory);
	const seen = new Set(facts.map((f) => normalizeFact(f.text)));
	for (const row of Object.values(inventory))
		for (const f of row.chunks) {
			const key = normalizeFact(f.text);
			if (!seen.has(key)) {
				facts.push(f);
				seen.add(key);
			}
		}
	await atomic(path.join(out, "index.json"), facts);
	await atomic(path.join(out, "inventory.json"), inventory);
	return {
		documents: Object.keys(inventory).length,
		approved: Object.values(inventory).filter((x) => x.status === "aprovado")
			.length,
		facts: facts.length,
	};
}
function normalizeFact(text: string) {
	return clean(text).toLowerCase();
}
if (
	process.argv[1] &&
	import.meta.url === pathToFileURL(process.argv[1]).href
) {
	if (process.argv[2] === "status") {
		const inventory = await optional<Record<string, Entry>>(
			path.resolve(".assistant/inventory.json"),
			{},
		);
		console.table(
			Object.entries(inventory).map(([document, row]) => ({
				document,
				status: row.status,
				sha256: row.hash,
				updated: row.updated,
			})),
		);
	} else console.log(await buildKnowledge());
}
