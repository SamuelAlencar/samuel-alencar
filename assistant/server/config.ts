function limit(name: string, fallback: number, max: number) {
	const raw = process.env["ASSISTANT_" + name];
	const n = raw === undefined || raw === "" ? fallback : Number(raw);
	if (!Number.isSafeInteger(n) || n < 0 || n > max)
		throw new Error("Configuração inválida");
	return n;
}
export const limits = {
	chars: limit("QUESTION_CHARS", 1000, 1000),
	minute: limit("PER_MINUTE", 10, 100),
	hour: limit("PER_HOUR", 50, 500),
	network: limit("NETWORK_HOUR", 250, 5000),
	concurrency: limit("CONCURRENT", 8, 100),
	tokens: limit("OUTPUT_TOKENS", 800, 800),
	daily: limit("DAILY_MODEL_CALLS", 0, 100000),
	questions: limit("UNANSWERED_DAY", 5, 100),
	timeout: limit("TIMEOUT_MS", 30000, 30000),
	retention: limit("RETENTION_DAYS", 90, 365),
};
export const live =
	process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
