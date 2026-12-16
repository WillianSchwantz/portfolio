# Design do portfólio

As skills são opcionais e não participam da compilação. Para repetir a análise em um novo clone, copie cada pasta indicada na tabela para `.agents/skills/<nome-da-skill>/`, preservando o SKILL.md e os subdiretórios. Abra a pasta do portfólio no Codex para detectá-las.

| Skill | Origem fixada | Aplicação |
| --- | --- | --- |
| $frontend-design | [Anthropic](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design) | Composição, hierarquia visual, tipografia e conteúdo |
| $ui-ux-pro-max | [Next Level Builder](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/0bf07719b412086693192540fadcb6a25da4cea3/.claude/skills/ui-ux-pro-max) | Pesquisa de soluções de interface por meio de scripts Python |
| $web-design-guidelines | [Vercel](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/web-design-guidelines) | Revisão de acessibilidade e interação |

## Como repetir

Na pasta do projeto, use Python 3, Node 24 e pnpm 11.

```sh
pnpm design:portfolio
pnpm design "keyboard focus mobile navigation" --domain ux -n 3
pnpm test
pnpm build
pnpm dev
```

As skills da Anthropic e da Vercel são instruções que o agente aplica ao código. Para repetir a revisão, peça ao Codex que use $frontend-design e $web-design-guidelines em src/main.tsx e src/style.css. Verifique as sugestões do gerador antes de trocar a identidade visual.

## Resultado desta revisão local

- Retirei a numeração das seções independentes e mantive a ilustração de relevo que remete às análises de solo.
- Restaurei o item Sobre em celulares. O menu passou sem transbordar em 320, 360, 390, 412, 768 e 1440 pixels nos dois idiomas.
- O atalho de teclado agora leva ao início do conteúdo. A demonstração de pedidos recebeu foco, fechou com Escape e devolveu o foco ao botão.
- Compilação e dois testes passaram. A revisão automática com axe-core no DOM simulado não apontou violações nas regras avaliadas. O teste não cobre todas as condições de uso.
