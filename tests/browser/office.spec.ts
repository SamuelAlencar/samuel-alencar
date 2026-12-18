import { expect, test } from "@playwright/test";

test("formação permite avançar e voltar um slide pelo teclado", async ({page}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#formacao");
  const slides = page.getByRole("navigation",{name:"Navegação de slides"});
  await expect(slides.getByRole("button",{name:"Slide anterior"})).toBeDisabled();
  await slides.getByRole("button",{name:"Próximo slide"}).click();
  await expect(slides).toContainText("2 /");
  await page.keyboard.press("ArrowLeft");
  await expect(slides).toContainText("1 /");
});

test("percorre o escritório até o cartão de visita", async ({page}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const stage = page.locator("[data-section]");
  await expect(page.getByRole("link", {name: "Entrar na recepção"})).toBeVisible();
  for (const section of ["sobre","habilidades","experiencias","projetos","formacao","contato"]) {
    const menu = page.getByRole("button", {name: "Menu", exact: true});
    if (await menu.isVisible()) await menu.click();
    await page.locator(`#chapters a[href="#${section}"]`).click();
    await expect(stage).toHaveAttribute("data-section",section);
  }
  const card = page.getByRole("article",{name:"Cartão de visita de Samuel Alencar"});
  await expect(card.getByRole("link",{name:"LinkedIn"})).toHaveAttribute("href",/linkedin\.com/);
  await expect(card.locator('a[href^="mailto:"]')).toBeVisible();
  await expect(card.locator('a[href^="tel:"]')).toBeVisible();
});
