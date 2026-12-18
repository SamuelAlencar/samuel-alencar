import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp, mkdir, readFile, writeFile,readdir,unlink} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {createHash,randomUUID} from "node:crypto";
import {buildKnowledge} from "../scripts/knowledge.ts";
import {portfolioFacts} from "../assistant/server/facts.ts";
import {retrieve,anonymousQuestion,inScope} from "../assistant/server/retrieval.ts";
import {saveGap,admit} from "../assistant/server/storage.ts";
import {sensitive} from "../assistant/server/text.ts";
import {selectEvidence} from "../assistant/server/provider.ts";
test("naturalidade é uma dúvida biográfica e não se deduz do nome ou da residência",()=>{
 const facts=portfolioFacts();
 for(const q of ["Onde nasceu?", "Onde ele nasceu?", "Qual o local de nascimento dele?"]){
  assert(inScope(q));
  assert.equal(retrieve(q,facts,["nome-completo"])[0]?.text,"Samuel nasceu em Lavras da Mangabeira, no Ceará.");
  assert.equal(anonymousQuestion(q,facts).key,"Biografia|naturalidade");
 }
 assert.deepEqual(retrieve("Onde nasceu?",facts.filter(f=>f.id!=="naturalidade"),[]),[]);
});
test("responde o nome completo com ou sem contexto anterior",()=>{
 for(const context of [[],["perfil"]]){
  const [fact]=retrieve("Qual o nome completo dele?",portfolioFacts(),context);
  assert.equal(fact?.text,"O nome completo dele é Samuel do Nascimento de Alencar.");
 }
});
test("recupera os fatos dos currículos e os perfis indicados por Samuel",()=>{
 const facts=portfolioFacts();
 for(const [question,id] of [
  ["Qual é o nível de inglês do Samuel?","ingles"],
  ["Quais ferramentas de IA ele usa?","ferramentas-ia"],
  ["Como ele testou a volumetria na CAOA?","validacao-caoa"],
  ["Qual é o Instagram do Samuel?","instagram"],
  ["Qual é o Facebook dele?","facebook"],
 ]) assert.equal(retrieve(question,facts,[])[0]?.id,id);
 assert.deepEqual(retrieve("Quais são as redes sociais dele?",facts,[]).map(f=>f.topic),["instagram","facebook"]);
});
test("recupera fatos, aceita continuidade e reconhece lacunas",()=>{
 const facts=portfolioFacts();assert.equal(retrieve("Quem é o Samuel?",facts,[])[0].id,"perfil");
 assert(retrieve("conte mais",facts,["perfil"]).length);
 assert.equal(retrieve("Kubernetes?",facts,[]).length,0);
 assert(sensitive("visitante@example.test"));
});
test("aprovação vinculada ao hash e remoção de conteúdo",async()=>{
 const root=await mkdtemp(path.join(tmpdir(),"knowledge-")),dir=path.join(root,"Docs");
 await mkdir(path.join(dir,"duvidas"),{recursive:true});
 const excerpt="Samuel apresentou um projeto demonstrativo.", source=excerpt+" Outro trecho para revisão.";
 await writeFile(path.join(dir,"exemplo.txt"),source);await writeFile(path.join(dir,"duvidas","privado.txt"),"Pergunta privada");
 await writeFile(path.join(root,".assistant-approvals.json"),JSON.stringify({categories:["projetos"],documents:{"exemplo.txt":{sha256:createHash("sha256").update(source).digest("hex"),category:"projetos",excerpts:[excerpt]}}}));
 assert.equal((await buildKnowledge(root)).approved,1);
 await writeFile(path.join(dir,"exemplo.txt"),source+" Alterado.");assert.equal((await buildKnowledge(root)).approved,0);
 await unlink(path.join(dir,"exemplo.txt"));assert.equal((await buildKnowledge(root)).documents,0);
 assert(!(await readFile(path.join(root,".assistant/index.json"),"utf8")).includes(excerpt));
});
test("dúvidas concorrentes são consolidadas e anonimizadas",async()=>{
 const root=await mkdtemp(path.join(tmpdir(),"questions-")), gap=anonymousQuestion("Samuel já usou Kubernetes? Meu nome é Visitante Exemplo.",portfolioFacts());
 await Promise.all([saveGap(gap,root),saveGap(gap,root)]);
 const dir=path.join(root,"docs","duvidas"), files=await readdir(dir);assert.equal(files.length,1);
 const txt=await readFile(path.join(dir,files[0]),"utf8");assert(txt.includes("Quantidade de ocorrências: 2"));assert(!txt.includes("Visitante Exemplo"));
});
test("quota e falha de provedor",async()=>{
 const bucket={key:randomUUID(),limit:1,seconds:60};assert(await admit([bucket]));assert(!await admit([bucket]));
 await assert.rejects(selectEvidence("perfil",portfolioFacts().slice(0,1),new AbortController().signal,async()=>new Response(null,{status:503})));
});
test("o provedor só pode selecionar identificadores autorizados",async()=>{
 const facts=portfolioFacts().slice(0,1);
 const mock=(ids:string[])=>async()=>Response.json({choices:[{message:{content:JSON.stringify({ids})}}]});
 assert.deepEqual(await selectEvidence("perfil",facts,AbortSignal.timeout(1000),mock(["perfil"])),facts);
 await assert.rejects(selectEvidence("perfil",facts,AbortSignal.timeout(1000),mock(["ausente"])));
});
test("falha de escrita não é confundida com uma dúvida registrada",async()=>{
 const root=await mkdtemp(path.join(tmpdir(),"assistant-failure-"));
 await writeFile(path.join(root,"docs"),"arquivo de teste");
 await assert.rejects(saveGap({category:"Projetos",question:"Pergunta fictícia",key:"teste"},root));
});
