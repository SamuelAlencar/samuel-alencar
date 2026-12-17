import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { limits } from "../assistant/server/config.ts";
import {
	rpc,
	questionsDirectory,
	saveTxt,
	renderQuestion,
	pruneLocal,
	type QuestionRow,
} from "../assistant/server/storage.ts";
const dir = await questionsDirectory();
await pruneLocal(dir);
if (process.argv[2] === "export") {
	let cursor: string | null = null,
		count = 0;
	for (;;) {
		const rows: QuestionRow[] = await rpc("export", {
			after_id: cursor,
			retention_days: limits.retention,
		});
		for (const row of rows) {
			if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(row.id))
				throw new Error("ID inválido");
			const file = row.id + ".txt";
			let answer: string | undefined;
			try {
				answer = (await readFile(path.join(dir, file), "utf8"))
					.split("RESPOSTA DO SAMUEL:\n")[1]
					?.trim();
			} catch (e) {
				if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
			}
			await saveTxt(dir, file, renderQuestion(row, answer));
			cursor = row.id;
			count++;
		}
		if (rows.length < 200) break;
	}
	console.log("Dúvidas exportadas:", count);
} else {
	const files = (await readdir(dir)).filter((f) => f.endsWith(".txt"));
	let occurrences = 0;
	for (const f of files)
		occurrences += Number(
			(await readFile(path.join(dir, f), "utf8")).match(
				/^Quantidade de ocorrências: (\d+)/m,
			)?.[1] ?? 0,
		);
	console.log({ arquivos: files.length, ocorrencias: occurrences });
}
