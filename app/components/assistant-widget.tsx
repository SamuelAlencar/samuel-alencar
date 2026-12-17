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
	const trigger = useRef<HTMLButtonElement>(null);
	useEffect(() => {
		const timer = setTimeout(() => {
			try {
				if (sessionStorage.getItem("samuel-chat-invite")) return;
				sessionStorage.setItem("samuel-chat-invite", "1");
			} catch {}
			setInvite(true);
		}, 6000);
		return () => clearTimeout(timer);
	}, []);
	function show() {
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
		<div ref={anchor} className={styles.layer} data-open={open} data-mood={mood}>
			<button
				type="button"
				ref={trigger}
				className={styles.robot}
				aria-label="Conversar com o assistente do Samuel"
				aria-expanded={open}
				onPointerEnter={()=>{if(!open)setMood("hover");}}
				onPointerLeave={()=>{if(!open)setMood("idle");}}
				onClick={() => (open ? hide(false) : show())}
			/>
			{invite && !open && (
				<aside className={styles.invite}>
					<button type="button" onClick={show}>
						👋 Olá! Quer saber alguma coisa sobre o Samuel?
					</button>
					<button
						type="button"
						aria-label="Dispensar convite"
						onClick={() => setInvite(false)}
					>
						×
					</button>
				</aside>
			)}
			{loaded && <Chat open={open} hide={hide} onMood={setMood} />}
		</div>
	);
}
