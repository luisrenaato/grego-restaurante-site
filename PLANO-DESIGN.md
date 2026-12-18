# Plano de design — Grego Restaurante (prévia)

Método: "23 tools to build websites that aren't AI slop" (AI Builder Space) —
três papéis, nesta ordem: **Designer → Animator → Reviewer**.
Este arquivo é o entregável do papel Designer: o plano explícito, escrito
antes de mexer no código, contra o qual o site é conferido.

## 1) Designer — o plano

### Identidade (lei, definida pelo Luis a partir do Instagram @gregorestaurante)
- **Base branca.** O site respira branco, como o feed e o salão renovado.
- **Azul da marca só nos retoques**: botões de ação, ícones, linhas,
  destaques, estado ativo. Azul nunca vira fundo dominante.
- **Sem amarelo/dourado/âmbar** em nenhum elemento de interface.
  (O amarelo da comida nas fotos reais é o prato, não a identidade.)
- Limpo e profissional: cara de almoço claro e arejado, não de
  restaurante premium noturno.
- Fotos reais da casa, com tratamento frio e limpo (sem calor amarelado).

### Cores (tokens)
| Token | Valor | Uso |
|---|---|---|
| `--branco` | `#ffffff` | base de tudo |
| `--azul` | `#1d3fae` | ação, retoques |
| `--azul-forte` | `#16296e` | títulos, azul do logo |
| `--azul-claro` | `#eef3ff` | tint leve, uso raro |
| `--azul-borda` | `#d7e2fb` | bordas hairline |
| `--tinta` | `#1a2340` | texto principal |
| `--cinza` | `#5b657d` | texto secundário |

Proibido: gradiente decorativo, sombra difusa padrão em tudo, fundo
colorido alternando seção sim/seção não só para "preencher".

### Tipografia
- Display: **Sora** (700/800), títulos com tracking levemente fechado.
- Texto: **Inter** (400–700), corpo 1.65 de entrelinha.
- Rótulo de seção: caixa alta pequena em azul — usar com parcimônia,
  sem enfeite (sem linha decorativa antes de todo título).
- Ênfase em título (`em`) = azul, sem itálico decorativo.

### Layout
- Coluna máxima 1320px; seções com respiro consistente, alinhadas à
  esquerda (nada de tudo centralizado).
- Hero: texto à esquerda, foto real à direita em moldura; no celular,
  texto primeiro, foto depois, hero cabendo numa tela.
- Composição editorial, não grade de cards idênticos: variar peso
  (primeiro card do buffet maior, primeiro depoimento em destaque).
- Bordas hairline azuis no lugar de sombra; raio moderado e consistente
  (14px em cards, pílula só onde é controle: abas, stepper, status).
- Botões retangulares de raio 14px (pílula em tudo é assinatura de template).

### Conteúdo (verdade)
- Só fato confirmado entra como fato: 1991, 120+ pratos, 300 lugares,
  4,6★/4.292 avaliações, prêmios Curta Mais, endereço, telefone, horários.
- Preço e WhatsApp não confirmados = placeholder `[a confirmar]`, visível.
- Nada de número inventado, depoimento genérico sem fonte, ou emoji
  fazendo papel de ícone.

## 2) Animator — um momento de movimento

Regra do artigo: **um momento de movimento por página; o resto, calmo.**
Scroll no celular suave, nada pulando.

- **Momento-assinatura escolhido: a abertura** — preloader da marca
  (pedido do Luis) entregando para o hero, cuja foto assenta uma vez
  (entrada única, ~1s) e depois fica quieta.
- Todo o resto é transição funcional curta (menu, sacola, lightbox,
  troca de aba) ou feedback mínimo de toque — sem animação decorativa
  infinita, sem hover que levanta/escala tudo, sem reveal em cada elemento.
- `prefers-reduced-motion`: sem preloader, sem entrada, tudo estático.
- Sem layout shift: animações só em `transform`/`opacity`.

## 3) Reviewer — pontuação anti-"cara de IA" (0–24)

Rubrica: 8 critérios × 0–3 (3 = nenhum sinal; 0 = sinal escancarado).

| Critério | Antes | Depois | O que foi corrigido |
|---|---|---|---|
| Identidade específica (não genérica) | 2 | 3 | base branca/azul já certa; removidos enfeites que diluíam |
| Tipografia | 2 | 2 | Sora+Inter é par comum, mas limpo e coerente — mantido de propósito |
| Cor e gradientes | 1 | 3 | fora gradiente radial do hero, gradiente de legenda, brilho varrendo botão |
| Layout/composição | 1 | 3 | buffet e depoimentos deixaram de ser grades de clones |
| Ícones/emojis | 1 | 3 | fora 🗑 do stepper, ☎ dos botões, ✦ do marquee |
| Texto e verdade | 3 | 3 | já era fato confirmado + placeholder honesto |
| Cards e componentes | 1 | 3 | fora pílula em tudo, sombra difusa padrão, raio 20 uniforme |
| Espaçamento e detalhe | 2 | 3 | rótulo sem linha decorativa; corrigido bug de cor do status |
| **Total** | **13/24** | **23/24** | |

### Tells encontrados na revisão (antes)
1. Marquee infinita com ✦ — movimento decorativo permanente competindo com o hero.
2. Brilho varrendo todos os botões no hover; hover levantando e escalando
   cards, fotos, pratos e produtos.
3. Reveal escalonado em praticamente todos os elementos da página.
4. Contadores animados, seta do hero flutuando, botão flutuante pulsando,
   bolinha voando pra sacola, badge com "pop".
5. Emoji 🗑 como ícone no stepper; ☎ como ícone em três botões.
6. Gradiente radial decorativo atrás do hero; legenda da galeria em gradiente.
7. Quatro cards do buffet idênticos; três depoimentos idênticos;
   seções alternando fundo tintado por padrão.
8. Botão pílula + sombra difusa + raio grande em tudo (assinatura de template).
9. Linha decorativa antes de todo rótulo de seção.
10. Bug: `.status-grande` usava `--verde`/`--vermelho`, variáveis inexistentes.

### Correções aplicadas (depois)
- Movimento: só a abertura (preloader → hero). Marquee virou faixa estática;
  fora pulso, flutuação, brilho, bolinha, pop, contadores e zoom infinito
  da foto; reveal só nos títulos de seção, curto e sem deslocamento grande;
  hover = só cor/borda.
- Ícones: stepper usa "−" sempre; botões sem ☎; faixa sem ✦.
- Cor: zero gradiente decorativo; legenda da galeria em barra azul sólida.
- Composição: primeiro card do buffet e primeiro depoimento maiores.
- Componentes: botões raio 14px, cards raio 14px sem sombra difusa
  (borda hairline), fundos de seção brancos (tint só no cardápio).
- Status grande em azul/cinza (variáveis que existem).

## Verificação
- Larguras conferidas: 320, 360, 390, 430, 768, 1024, 1280, 1440 —
  sem overflow horizontal nem quebra (script em `prints/`).
- Prints reais desktop/mobile recapturados e conferidos visualmente.
- Sacola, abas, lightbox, status e preloader testados via CDP.

## Rodada com as skills instaladas (designer_sites, animador_sites, revisor_anti_slop)

Score pela rubrica da skill revisor (6 dimensões × 0–4): **21/24 → 23/24**.
Tells restantes encontrados e corrigidos: palavra colorida decorativa em
todo título (`em` azul), rótulo de seção em caixa alta rastreada acima de
todo título, seta ↗ colada em link externo, tag de prato em caixa alta e
classe legada `secao-creme`. Mantido de propósito: números do hero (são
fatos reais e vendem), Sora+Inter (limpo e coerente), momento de movimento
único na abertura. Verificação: 8 larguras sem overflow, sacola/abas/
lightbox/status/preloader testados, prints recapturados.
