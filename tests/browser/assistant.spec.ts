import {test,expect} from "@playwright/test";
test("convite da SAM.IA permite entrar em tela cheia",async({page})=>{
 await page.goto("/");
 await expect(page.getByText("F11",{exact:true})).toBeVisible({timeout:12000});
 await page.getByRole("button",{name:"Entrar em tela cheia"}).click();
 await expect.poll(()=>page.evaluate(()=>document.fullscreenElement===document.documentElement)).toBe(true);
 await page.getByRole("button",{name:"Sair da tela cheia"}).click();
 await expect.poll(()=>page.evaluate(()=>document.fullscreenElement===null)).toBe(true);
});
test("SAM.IA mostra a apresentação ao passar o mouse sem acender o brilho",async({page})=>{
 await page.addInitScript(()=>sessionStorage.setItem("samuel-chat-invite","1"));
 await page.goto("/");
 const robot=page.getByRole("button",{name:"Conversar com a SAM.IA"});
 const invite=page.getByRole("button",{name:/Oi! Sou a SAM\.IA/});
 await robot.hover();await expect(invite).toBeVisible();
 await expect(invite).toBeInViewport({ratio:1});
 await expect(robot).toHaveCSS("box-shadow","none");
 await page.mouse.move(1,1);await expect(invite).toBeHidden();
 const bounds=await robot.boundingBox();
 if(!bounds)throw new Error("SAM.IA fora da cena");
 await page.mouse.move(bounds.x+bounds.width/2,bounds.y-bounds.height*.07);
 await expect(invite).toBeInViewport({ratio:1});
 await invite.click();await expect(page.getByRole("textbox",{name:"Sua pergunta"})).toBeFocused();
});
test("contexto assinado fica limitado à sessão emissora",async({request,playwright})=>{
 const headers={Origin:"http://localhost:3187"};
 const reply=await request.post("/api/assistant",{headers,data:{question:"Quem é o Samuel?"}});
 expect(reply.ok()).toBeTruthy();const {context}=await reply.json();
 const own=await request.post("/api/assistant",{headers,data:{question:"Conte mais",context}});
 expect((await own.json()).text).toContain("Tok&Stok");
 const other=await playwright.request.newContext({baseURL:"http://localhost:3187"});
 try{
  const foreign=await other.post("/api/assistant",{headers,data:{question:"Conte mais",context}});
  expect((await foreign.json()).text).not.toContain("Tok&Stok");
  expect((await other.post("/api/assistant",{headers:{Origin:"http://example.invalid"},data:{question:"Olá"}})).status()).toBe(403);
 }finally{await other.dispose();}
});
for (const width of [390,1280])test("conversa pública a "+width+"px",async({page})=>{
 await page.setViewportSize({width,height:800});await page.goto("/");
 const robot=page.getByRole("button",{name:"Conversar com a SAM.IA"});await robot.click();
 const input=page.getByRole("textbox",{name:"Sua pergunta"});await expect(input).toBeFocused();
 await input.fill("Quem é o Samuel?");await input.press("Enter");await expect(page.getByRole("log")).toContainText("desenvolvedor full stack sênior");
 await input.press("Escape");await expect(input).toBeHidden();await expect(robot).toBeFocused();
 await robot.click();await expect(page.getByRole("log")).toContainText("Quem é o Samuel?");
 await page.getByRole("button",{name:"Nova conversa"}).click();await expect(page.getByRole("log")).not.toContainText("desenvolvedor full stack sênior");
 await page.getByRole("button",{name:"Fechar",exact:true}).click();await expect(input).toBeHidden();
});
