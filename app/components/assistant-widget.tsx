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
					<button type="button" onClick={show}>
						👋 Oi! Sou a SAM.IA, a assistente de IA do Samuel. Quer que eu te conte como ele começou ou te mostre um projeto dele? Vamos conversar!
					</button>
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
