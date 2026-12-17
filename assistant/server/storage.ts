import { createHash, randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import {
	mkdir,
	readFile,
	readdir,
	rename,
	rmdir,
	unlink,
	writeFile,
} from "node:fs/promises";
import path from "node:path";
import { limits, live } from "./config.ts";

export type Bucket = { key: string; limit: number; seconds: number };
export type QuestionRow = {
	id: string;
	question: string;
	category: string;
	first_seen: string;
	last_seen: string;
	occurrences: number;
};
export type Gap = { question: string; category: string; key: string };
export async function rpc<T>(
	name: string,
	params: Record<string, unknown>,
): Promise<T> {
	const url = process.env.ASSISTANT_SUPABASE_URL,
		key = process.env.ASSISTANT_SUPABASE_SECRET;
	if (!url || !key) throw new Error("Armazenamento indisponível");
	const client = createClient(url, key, {
		auth: { persistSession: false, autoRefreshToken: false },
	});
	const { data, error } = await client
		.rpc("assistant_" + name, params)
		.abortSignal(AbortSignal.timeout(4500));
	if (error) throw new Error("Armazenamento indisponível");
	return data as T;
}
const counters = new Map<string, { n: number; until: number }>(),
	leases = new Map<string, number>();
export async function admit(buckets: Bucket[], lease: string | null = null) {
	if (live)
		return rpc<boolean>("admit", {
			buckets,
			lease_id: lease,
			concurrency_limit: limits.concurrency,
		});
	const now = Date.now();
	for (const [k, v] of counters) if (v.until <= now) counters.delete(k);
	for (const [k, v] of leases) if (v <= now) leases.delete(k);
	if (
		(lease && leases.size >= limits.concurrency) ||
		buckets.some((b) => (counters.get(b.key)?.n ?? 0) >= b.limit)
	)
		return false;
	for (const b of buckets) {
		const c = counters.get(b.key) ?? { n: 0, until: now + b.seconds * 1000 };
		c.n++;
		counters.set(b.key, c);
	}
	if (lease) leases.set(lease, now + 45000);
	return true;
}
export async function release(id: string) {
	if (live) await rpc("release", { lease_id: id });
	else leases.delete(id);
}
export function renderQuestion(
	r: QuestionRow,
	answer = "[Pendente de preenchimento]",
) {
	const date = new Date(r.first_seen);
	return [
		"ID: " + r.id,
		"Data: " +
			date.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }),
		"Hora: " +
			date.toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo" }),
		"Categoria: " + r.category,
		"Status: PENDENTE",
		"Quantidade de ocorrências: " + r.occurrences,
		"Primeira ocorrência: " + r.first_seen,
		"Última ocorrência: " + r.last_seen,
		"",
		"PERGUNTA:",
		r.question,
		"",
		"MOTIVO:",
		"Informação insuficiente na base de conhecimento.",
		"",
		"RESPOSTA DO SAMUEL:",
		answer,
		"",
	].join("\n");
}
export async function questionsDirectory(root = process.cwd()) {
	const names = await readdir(/*turbopackIgnore: true*/ root, { withFileTypes: true });
	const base = names.find((d) => d.name.toLowerCase() === "docs");
	if (base && !base.isDirectory()) throw new Error("Diretório inválido");
	const dir = path.join(root, base?.name ?? "docs", "duvidas");
	await mkdir(dir, { recursive: true, mode: 0o700 });
	return dir;
}
export async function saveTxt(dir: string, name: string, content: string) {
	const temp = path.join(dir, randomUUID() + ".tmp");
	await writeFile(temp, content, { mode: 0o600, flag: "wx" });
	await rename(temp, path.join(dir, name));
}
export async function saveGap(gap: Gap, root = process.cwd()) {
	const fingerprint = createHash("sha256").update(gap.key).digest("hex");
	if (live) {
		await rpc("record", {
			fp: fingerprint,
			cat: gap.category,
			q: gap.question,
			retention_days: limits.retention,
		});
		return;
	}
	const dir = await questionsDirectory(root),
		lock = path.join(dir, fingerprint + ".lock");
	for (let n = 0; ; n++) {
		try {
			await mkdir(lock);
			break;
		} catch (e) {
			if ((e as NodeJS.ErrnoException).code !== "EEXIST" || n >= 100) throw e;
			await new Promise((r) => setTimeout(r, 20));
		}
	}
	try {
		const now = new Date().toISOString();
		const file = fingerprint + ".txt";
		let prior = "";
		try {
			prior = await readFile(path.join(dir, file), "utf8");
		} catch (e) {
			if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
		}
		if (
			Date.parse(prior.match(/^Última ocorrência: (.+)$/m)?.[1] ?? "") <
			Date.now() - limits.retention * 86400000
		)
			prior = "";
		const row = {
			id: prior.match(/^ID: (.+)$/m)?.[1] ?? randomUUID(),
			question: gap.question,
			category: gap.category,
			first_seen: prior.match(/^Primeira ocorrência: (.+)$/m)?.[1] ?? now,
			last_seen: now,
			occurrences:
				1 + Number(prior.match(/^Quantidade de ocorrências: (\d+)/m)?.[1] ?? 0),
		};
		await saveTxt(
			dir,
			file,
			renderQuestion(
				row,
				prior.split("RESPOSTA DO SAMUEL:\n")[1]?.trim() || undefined,
			),
		);
	} finally {
		await rmdir(lock);
	}
}
export async function pruneLocal(dir: string) {
	for (const name of await readdir(dir)) {
		if (!/^(?:[\da-f]{64}|[\da-f-]{36})\.txt$/.test(name)) continue;
		const file = path.join(dir, name),
			text = await readFile(file, "utf8");
		if (
			Date.parse(text.match(/^Última ocorrência: (.+)$/m)?.[1] ?? "") <
			Date.now() - limits.retention * 86400000
		)
			await unlink(file);
	}
}
