export const voiceTiming = {
	wait: 10000,
	silence: 2000,
	maximum: 60000,
	flush: 1500,
};
interface Recognition {
	lang: string;
	continuous: boolean;
	interimResults: boolean;
	onresult:
		| ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
		| null;
	onerror: ((e: { error: string }) => void) | null;
	onend: (() => void) | null;
	start(): void;
	stop(): void;
	abort(): void;
}
export function recognitionProvider() {
	const browser = window as Window & {
		SpeechRecognition?: new () => Recognition;
		webkitSpeechRecognition?: new () => Recognition;
	};
	return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}
export function spokenText(text: string) {
	return text
		.replace(/```[\s\S]*?```/g, " ")
		.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
		.replace(/https?:\/\/\S+/g, " ")
		.replace(/\p{Extended_Pictographic}|\uFE0F|[*_#`]/gu, "")
		.replace(/\s+/g, " ")
		.trim();
}
type CaptureEvents = {
	listening: () => void;
	processing: () => void;
	partial: (s: string) => void;
	level: (value: number) => void;
	done: (s: string) => void;
	error: (s: string) => void;
};
export function captureSpeech(events: CaptureEvents) {
	const Provider = recognitionProvider();
	if (!Provider) throw new Error("Reconhecimento indisponível. Use o teclado.");
	const engine = new Provider();
	let stream: MediaStream | undefined,
		audio: AudioContext | undefined,
		frame = 0;
	let closed = false,
		stopping = false,
		heard = false,
		transcript = "",
		lastSound = 0;
	let timeout = 0,
		initial = 0,
		flush = 0;
	function release() {
		clearTimeout(timeout);
		clearTimeout(initial);
		cancelAnimationFrame(frame);
		stream?.getTracks().forEach((track) => {
			track.stop();
		});
		if (audio && audio.state !== "closed") void audio.close().catch(() => {});
		audio = undefined;
		events.level(0);
	}
	function cancel() {
		if (closed) return;
		closed = true;
		release();
		clearTimeout(flush);
		engine.onend = engine.onerror = engine.onresult = null;
		try {
			engine.abort();
		} catch {}
	}
	function fail(message: string) {
		if (!closed) {
			cancel();
			events.error(message);
		}
	}
	function finish() {
		if (closed) return;
		const result = transcript.trim();
		cancel();
		if (result && result.length <= 1000) events.done(result);
		else
			events.error(
				result
					? "Pergunta longa demais. Tente uma frase mais curta."
					: "Não consegui entender. Pode repetir?",
			);
	}
	function stop() {
		if (closed || stopping) return;
		stopping = true;
		release();
		events.processing();
		flush = window.setTimeout(finish, voiceTiming.flush);
		try {
			engine.stop();
		} catch {
			finish();
		}
	}
	async function start() {
		try {
			const media = await navigator.mediaDevices.getUserMedia({
				audio: { echoCancellation: true },
				video: false,
			});
			if (closed) {
				media.getTracks().forEach((track) => {
					track.stop();
				});
				return;
			}
			stream = media;
			audio = new AudioContext();
			const analyser = audio.createAnalyser();
			analyser.fftSize = 512;
			audio.createMediaStreamSource(media).connect(analyser);
			const samples = new Uint8Array(analyser.fftSize);
			function meter() {
				if (closed || stopping) return;
				analyser.getByteTimeDomainData(samples);
				let energy = 0;
				for (const value of samples) energy += ((value - 128) / 128) ** 2;
				const level = Math.sqrt(energy / samples.length);
				events.level(Math.min(1, level * 6));
				if (level > 0.025) {
					lastSound = performance.now();
					heard = true;
				}
				if (heard && performance.now() - lastSound >= voiceTiming.silence) {
					stop();
					return;
				}
				frame = requestAnimationFrame(meter);
			}
			engine.lang = "pt-BR";
			engine.interimResults = true;
			engine.continuous = true;
			engine.onresult = (e) => {
				transcript = Array.from(e.results, (r) => r[0]?.transcript ?? "")
					.join(" ")
					.trim();
				heard = true;
				lastSound = performance.now();
				events.partial(transcript);
			};
			engine.onerror = (e) =>
				fail(
					e.error === "not-allowed"
						? "Preciso da sua permissão para acessar o microfone."
						: e.error === "network"
							? "O reconhecimento de voz perdeu a conexão. Tente novamente."
							: "Não consegui entender. Pode repetir?",
				);
			engine.onend = finish;
			engine.start();
			events.listening();
			meter();
			initial = window.setTimeout(() => {
				if (!heard) fail("Não ouvi sua voz. Toque para tentar novamente.");
			}, voiceTiming.wait);
			timeout = window.setTimeout(stop, voiceTiming.maximum);
		} catch (e) {
			fail(
				e instanceof DOMException && e.name === "NotAllowedError"
					? "Preciso da sua permissão para acessar o microfone."
					: "Não consegui acessar o microfone. Confira o dispositivo ou use o teclado.",
			);
		}
	}
	void start();
	return { stop, cancel };
}
export function speakResponse(
	text: string,
	rate: number,
	end: () => void,
	fail: () => void,
	boundary: () => void,
) {
	const utterance = new SpeechSynthesisUtterance(spokenText(text));
	utterance.lang = "pt-BR";
	utterance.rate = rate;
	const voices = speechSynthesis
		.getVoices()
		.filter((v) => /^pt[-_]BR$/i.test(v.lang));
	utterance.voice =
		voices.find((v) =>
			/maria|francisca|luciana|vitoria|vitória|female/i.test(v.name),
		) ??
		voices[0] ??
		null;
	utterance.onend = end;
	utterance.onerror = fail;
	utterance.onboundary = boundary;
	speechSynthesis.speak(utterance);
	return () => {
		utterance.onend = utterance.onerror = utterance.onboundary = null;
		speechSynthesis.cancel();
	};
}
