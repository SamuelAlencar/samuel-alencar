import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

async function openChat(page: Page) {
	await page.goto("/");
	await page.getByRole("button", { name: "Conversar com a SAM.IA" }).click();
}
test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => {
		const browser = window as typeof window & {
			voiceMock: {
				result: (s: string) => void;
				denied: boolean;
				freed: boolean;
				spoken: string;
				finish: () => void;
			};
		};
		const mock: typeof browser.voiceMock = (browser.voiceMock = {
			denied: false,
			freed: false,
			spoken: "",
			result(_s: string) {},
			finish() {},
		});
		Object.defineProperty(window, "SpeechRecognition", {
			value: class {
				onresult?: (event: unknown) => void;
				onend?: () => void;
				start() {
					mock.result = (s) => {
						this.onresult?.({ results: [[{ transcript: s }]] });
						this.onend?.();
						this.onend?.();
					};
				}
				stop() {
					this.onend?.();
				}
				abort() {}
			},
		});
		Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
			value: async () => {
				if (mock.denied) throw new DOMException("denied", "NotAllowedError");
				const ctx = new AudioContext();
				const stream = ctx.createMediaStreamDestination().stream;
				const track = stream.getAudioTracks()[0],
					stop = track.stop.bind(track);
				track.stop = () => {
					mock.freed = true;
					stop();
					void ctx.close();
				};
				return stream;
			},
		});
		Object.defineProperty(window, "speechSynthesis", {
			value: {
				getVoices: () => [],
				cancel() {},
				speak(u: SpeechSynthesisUtterance) {
					mock.spoken = u.text;
					mock.finish = () =>
						u.onend?.call(u, new Event("end") as SpeechSynthesisEvent);
				},
			},
		});
	});
});
test("voz envia uma transcrição, preserva contexto e reproduz a resposta", async ({
	page,
}) => {
	const bodies: { question: string; context: string }[] = [];
	await page.route("**/api/assistant", (r) => {
		bodies.push(r.request().postDataJSON());
		return r.fulfill({
			json: {
				status: "answered",
				text: "Samuel trabalha com React.",
				actions: [],
				context: "ctx",
			},
		});
	});
	await openChat(page);
	await page.getByRole("button", { name: "Falar com a SAM.IA" }).click();
	await expect(
		page.getByText("Estou ouvindo…", { exact: false }),
	).toBeVisible();
	await page.evaluate(() =>
		Reflect.get(window, "voiceMock").result("Quais tecnologias ele usa?"),
	);
	await expect(page.getByRole("log")).toContainText(
		"Samuel trabalha com React.",
	);
	await expect
		.poll(() => page.evaluate(() => Reflect.get(window, "voiceMock").spoken))
		.toContain("React");
	expect(
		await page.evaluate(() => Reflect.get(window, "voiceMock").freed),
	).toBe(true);
	await page.evaluate(() => Reflect.get(window, "voiceMock").finish());
	await page
		.getByRole("textbox", { name: "Sua pergunta" })
		.fill("E os projetos?");
	await page.getByRole("button", { name: "Enviar pergunta" }).click();
	await expect.poll(() => bodies.length).toBe(2);
	expect(bodies[1].context).toBe("ctx");
});
test("permissão negada mantém o teclado disponível", async ({ page }) => {
	await openChat(page);
	await page.evaluate(() => {
		Reflect.get(window, "voiceMock").denied = true;
	});
	await page.getByRole("button", { name: "Falar com a SAM.IA" }).click();
	await expect(page.getByRole("status")).toContainText("permissão");
	await expect(
		page.getByRole("textbox", { name: "Sua pergunta" }),
	).toBeEditable();
});
test("minimizar libera o microfone no modo contínuo", async ({ page }) => {
	await openChat(page);
	await page.getByText("Opções de voz", { exact: true }).click();
	await page.getByRole("button", { name: "Iniciar conversa contínua" }).click();
	await expect(
		page.getByRole("button", { name: "Finalizar gravação" }),
	).toBeVisible();
	await page.getByRole("button", { name: "Minimizar" }).click();
	await expect
		.poll(() => page.evaluate(() => Reflect.get(window, "voiceMock").freed))
		.toBe(true);
});

test("modo contínuo só volta a ouvir depois da reprodução", async ({
	page,
}) => {
	await page.route("**/api/assistant", (r) =>
		r.fulfill({ json: { status: "answered", text: "Tudo bem.", actions: [] } }),
	);
	await openChat(page);
	await page.getByText("Opções de voz", { exact: true }).click();
	await page.getByRole("button", { name: "Iniciar conversa contínua" }).click();
	await expect(
		page.getByRole("button", { name: "Finalizar gravação" }),
	).toBeVisible();
	await page.evaluate(() => Reflect.get(window, "voiceMock").result("Olá"));
	await expect
		.poll(() => page.evaluate(() => Reflect.get(window, "voiceMock").spoken))
		.toBe("Tudo bem.");
	await expect(
		page.getByRole("button", { name: "Finalizar gravação" }),
	).toHaveCount(0);
	await page.evaluate(() => Reflect.get(window, "voiceMock").finish());
	await expect(
		page.getByRole("button", { name: "Finalizar gravação" }),
	).toBeVisible();
	await page
		.getByRole("button", { name: "Encerrar conversa", exact: true })
		.click();
	await expect(
		page.getByRole("button", { name: "Falar com a SAM.IA" }),
	).toBeEnabled();
});
test("silêncio encerra a captura e permite nova pergunta", async ({ page }) => {
	await openChat(page);
	await page.getByRole("button", { name: "Falar com a SAM.IA" }).click();
	await expect(page.getByRole("status")).toContainText("Não ouvi sua voz", {
		timeout: 15000,
	});
	expect(
		await page.evaluate(() => Reflect.get(window, "voiceMock").freed),
	).toBe(true);
});
test("falha na API restaura a pergunta para edição", async ({ page }) => {
	await page.route("**/api/assistant", (r) => r.fulfill({ status: 503 }));
	await openChat(page);
	await page.getByRole("button", { name: "Falar com a SAM.IA" }).click();
	await expect(
		page.getByRole("button", { name: "Finalizar gravação" }),
	).toBeVisible();
	await page.evaluate(() =>
		Reflect.get(window, "voiceMock").result("Conte sobre o Samuel"),
	);
	await expect(page.getByRole("textbox", { name: "Sua pergunta" })).toHaveValue(
		"Conte sobre o Samuel",
	);
	await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
		"Tente novamente",
	);
});
test("resposta vazia não gera mensagem", async ({ page }) => {
	await openChat(page);
	await page.getByRole("button", { name: "Falar com a SAM.IA" }).click();
	await expect(
		page.getByRole("button", { name: "Finalizar gravação" }),
	).toBeVisible();
	await page.getByRole("button", { name: "Finalizar gravação" }).click();
	await expect(page.getByRole("status")).toContainText("Não consegui entender");
	await expect(page.locator('[data-role="user"]')).toHaveCount(0);
});
test("chat sem reconhecimento mantém o envio por teclado", async ({ page }) => {
	await page.goto("/");
	await page.evaluate(() => {
		Object.defineProperty(window, "webkitSpeechRecognition", {
			value: null,
			configurable: true,
		});
		Object.defineProperty(window, "AudioContext", {
			value: undefined,
			configurable: true,
		});
	});
	await page.getByRole("button", { name: "Conversar com a SAM.IA" }).click();
	await expect(
		page.getByRole("button", { name: "Falar com a SAM.IA" }),
	).toBeDisabled();
	await expect(
		page.getByRole("textbox", { name: "Sua pergunta" }),
	).toBeEditable();
});
test("erro de reprodução mantém a resposta e permite ouvir de novo", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.route("**/api/assistant", (r) =>
		r.fulfill({
			json: { status: "answered", text: "Resposta de teste.", actions: [] },
		}),
	);
	await openChat(page);
	await page.evaluate(() => {
		const original = speechSynthesis.speak;
		speechSynthesis.speak = function (u) {
			speechSynthesis.speak = original;
			queueMicrotask(() =>
				u.onerror?.call(u, new Event("error") as SpeechSynthesisErrorEvent),
			);
		};
	});
	await page.getByRole("button", { name: "Falar com a SAM.IA" }).click();
	await expect(
		page.getByRole("button", { name: "Finalizar gravação" }),
	).toBeVisible();
	await page.evaluate(() =>
		Reflect.get(window, "voiceMock").result("Projetos?"),
	);
	await expect(page.getByRole("status")).toContainText("reproduzir");
	await page.getByRole("button", { name: "Ouvir", exact: true }).click();
	await expect(page.getByRole("status")).toContainText("falando");
	await page.getByRole("button", { name: "Interromper" }).click();
	await expect(page.getByRole("log")).toContainText("Resposta de teste.");
});
test("fechar o chat durante uma resposta cancela a narração", async ({
	page,
}) => {
	await page.route("**/api/assistant", (r) =>
		r.fulfill({
			json: {
				status: "answered",
				text: "Samuel trabalha com React.",
				actions: [],
			},
		}),
	);
	await openChat(page);
	await page.evaluate(() => {
		speechSynthesis.cancel = () => {
			Reflect.get(window, "voiceMock").stopped = true;
		};
	});
	await page.getByRole("button", { name: "Falar com a SAM.IA" }).click();
	await expect(
		page.getByRole("button", { name: "Finalizar gravação" }),
	).toBeVisible();
	await page.evaluate(() =>
		Reflect.get(window, "voiceMock").result("O que ele faz?"),
	);
	await expect(page.getByRole("status")).toContainText("falando");
	await page.getByRole("button", { name: "Fechar", exact: true }).click();
	await expect
		.poll(() => page.evaluate(() => Reflect.get(window, "voiceMock").stopped))
		.toBe(true);
});
test("microfone ausente permite recuperar pelo texto", async ({ page }) => {
	await page.goto("/");
	await page.evaluate(() =>
		Object.defineProperty(navigator, "mediaDevices", {
			value: {
				getUserMedia: async () => {
					throw new DOMException("ausente", "NotFoundError");
				},
			},
		}),
	);
	await page.getByRole("button", { name: "Conversar com a SAM.IA" }).click();
	await page.getByRole("button", { name: "Falar com a SAM.IA" }).click();
	await expect(page.getByRole("status")).toContainText("Confira o dispositivo");
	await expect(
		page.getByRole("textbox", { name: "Sua pergunta" }),
	).toBeEditable();
});
