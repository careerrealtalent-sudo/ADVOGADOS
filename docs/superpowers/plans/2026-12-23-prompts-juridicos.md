# Prompts jurídicos Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Site estático em que o advogado busca, filtra e copia prompts jurídicos.

**Architecture:** Uma página. Os textos ficam em `prompts.js`, a busca em `busca.js` e a tela em `app.js`. Scripts clássicos, para abrir direto do disco; `prompts.js` e `busca.js` também exportam via `module.exports` para os testes.

**Tech Stack:** HTML, CSS, JavaScript puro; `node:test`; Playwright já instalado.

**Spec:** `docs/superpowers/specs/2026-12-23-prompts-juridicos-design.md`

## Global Constraints

- Sem login, servidor, etapa de build, dependências, chamadas a IA ou coleta de dados.
- Interface e textos em português do Brasil. Menu: Prompts, Como usar, Cuidados.
- Categorias, nesta ordem: Petições e recursos, Prazos e intimações, Caso novo e documentos, Estratégia, Pesquisa, Atendimento ao cliente, Gestão do escritório, Conteúdo e marketing.
- Todo prompt manda a IA apontar o que falta e não inventar fatos, leis ou julgados.
- Prompts de prazo não tratam a contagem da IA como definitiva.
- Funciona no celular e com teclado.

## Review Focus

- Busca sem acento ou em maiúsculas ("PETICAO") acha "Petição inicial" (Task 2).
- Busca sem resultado mostra "Nenhum prompt encontrado", não uma tela vazia (Task 3).
- Cópia recusada pelo navegador não mostra "Copiado": abre o texto e o seleciona (Task 3).
- Tela de 360 px não rola na horizontal (Task 3).
- Busca e categoria combinadas filtram juntas (Task 2).

---

### Task 1: Conteúdo

**Files:** Create `prompts.js`, `tests/prompts.test.js`

**Interfaces:** Produces `CATEGORIAS: string[]` e `PROMPTS: {id, categoria, titulo, descricao, emMaos: string[], texto}[]`, exportados como `{ CATEGORIAS, PROMPTS }`.

- [ ] **Step 1:** Escrever os testes:
  - `categorias`: `deepStrictEqual(CATEGORIAS, [as oito, na ordem acima])`.
  - `quantidades`: 6 prompts em "Petições e recursos", 3 em cada uma das outras (27); `id` únicos.
  - `campos`: todo campo não vazio; `emMaos.length >= 2`.
  - `regras`: todo `texto` casa `/não invente/i` e `/falt/i`; os de "Prazos e intimações" casam `/confira/i`.
- [ ] **Step 2:** `node --test` → FAIL (módulo não existe).
- [ ] **Step 3:** Escrever `prompts.js`. Os três primeiros de Petições, copiados da captura: "Petição inicial" ("Organiza fatos, provas e pedidos antes de redigir, sem lacuna escondida."; em mãos: tipo de ação e partes, fatos em ordem de data, documentos disponíveis, pedidos pretendidos), "Contestação" ("Separa preliminares, mérito e provas a partir da inicial da outra parte."), "Apelação" ("Divide a sentença em capítulos e monta o ataque a cada fundamento.").
- [ ] **Step 4:** `node --test` → PASS.
- [ ] **Step 5:** Commit `feat: textos dos prompts`.

### Task 2: Busca

**Files:** Create `busca.js`, `tests/busca.test.js`

**Interfaces:** Consumes `PROMPTS`. Produces `filtrar(prompts, termo: string, categoria: string): prompt[]`; categoria `"Todos"` não filtra.

- [ ] **Step 1:** Testes: `filtrar(PROMPTS,"PETICAO","Todos")` inclui "Petição inicial"; `filtrar(PROMPTS,"  ","Todos").length === 27`; `filtrar(PROMPTS,"contestação","Pesquisa")` é `[]`; `filtrar(PROMPTS,"","Pesquisa").length === 3`.
- [ ] **Step 2:** `node --test` → FAIL.
- [ ] **Step 3:** Implementar, comparando título e descrição normalizados (NFD sem diacríticos, minúsculas, sem espaços nas pontas).
- [ ] **Step 4:** `node --test` → PASS.
- [ ] **Step 5:** Commit `feat: busca e filtro`.

### Task 3: Tela

**Files:** Create `index.html`, `estilos.css`, `app.js`, `tests/tela.test.js`; Modify `README.md`

**Interfaces:** Consumes `CATEGORIAS`, `PROMPTS`, `filtrar`. IDs: `#busca`, `#filtros`, `#lista`, `#como-usar`, `#cuidados`.

- [ ] **Step 1:** Teste Playwright sobre `file://.../index.html` (`require('playwright')`):
  - abre com 27 itens `#lista details.prompt` e 9 botões em `#filtros`;
  - clicar "Pesquisa" deixa 3; buscar "zzzz" mostra "Nenhum prompt encontrado";
  - com permissão de área de transferência, "Copiar prompt" grava o `texto` exato e o botão vira "Copiado";
  - com `navigator.clipboard.writeText` rejeitando, não aparece "Copiado" e o texto do prompt fica visível;
  - em 360×740, `scrollWidth <= 360`.
- [ ] **Step 2:** `node --test` → FAIL.
- [ ] **Step 3:** Implementar conforme a captura: fundo claro, título "Os prompts", busca com rótulo "Buscar" e exemplo "Ex.: inicial, prazo, WhatsApp", pílulas (ativa em amarelo, `aria-pressed`), seções por categoria com contagem "N prompts", acordeão com `<details>`, "Tenha em mãos", botão preto "Copiar prompt", "Ver o texto do prompt". Sem fontes externas. "Como usar" em três passos; "Cuidados" com LGPD, conferência de citações e regras de publicidade da OAB. README: como abrir, editar um prompt e testar.
- [ ] **Step 4:** `node --test` → PASS. Ver capturas em 1280 px e 360 px.
- [ ] **Step 5:** Commit `feat: página dos prompts`.
