import { test } from "node:test";
import assert from "node:assert/strict";
import { spokenText } from "../app/components/browser-voice.ts";
test("narração limpa marcação e preserva o texto do chat",()=>{
  const text="**Olá** 👋! Veja [meu perfil](https://example.org). ```js alert(1) ``` https://example.org/p";
  assert.equal(spokenText(text),"Olá ! Veja meu perfil.");
  assert.ok(text.includes("https://example.org/p"));
});
