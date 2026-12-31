---
description: Regras permanentes do projeto Marvelle — sincronização GitHub (mobile/desktop) e identidade visual 3D AMOLED.
---

# Regras do Projeto Marvelle

## 1. Sincronização GitHub (Mobile ↔ Desktop)
- Repositório oficial: `https://github.com/Wesleyobrabo/Marvelle` (branch `main`).
- **Antes de iniciar alterações no código:** verificar `git status` e sincronizar com o remoto (`git pull --rebase` se a árvore local estiver limpa) para evitar conflitos entre telemóvel e computador.
- **Depois de concluir alterações ou deploys na Vercel:** perguntar **sempre** ao utilizador antes de fazer `git commit` e `git push` para o GitHub. Nunca enviar para o GitHub sem confirmação, nem encerrar alterações relevantes sem propor a sincronização.
- **Segurança Git:** nunca fazer commit de `.env*` (exceto `.env.example`) nem de `.vercel`, e nunca gravar tokens no `.git/config`.

## 2. Identidade Visual e UX (Assinatura da Marca)
- **Paleta oficial (3 cores):** Branco AMOLED (`#FFFFFF`), Preto AMOLED (`#000000`) e Amarelo Manga (`#FFB300`).
- **Botões e controlos 3D:** todos os botões do site devem manter o relevo 3D tátil da dock (`mv-btn-3d-dark`, `mv-btn-3d-light`, `mv-btn-3d-inverse`, `mv-soft-raised-sm`, `mv-soft-dock`) e `mv-no-select` para evitar seleção/cópia acidental por toque longo no mobile.
- **Sobreposição mobile:** qualquer barra flutuante, toast ou banner mobile deve respeitar a altura do puxador `^ DESLIZE` da dock (`bottom-[calc(110px+env(safe-area-inset-bottom))]` ou superior).
- **Idioma e moeda:** Português de Portugal (`PT-PT`) como padrão com alternância para `EN`; moeda em Euro (`€`).
- **Marca / Logo:** nunca alterar a grafia original nem as cores dos vetores em `public/brand/` (`marvelle-wordmark.svg` e `marvelle-mark.svg`).
