import type { NextApiRequest, NextApiResponse } from "next";
import {
	createHmac,
	randomBytes,
	randomUUID,
	timingSafeEqual,
} from "node:crypto";
import { limits, live } from "../../assistant/server/config";
import { admit, release, saveGap } from "../../assistant/server/storage";
import { knowledge } from "../../assistant/server/knowledge";
import {
	retrieve,
	anonymousQuestion,
	inScope,
	asksBirthplace,
} from "../../assistant/server/retrieval";
import {
	unsafe,
	sensitive,
	clean,
	normalize,
	terms,
} from "../../assistant/server/text";
import { selectEvidence } from "../../assistant/server/provider";
import type { Action } from "../../assistant/shared";
import { suggestions } from "../../assistant/shared";
const frequent=new Map<string,ReturnType<typeof retrieve>>();
let cacheVersion=-1;

export const config = { api: { bodyParser: { sizeLimit: "8kb" } } };
const localKey = randomBytes(32).toString("hex");
function sign(value: string) {
	const key = process.env.ASSISTANT_SECRET || (!live && localKey);
	if (!key || key.length < 32) throw new Error("Chave ausente");
	return createHmac("sha256", key).update(value).digest("base64url");
}
function verify(value: string, signature: string) {
	const mac = sign(value);
	return (
		signature.length === mac.length &&
		/^[\w-]+$/.test(signature) &&
		timingSafeEqual(Buffer.from(mac), Buffer.from(signature))
	);
}
export default async function handler(
	req: NextApiRequest,
	res: NextApiResponse,
) {
	res.setHeader("Cache-Control", "private, no-store");
	if (req.method !== "POST") {
		res.setHeader("Allow", "POST");
		return res.status(405).end();
	}
	const origin = req.headers.origin;
	const allowed =
		process.env.ASSISTANT_ORIGIN || (!live ? "http://" + req.headers.host : "");
	if (
		!origin ||
		origin !== allowed ||
		!req.headers["content-type"]?.startsWith("application/json")
	)
		return res.status(403).end();
	const body = req.body;
	if (
		!body ||
		typeof body.question !== "string" ||
		body.question.length > limits.chars ||
		!body.question.trim() ||
		Object.keys(body).some((k) => !["question", "context"].includes(k)) ||
		(body.context !== undefined &&
			(typeof body.context !== "string" || body.context.length > 3000))
	)
		return res.status(400).end();
	const lease = randomUUID();
	let held = false;
	try {
		const [old = "", sig = ""] = (req.cookies.samuel_chat ?? "").split(".");
		const sid =
			/^[\da-f-]{36}$/.test(old) && verify(old, sig) ? old : randomUUID();
		res.setHeader(
			"Set-Cookie",
			"samuel_chat=" +
				sid +
				"." +
				sign(sid) +
				"; Path=/; HttpOnly; SameSite=Strict; Max-Age=3600" +
				(live ? "; Secure" : ""),
		);
		const network = sign(
			String(
				process.env.VERCEL === "1"
					? (req.headers["x-vercel-forwarded-for"] ?? "unknown")
					: req.socket.remoteAddress,
			),
		);
		held = await admit(
			[
				{ key: "m" + sid, limit: limits.minute, seconds: 60 },
				{ key: "h" + sid, limit: limits.hour, seconds: 3600 },
				{ key: "ip" + network, limit: limits.network, seconds: 3600 },
			],
			lease,
		);
		if (!held)
			return res
				.status(429)
				.json({ error: "Aguarde um pouco antes de perguntar novamente." });
		const [payload = "", mac = ""] = (body.context ?? "").split(".");
		const history: string[] =
			payload && verify(sid + payload, mac)
				? JSON.parse(Buffer.from(payload, "base64url").toString()).slice(-10)
				: [];
		const question = clean(body.question),
			normalized = normalize(question);
		if (sensitive(question) || unsafe(question) || /(.)\1{9}/u.test(question))
			return res.json({
				text: "Posso ajudar com informações profissionais públicas sobre o Samuel.",
				actions: ["sobre"],
				status: "answered",
			});
		if (
			/^(oi|ola|bom dia|boa tarde|boa noite|obrigad[oa]|valeu|hello)$/.test(
				normalized,
			)
		)
			return res.json({
				text: "Olá! 😊 Quer conhecer a trajetória do Samuel ou explorar algum projeto?",
				actions: ["sobre", "projetos"],
				status: "answered",
				context: body.context,
			});
		const { facts,version } = await knowledge();
		if(cacheVersion!==version){frequent.clear();cacheVersion=version;}
		const publicFaq=!history.length && suggestions.some(s=>normalize(s)===normalized);
		const cached=publicFaq?frequent.get(normalized):undefined;
		let found = cached ?? retrieve(question, facts, history);
		if (
			found.length > 1 && !cached &&
			process.env.ASSISTANT_MODEL_KEY &&
			process.env.ASSISTANT_MODEL &&
			limits.daily &&
			(await admit([{ key: "model-day", limit: limits.daily, seconds: 86400 }]))
		) {
			found = await selectEvidence(
				terms(question)
					.filter((t) =>
						found.some((f) => terms(f.tags + " " + f.text).includes(t)),
					)
					.join(" "),
				found,
				AbortSignal.timeout(limits.timeout),
			);
		}
		if (!found.length) {
			const related = inScope(question);
			if (
				related &&
				(await admit([
					{ key: "gap" + sid, limit: limits.questions, seconds: 86400 },
				]))
			)
				await saveGap(anonymousQuestion(question, facts));
			return res.json({
				text: asksBirthplace(question)
					? "Ainda não tenho uma informação confirmada sobre a cidade onde o Samuel nasceu."
					: related
					? "Ainda não tenho informações suficientes para responder com segurança. Você também pode falar diretamente com o Samuel."
					: "Minha especialidade é a trajetória do Samuel. Quer conhecer os projetos dele?",
				status: related ? "unknown" : "answered",
				actions: related ? ["contato"] : ["projetos"],
			});
		}
		const selected = found.slice(0, 2),
			topic = selected[0].topic;
		if(publicFaq)frequent.set(normalized,selected);
		const ids = [...history, ...selected.map((f) => f.id)].slice(-10);
		const next = Buffer.from(JSON.stringify(ids)).toString("base64url");
		const actions: Action[] =
			topic === "contato"
				? ["email", "whatsapp", "linkedin", "github"]
				: [...new Set(selected.map(f => f.topic))];
		return res.json({
			text: selected.map((f) => f.text).join("\n\n"),
			actions,
			status: "answered",
			context: next + "." + sign(sid + next),
		});
	} catch {
		return res
			.status(503)
			.json({ error: "A SAM.IA está temporariamente indisponível." });
	} finally {
		if (held) await release(lease).catch(() => undefined);
	}
}
