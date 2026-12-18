"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type RefObject } from "react";
import styles from "./assistant.module.css";
const Chat = dynamic(() => import("./assistant-chat"), { ssr: false });
export function AssistantWidget({
	anchor,
}: {
	anchor: RefObject<HTMLDivElement | null>;
}) {
	const [open, setOpen] = useState(false),
		[loaded, setLoaded] = useState(false),
		[invite, setInvite] = useState(false);
	const [preview, setPreview] = useState(false);
	const introduced = useRef(false);
	const [canExpand, setCanExpand] = useState(false);
	const [fullscreen, setFullscreen] = useState(false);
	const [browserFullscreen, setBrowserFullscreen] = useState(false);
	const [fullscreenError, setFullscreenError] = useState(false);
	useEffect(() => {
		const displayMode = window.matchMedia("(display-mode: fullscreen)");
		const sync = () => {
			setCanExpand(Boolean(document.fullscreenEnabled));
			setFullscreen(Boolean(document.fullscreenElement));
			setBrowserFullscreen(displayMode.matches);
			setFullscreenError(false);
		};
		sync();
		document.addEventListener("fullscreenchange", sync);
		displayMode.addEventListener("change", sync);
		return () => {
			document.removeEventListener("fullscreenchange", sync);
			displayMode.removeEventListener("change", sync);
		};
	}, []);
	async function toggleFullscreen() {
		try {
			if (document.fullscreenElement) await document.exitFullscreen();
			else await document.documentElement.requestFullscreen();
		} catch {
			setFullscreenError(true);
		}
	}
	const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	useEffect(() => () => clearTimeout(closeTimer.current), []);
	const trigger = useRef<HTMLButtonElement>(null);
	function rememberInvite() {
		introduced.current = true;
		try { sessionStorage.setItem("samuel-chat-invite", "1"); } catch {}
	}
	function previewInvite() {
		if (open) return;
		rememberInvite();
		setPreview(true);
	}
	function endPreview() {
		setPreview(false);
	}
	useEffect(() => {
		const timer = setTimeout(() => {
			if (introduced.current) return;
			try {
				if (sessionStorage.getItem("samuel-chat-invite")) return;
				sessionStorage.setItem("samuel-chat-invite", "1");
			} catch {}
			setInvite(true);
		}, 6000);
		return () => clearTimeout(timer);
	}, []);
	function show() {
		rememberInvite();
		setPreview(false);
		setInvite(false);
		setLoaded(true);
		setOpen(true);
	}
	function hide(close: boolean) {
		setMood("idle");
		setInvite(false);
		setOpen(false);
		if (close) setLoaded(false);
		trigger.current?.focus({ preventScroll: true });
	}
	const [mood,setMood]=useState<import("../../assistant/shared").RobotMood>("idle");
	useEffect(()=>{window.dispatchEvent(new Event("assistant-mood"));},[mood]);
	return (
		<div ref={anchor} className={styles.layer} data-open={open} data-mood={mood}
			onPointerEnter={() => clearTimeout(closeTimer.current)}
			onPointerLeave={() => {
				clearTimeout(closeTimer.current);
				closeTimer.current = setTimeout(endPreview, 500);
			}}
			onBlur={event=>{if (!event.currentTarget.contains(event.relatedTarget)) endPreview();}}
			onKeyDown={event=>{if(event.key==="Escape" && !open){setInvite(false);endPreview();}}}>
			<button
				type="button"
				ref={trigger}
				data-assistant-trigger
				className={styles.robot}
				aria-label="Conversar com a SAM.IA"
				aria-expanded={open}
				onPointerEnter={event=>{if(event.pointerType==="mouse") previewInvite();}}
				onFocus={event=>{if(event.currentTarget.matches(":focus-visible")) previewInvite();}}
				onClick={() => (open ? hide(false) : show())}
			/>
			{(invite || preview) && !open && (
				<aside className={styles.invite}>
					<div>
					<button type="button" onClick={show}>
						👋 Oi! Sou a SAM.IA, a assistente de IA do Samuel. Quer que eu te conte como ele começou ou te mostre um projeto dele? Vamos conversar!
					</button>
					{(!browserFullscreen || fullscreen) && <div className={styles.fullscreenInvite}>
						{!fullscreen && <span>Vamos ver o escritório em tela cheia? <span className={styles.keyboardHint}>No computador, pressione <kbd>F11</kbd>{canExpand ? " ou use o ícone." : "."}</span></span>}
						{canExpand && <button type="button" onClick={toggleFullscreen}
							aria-label={fullscreen ? "Sair da tela cheia" : "Entrar em tela cheia"}
							title={fullscreen ? "Sair da tela cheia" : "Entrar em tela cheia"}>
							<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
								<path d={fullscreen ? "M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6" : "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"}/>
							</svg>
						</button>}
						{fullscreenError && <small role="status">O navegador bloqueou esta ação. Use a opção de tela cheia do navegador.</small>}
					</div>}
					</div>
					<button
						type="button"
						aria-label="Dispensar convite"
						onClick={() => {setInvite(false);endPreview();}}
					>
						×
					</button>
				</aside>
			)}
			{loaded && <Chat open={open} hide={hide} onMood={setMood} />}
		</div>
	);
}
