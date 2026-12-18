import { useEffect, useRef, useState, useCallback } from "react";
import {
	captureSpeech,
	recognitionProvider,
	speakResponse,
} from "./browser-voice";

type Phase =
	| "idle"
	| "permission"
	| "listening"
	| "transcribing"
	| "thinking"
	| "speaking"
	| "error";
export function useChatVoice(
	open: boolean,
	send: (text: string) => Promise<string | undefined>,
	abort: () => void,
) {
	const [phase, setPhase] = useState<Phase>("idle"),
		[notice, setNotice] = useState(""),
		[partial, setPartial] = useState("");
	const [available, setAvailable] = useState(false),
		[playable, setPlayable] = useState(false);
	const [continuous, setContinuous] = useState(false),
		[enabled, setEnabled] = useState(true),
		[rate, setRate] = useState(1);
	const mic = useRef<ReturnType<typeof captureSpeech> | null>(null),
		speaker = useRef<(() => void) | null>(null);
	const epoch = useRef(0),
		loop = useRef(false),
		waiting = useRef(false),
		meter = useRef<HTMLButtonElement>(null);
	useEffect(() => {
		setAvailable(
			Boolean(
				recognitionProvider() &&
					typeof navigator.mediaDevices?.getUserMedia === "function" &&
					typeof window.AudioContext === "function",
			),
		);
		setPlayable(
			"speechSynthesis" in window && "SpeechSynthesisUtterance" in window,
		);
		try {
			setEnabled(localStorage.getItem("sam-voice-enabled") !== "false");
			const saved = Number(localStorage.getItem("sam-voice-rate"));
			if ([0.85, 1, 1.15, 1.3].includes(saved)) setRate(saved);
		} catch {}
	}, []);
	const cancel = useCallback(() => {
		epoch.current++;
		loop.current = false;
		setContinuous(false);
		mic.current?.cancel();
		mic.current = null;
		speaker.current?.();
		speaker.current = null;
		if (waiting.current) {
			waiting.current = false;
			abort();
		}
		setPhase("idle");
		setPartial("");
		setNotice("");
	}, [abort]);
	useEffect(() => {
		if (!open) {
			cancel();
			return;
		}
		function hidden() {
			if (document.hidden) cancel();
		}
		document.addEventListener("visibilitychange", hidden);
		return () => {
			document.removeEventListener("visibilitychange", hidden);
			cancel();
		};
	}, [open, cancel]);
	function error(message: string) {
		cancel();
		setNotice(message);
		setPhase("error");
	}
	function play(text: string, id: number) {
		if (id !== epoch.current) return;
		if (!enabled || !playable) {
			if (loop.current) listen();
			else setPhase("idle");
			return;
		}
		setPhase("speaking");
		try {
			speaker.current = speakResponse(
				text,
				rate,
				() => {
					if (id !== epoch.current) return;
					speaker.current = null;
					if (loop.current) listen();
					else setPhase("idle");
				},
				() => {
					if (id === epoch.current)
						error("Não consegui reproduzir o áudio. A resposta está no chat.");
				},
				() => window.dispatchEvent(new Event("assistant-mood")),
			);
		} catch {
			error("A reprodução de voz está indisponível.");
		}
	}
	function listen() {
		const id = ++epoch.current;
		setPartial("");
		setNotice("");
		setPhase("permission");
		try {
			mic.current = captureSpeech({
				listening: () => setPhase("listening"),
				processing: () => setPhase("transcribing"),
				partial: setPartial,
				level: (v) => meter.current?.style.setProperty("--volume", String(v)),
				error,
				done: async (text) => {
					if (id !== epoch.current) return;
					mic.current = null;
					setPartial("");
					setPhase("thinking");
					waiting.current = true;
					const reply = await send(text);
					if (id !== epoch.current) return;
					waiting.current = false;
					if (reply) play(reply, id);
					else error("A conversa por voz foi pausada. Tente novamente.");
				},
			});
		} catch {
			error("O reconhecimento de voz está indisponível.");
		}
	}
	function start(handsFree: boolean) {
		cancel();
		loop.current = handsFree;
		setContinuous(handsFree);
		listen();
	}
	function preference(on: boolean, speed: number) {
		cancel();
		setEnabled(on);
		setRate(speed);
		try {
			localStorage.setItem("sam-voice-enabled", String(on));
			localStorage.setItem("sam-voice-rate", String(speed));
		} catch {}
	}
	return {
		phase,
		notice,
		partial,
		available,
		playable,
		continuous,
		enabled,
		rate,
		meter,
		start,
		cancel,
		preference,
		stop: () => mic.current?.stop(),
		replay: (text: string) => {
			cancel();
			play(text, epoch.current);
		},
	};
}
