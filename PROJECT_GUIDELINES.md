# Diretrizes do Projeto Auto Landrini Clone

Este documento serve como a **Base Intocável** para todo o desenvolvimento futuro. Nenhuma dessas regras deve ser alterada sem o pedido EXPLÍCITO do usuário.

## 1. Identidade Visual e Design (Fidelidade 1:1)
*   **Estilo:** "Apple-style" / Premium / Alta Fidelidade com o site de referência.
*   **Cores:** Verde Landrini (`#00a650` ou similar), fundo expansivo (`#fcfcfc`), painéis pretos/cinza escuro (`#0f172a`).
*   **Tipografia:** Fonte Lato com pesos variados, uso intenso de `font-black`, `uppercase` e `tracking-widest` para dados técnicos e botões.
*   **Layout:** Expansivo (Full-Bleed nas pontas, containers centrais de 1200px a 1400px), responsivo para mobile sem quebrar os painéis de lances.

## 2. Página Individual do Produto (Lote)
A página de lote é uma cópia **exata** do print de referência fornecido pelo usuário:
*   Barra de selos superior com "Lances", "Privado", "Visualizações", etc.
*   Galeria de imagens com overlay de logo e botões nas bordas.
*   Grade técnica com descrições curtas e fonte pesada.
*   Seções retráteis (Accordions) para Histórico e Visitação.

## 3. Painel de Lances (BidSection)
*   Rodapé com cronômetro dinâmico em tempo real.
*   Caixa preta de cabeçalho "Aberto para Lances".
*   Botões de lance rápido (Verdes, arredondados) e lance manual.
*   Nunca alterar o botão verde gigante de "Habilitar-se para leilão".

## 4. Segurança e Regras de Negócio (Auth & Admin)
*   **Role Base:** Acesso admin é ditado pela tabela `profiles` (colunas `role = 'admin'` ou `is_admin = true`). O usuário "flavioramos6711@gmail.com" é o Admin Master.
*   **Aprovação:** Usuários comuns se cadastram com `is_approved: false`. Eles **não** podem dar lances até que o Admin os aprove no Dashboard.
*   **Realtime:** O Dashboard Admin usa Supabase Realtime para monitorar novos usuários e exibe alertas instantâneos no topo da tela.

## 5. Arquitetura
*   **Persistência:** Todo cadastro usa um trigger SQL ou upsert de backup para sincronizar a tabela `auth.users` com `public.profiles`.
*   **Estabilidade:** Imagens vazias sempre têm um fallback do Unsplash para evitar erros de renderização/console.
