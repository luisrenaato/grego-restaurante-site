# Grego Restaurante — prévia conceitual de site

Prévia conceitual de site para restaurante self-service por quilo: cardápio em abas, sacola de marmita e encomenda com fechamento no WhatsApp e um filmstrip cinematográfico do buffet.

<a href="https://developer.mozilla.org/pt-BR/docs/Web/HTML"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg" width="30" alt="HTML5"></a> <a href="https://developer.mozilla.org/pt-BR/docs/Web/CSS"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg" width="30" alt="CSS3"></a> <a href="https://developer.mozilla.org/pt-BR/docs/Web/JavaScript"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" width="30" alt="JavaScript"></a>

![Página inicial da prévia do Grego Restaurante](docs/hero.png)

_O início da prévia: hero cinematográfico com a foto real do buffet, sem selo de prêmio — a identidade da casa fala primeiro._

## 📋 Sobre

Este repositório guarda uma **prévia conceitual de prospecção**: uma proposta de como poderia ser o site do Grego Restaurante, restaurante self-service por quilo desde 1991, na Nova Suíça, em Goiânia. **Não é o site oficial do restaurante** e nada aqui foi publicado ou aprovado pela casa.

A ideia é simples: no salão, o cliente se serve por quilo; no site, ele vê o cardápio do dia e monta uma marmita ou encomenda para retirada ou entrega, fechando o pedido pelo WhatsApp. A página é única, rápida e pensada primeiro para o celular, com um momento cinematográfico no meio — o filmstrip horizontal do buffet — e o resto calmo e direto.

Preços do quilo e das marmitas e o WhatsApp de pedidos ainda são placeholders marcados como **[a confirmar]**: nenhum dado foi inventado, esses valores só entram com a confirmação do restaurante.

![Filmstrip horizontal do buffet](docs/filmstrip.png)

_O filmstrip: as fotos reais do buffet deslizam na horizontal conforme a página rola, com GSAP e ScrollTrigger locais._

---

## ✨ Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| Cardápio em abas | Pratos organizados por categoria, com fotos reais da casa |
| Sacola de marmita e encomenda | Tamanhos, kits, sucos e sobremesas, subtotal e fechamento do pedido no WhatsApp (retirada ou entrega) |
| Filmstrip cinematográfico | Galeria horizontal fixa do buffet com GSAP/ScrollTrigger, empilhada e sem travar o scroll no celular |
| Cortina de abertura | Abertura rápida com a marca, com trava de segurança: nunca prende a página, mesmo em rede lenta ou sem JavaScript |
| Galeria com lightbox | Fotos do salão e dos pratos em tela cheia, com navegação por botões, setas e teclado |
| Status aberto/fechado | Horários da casa com indicação ao vivo de aberto ou fechado, no fuso de Goiânia |
| História e avaliações | Trajetória desde 1991 e depoimentos reais com fonte citada |
| Mobile de verdade | Hero, botões e números refinados para telas de 320 a 430 px, conferido em 8 larguras sem rolagem horizontal |
| Acessibilidade | `prefers-reduced-motion` respeitado, foco de teclado tratado na sacola e nos depoimentos |
| SEO básico | Título, descrição, Open Graph e dados estruturados de restaurante |

![Cardápio em abas](docs/cardapio.png)

_O cardápio em abas, com as categorias e os pratos da casa._

![Sacola de marmita](docs/sacola.png)

_A sacola: itens, quantidades, subtotal e o botão que monta a mensagem do WhatsApp._

<img src="docs/mobile.png" alt="Hero da prévia no celular" width="320">

_No celular: foto emoldurada, título legível e botões lado a lado, fáceis de tocar._

---

## 🗂️ Estrutura do repositório

| Caminho | O que é |
|---|---|
| `index.html` | A página inteira: hero, filmstrip, cardápio, pedido, história, galeria, avaliações e visita |
| `style.css` | Estilos, fontes locais e o layout mobile |
| `script.js` | Abas, sacola, lightbox, status aberto/fechado e animações |
| `assets/` | Fotos reais da casa, logo, favicon e fontes (Cormorant Garamond e Manrope) |
| `vendor/` | GSAP e ScrollTrigger locais, sem depender de CDN |
| `docs/` | Prints reais da prévia usados neste README |

---

## 🛠️ Tecnologias

| Tecnologia | Uso |
|---|---|
| HTML5 e CSS3 | Estrutura e visual da página |
| JavaScript puro | Cardápio, sacola, lightbox e status, sem framework |
| GSAP + ScrollTrigger (locais) | Filmstrip horizontal e a cortina de abertura |

---

## 🚀 Como executar

1. Clone o repositório (ele é privado).
2. Abra `index.html` no navegador — não precisa instalar nada nem de internet, as fontes e o GSAP são locais.
3. Para testar como no celular, reduza a janela para 390 px ou abra o arquivo no aparelho.

---

## 📌 Status

Prévia conceitual pronta e testada: sacola, abas, lightbox, cortina e status conferidos clicando de verdade, em 8 larguras (320–1440 px) sem rolagem horizontal. Pendente de confirmação com o restaurante: preço do quilo, preços das marmitas e WhatsApp de pedidos. Nada publicado — o repositório é privado e o site oficial da casa continua sendo o deles.
