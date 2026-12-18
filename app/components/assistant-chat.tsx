"use client";
import { useEffect, useRef, useState } from "react";
import {
	actions,
	greeting,
	suggestions,
	type Answer,
	type Action,
} from "../../assistant/shared";
import { drawSamAvatar } from "./tunnel-lights";
import { profile } from "../data/portfolio";
import { sitePath } from "../lib/site-path";
import styles from "./assistant.module.css";
type Message = {
	id: string;
	role: "user" | "assistant";
	text: string;
	actions?: Action[];
};
const first: Message = { id: "intro", role: "assistant", text: greeting };
function href(action: Action) {
	const external = {
		email: "mailto:" + profile.email,
		linkedin: profile.linkedin,
		github: profile.github,
		instagram: "https://www.instagram.com/samuelnalencar/",
		facebook: "https://www.facebook.com/samuel.nascimento.311/",
		whatsapp: profile.whatsapp,
		cv: sitePath("/curriculo-samuel-alencar.pdf"),
	};
	return action in external
		? external[action as keyof typeof external]
		: "#" + action;
}
function ChatMessage({ item, hide }: { item: Message; hide: () => void }) {
	const [vote, setVote] = useState(0),
		[copied, setCopied] = useState(false);
	return (
		<article data-role={item.role}>
			<p>{item.text}</p>
			{item.actions?.map((a) => (
				<a key={a} href={href(a)} onClick={hide}>
					{actions[a]}
				</a>
			))}
			{item.role === "assistant" && item !== first && (
				<footer>
					<button
						type="button"
						onClick={() =>
							navigator.clipboard
								.writeText(item.text)
								.then(() => setCopied(true))
								.catch(() => setCopied(false))
						}
					>
						{copied ? "Copiado" : "Copiar"}
					</button>
					{[1, -1].map((v) => (
						<button
							type="button"
							key={v}
							aria-pressed={vote === v}
							aria-label={v === 1 ? "Resposta útil" : "Resposta pouco útil"}
							onClick={() => setVote(vote === v ? 0 : v)}
						>
							{v === 1 ? "↑" : "↓"}
						</button>
					))}
				</footer>
			)}
		</article>
	);
}
export default function Chat({
	open,
	hide,
	onMood,
}: {
	open: boolean;
	hide: (close: boolean) => void;
	onMood: (mood: import("../../assistant/shared").RobotMood) => void;
}) {
	const [messages, setMessages] = useState<Message[]>([first]),
		[draft, setDraft] = useState(""),
		[busy, setBusy] = useState(false),
		[error, setError] = useState("");
	const [offset, setOffset] = useState(() =>
		Math.floor(Math.random() * suggestions.length),
	);
	const input = useRef<HTMLTextAreaElement>(null),
		log = useRef<HTMLDivElement>(null),
		context = useRef(""),
		request = useRef<AbortController | null>(null);
	const [result,setResult]=useState<Answer["status"]|null>(null);
	useEffect(()=>{
		if(!open){onMood("idle");return;}
		if(busy){onMood("thinking");return;}
		if(error){onMood("error");return;}
		if(draft){onMood("listening");return;}
		if(!result){onMood("idle");return;}
		onMood(result==="unknown"?"confused":"speaking");
		const timer=setTimeout(()=>onMood(result==="unknown"?"idle":"happy"),1100);
		return ()=>clearTimeout(timer);
	},[open,busy,error,draft,result,onMood]);
	useEffect(() => () => request.current?.abort(), []);
	useEffect(() => {
		if (open) input.current?.focus({ preventScroll: true });
	}, [open]);
	useEffect(() => {
		if (open && (messages.length || busy) && log.current)
			log.current.scrollTop = log.current.scrollHeight;
	}, [messages, busy, open]);
	useEffect(() => {
		if (input.current && input.current.value === draft) {
			input.current.style.height = "auto";
			input.current.style.height =
				Math.min(96, input.current.scrollHeight) + "px";
		}
	}, [draft]);
	function reset() {
		setResult(null);
		request.current?.abort();
		request.current = null;
		context.current = "";
		setBusy(false);
		setMessages([first]);
		setError("");
		setDraft("");
		setOffset((offset + 3) % suggestions.length);
		input.current?.focus();
	}
	async function send(raw: string) {
		const question = raw.trim();
		if (!question || request.current) return;
		const ctrl = new AbortController();
		request.current = ctrl;
		setError("");
		setBusy(true);
		setDraft("");
		setMessages((m) => [
			...m,
			{ id: crypto.randomUUID(), role: "user", text: question },
		]);
		try {
			const r = await fetch(sitePath("/api/assistant"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ question, context: context.current }),
				signal: AbortSignal.any([ctrl.signal, AbortSignal.timeout(30000)]),
			});
			if (!r.ok)
				throw new Error(
					r.status === 429
						? "Muitas perguntas. Tente novamente em instantes."
						: "A SAM.IA está indisponível. Tente novamente.",
				);
			const answer: Answer & { context?: string } = await r.json();
			if (request.current !== ctrl) return;
			context.current = answer.context ?? "";
			setResult(answer.status);
			setMessages((m) => [
				...m,
				{
					id: crypto.randomUUID(),
					role: "assistant",
					text: answer.text,
					actions: answer.actions,
				},
			]);
		} catch (e) {
			if (!ctrl.signal.aborted) {
				setError(
					e instanceof Error && e.message.startsWith("Muitas")
						? e.message
						: "Não consegui responder agora. Tente novamente.",
				);
				setDraft(question);
			}
		} finally {
			if (request.current === ctrl) {
				request.current = null;
				setBusy(false);
			}
		}
	}
	return (
		<section
			hidden={!open}
			role="dialog"
			aria-label="SAM.IA, assistente virtual do Samuel"
			className={styles.chat}
			onKeyDown={(e) => {
				if (e.key === "Escape") {
					e.stopPropagation();
					hide(false);
				}
			}}
		>
			<header>
				<canvas ref={drawSamAvatar} width={120} height={100} className={styles.avatar} aria-hidden="true" />
				<strong>SAM.IA</strong>
				<button type="button" onClick={reset} aria-label="Nova conversa">
					↻
				</button>
				<button
					type="button"
					onClick={() => hide(false)}
					aria-label="Minimizar"
				>
					−
				</button>
				<button type="button" onClick={() => hide(true)} aria-label="Fechar">
					×
				</button>
			</header>
			<div ref={log} className={styles.log} role="log">
				{messages.map((m) => (
					<ChatMessage key={m.id} item={m} hide={() => hide(false)} />
				))}
				{busy && <p role="status">Consultando a base…</p>}
				{messages.length === 1 &&
					[0, 1, 2].map((i) => {
						const q = suggestions[(offset + i) % suggestions.length];
						return (
							<button
								type="button"
								className={styles.suggestion}
								key={q}
								onClick={() => send(q)}
							>
								{q}
							</button>
						);
					})}
			</div>
			{error && <p role="alert">{error}</p>}
			<form
				onSubmit={(e) => {
					e.preventDefault();
					void send(draft);
				}}
			>
				<textarea
					ref={input}
					rows={1}
					aria-label="Sua pergunta"
					placeholder="Pergunte sobre o Samuel…"
					maxLength={1000}
					value={draft}
					onChange={(e) => setDraft(e.target.value)}
					onKeyDown={(e) => {
						if (
							e.key === "Enter" &&
							!e.shiftKey &&
							!e.nativeEvent.isComposing
						) {
							e.preventDefault();
							void send(draft);
						}
					}}
				/>
				<button
					type="submit"
					disabled={!draft.trim() || busy}
					aria-label="Enviar pergunta"
				>
					↑
				</button>
			</form>
			<small>
				Dúvidas sem resposta podem ser registradas de forma anonimizada.
			</small>
		</section>
	);
}
