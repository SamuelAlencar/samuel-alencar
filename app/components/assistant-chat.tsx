"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./ui-icon";
import { useChatVoice } from "./use-chat-voice";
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
function ChatMessage({ item, hide, replay }: { item: Message; hide: () => void; replay?: (text:string)=>void }) {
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
					{replay && <button type="button" onClick={()=>replay(item.text)}>Ouvir</button>}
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
	const abortVoiceRequest=useCallback(()=>{
		request.current?.abort();request.current=null;setBusy(false);
	},[]);
	const voice=useChatVoice(open,send,abortVoiceRequest);
	const avatar=useRef<HTMLCanvasElement>(null);
	useEffect(()=>{
		const active=open && ["speaking","listening","thinking"].includes(voice.phase);
		const animate=active && !matchMedia("(prefers-reduced-motion: reduce)").matches;
		const paint=()=>drawSamAvatar(avatar.current,active?voice.phase:"idle",
			animate && voice.phase==="listening"?.35*Math.sin(performance.now()*.002):0);
		paint();
		if(!animate)return;
		const timer=window.setInterval(paint,100);
		return ()=>clearInterval(timer);
	},[open,voice.phase]);
	function typed(text:string){voice.cancel();void send(text);}
	useEffect(()=>{
		if(!open){onMood("idle");return;}
		if(voice.phase==="speaking" || voice.phase==="listening"){onMood(voice.phase);return;}
		if(voice.phase==="error"){onMood("error");return;}
		if(busy){onMood("thinking");return;}
		if(error){onMood("error");return;}
		if(draft){onMood("listening");return;}
		if(!result){onMood("idle");return;}
		onMood(result==="unknown"?"confused":"speaking");
		const timer=setTimeout(()=>onMood(result==="unknown"?"idle":"happy"),1100);
		return ()=>clearTimeout(timer);
	},[open,busy,error,draft,result,onMood,voice.phase]);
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
		voice.cancel();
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
			return answer.text;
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
			data-voice={voice.phase}
			onKeyDown={(e) => {
				if (e.key === "Escape") {
					e.stopPropagation();
					hide(false);
				}
			}}
		>
			<header>
				<canvas ref={avatar} width={120} height={100} className={styles.avatar} role="img" aria-label="SAM.IA" />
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
					<ChatMessage key={m.id} item={m} hide={() => hide(false)} replay={voice.playable && voice.enabled && !busy ? voice.replay : undefined}/>
				))}
				{busy && voice.phase!=="thinking" && <p role="status">Consultando a base…</p>}
				{messages.length === 1 &&
					[0, 1, 2].map((i) => {
						const q = suggestions[(offset + i) % suggestions.length];
						return (
							<button
								type="button"
								className={styles.suggestion}
								key={q}
								onClick={() => typed(q)}
							>
								{q}
							</button>
						);
					})}
			</div>
			{error && <p role="alert">{error}</p>}
			{voice.phase!=="idle" && <div role="status">{voice.notice || ({
				permission:"Aguardando permissão para ouvir…",listening:"Estou ouvindo…",transcribing:"Só um instante, estou transcrevendo…",
				thinking:"Deixe-me pensar…",speaking:"SAM.IA está falando…",error:"Tente novamente."
			}[voice.phase])} {voice.partial}
				{voice.phase!=="error" && <button type="button" onClick={voice.cancel}>{voice.continuous?"Encerrar conversa":"Interromper"}</button>}
			</div>}
			<details className={styles.voiceOptions}><summary>{voice.available?"Opções de voz":"Voz indisponível para entrada · opções"}</summary>
				<small>Seu navegador pode enviar áudio ao serviço de voz dele. O portfólio recebe apenas o texto.</small>
				{!voice.available && <p>Reconhecimento de voz indisponível neste navegador. Você pode digitar.</p>}
				<label><input type="checkbox" checked={voice.enabled} disabled={!voice.playable} onChange={e=>voice.preference(e.target.checked,voice.rate)}/> Responder em voz alta</label>
				<label>Velocidade <select value={voice.rate} onChange={e=>voice.preference(voice.enabled,Number(e.target.value))}>{[.85,1,1.15,1.3].map(v=><option key={v} value={v}>{v}×</option>)}</select></label>
				<button type="button" disabled={!voice.available || busy} onClick={()=>voice.continuous?voice.cancel():voice.start(true)}>{voice.continuous?"Encerrar modo contínuo":"Iniciar conversa contínua"}</button>
			</details>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					typed(draft);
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
							typed(draft);
						}
					}}
				/>
				<button type="button" ref={voice.meter} className={styles.microphone}
					disabled={!voice.available || busy || voice.phase==="permission" || voice.phase==="transcribing"}
					aria-label={voice.phase==="listening"?"Finalizar gravação":"Falar com a SAM.IA"} aria-pressed={voice.phase==="listening"}
					title="Falar com a SAM.IA. O navegador pode processar áudio externamente."
					onClick={()=>voice.phase==="listening"?voice.stop():voice.start(false)}><Icon name="mic"/></button>
				<button
					type="submit"
					disabled={!draft.trim() || busy}
					aria-label="Enviar pergunta"
				>
					↑
				</button>
			</form>
			<small>
				{voice.available && "Ao usar voz, o navegador pode processar o áudio externamente. "}
				Dúvidas sem resposta podem ser registradas de forma anonimizada.
			</small>
		</section>
	);
}
