// Grego Restaurante — prévia conceitual · camada cinematográfica (GSAP + ScrollTrigger, locais em /vendor)
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduzMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const temGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
const animar = temGsap && !reduzMovimento;
if (temGsap) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }

/* topo: vira vidro ao rolar (sempre visível: a sacola fica ao alcance) + menu mobile */
const topo = $('#topo'), menu = $('#menu'), hamb = $('#hamb');
addEventListener('scroll', () => {
  const y = scrollY;
  topo.classList.toggle('rolou', y > 40);
}, { passive: true });
hamb.addEventListener('click', () => {
  const aberto = menu.classList.toggle('aberto');
  hamb.setAttribute('aria-expanded', aberto);
  hamb.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  document.body.style.overflow = aberto ? 'hidden' : '';
});
$$('#menu a').forEach(a => a.addEventListener('click', () => {
  menu.classList.remove('aberto'); hamb.setAttribute('aria-expanded', false); document.body.style.overflow = '';
}));
/* âncoras suaves via JS (scroll-behavior:smooth no CSS quebra o pin) */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const alvo = document.getElementById(a.getAttribute('href').slice(1));
  if (!alvo) return;
  e.preventDefault();
  alvo.scrollIntoView({ behavior: reduzMovimento ? 'auto' : 'smooth' });
  history.replaceState(null, '', a.getAttribute('href'));
}));
/* girar/redimensionar pra desktop com menu aberto não pode travar o scroll */
matchMedia('(min-width: 1121px)').addEventListener('change', e => {
  if (e.matches && menu.classList.contains('aberto')) {
    menu.classList.remove('aberto'); hamb.setAttribute('aria-expanded', false);
    hamb.setAttribute('aria-label', 'Abrir menu'); document.body.style.overflow = '';
  }
});

/* ---------- abertura: cortina → letterbox abre → hero entra ---------- */
const cortina = $('#preloader');
if (!animar || window.__gregoSemIntro) {
  cortina && cortina.remove();
} else {
  document.documentElement.classList.add('com-cine');
  const vistoAntes = (() => { try { return sessionStorage.getItem('grego-intro'); } catch { return null; } })();
  try { sessionStorage.setItem('grego-intro', '1'); } catch {}

  // estados iniciais (a cortina cobre a página, então não há flash)
  gsap.set('.hero h1 .linha > span', { yPercent: 115 });
  gsap.set('.hero .quadro', { clipPath: 'inset(100% 0% 0% 0%)' });
  gsap.set('.hero .quadro img', { scale: 1.3 });
  gsap.set('.hero-meandro,.hero-sub,.hero-ctas,.hero-numeros', { opacity: 0, y: 24 });
  document.documentElement.style.overflow = 'hidden';

  const tl = gsap.timeline({
    paused: true,
    defaults: { ease: 'power3.out' },
    onComplete() {
      cortina && cortina.remove();
      document.documentElement.style.overflow = '';
      $$('.barra-cine').forEach(b => b.remove());
      gsap.to('.hero .quadro img', { scale: 1.07, duration: 16, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      ScrollTrigger.refresh();
    }
  });
  tl.to('.cortina-marca circle', { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' })
    .to('.meandro-cortina', { clipPath: 'inset(0 0% 0 0)', duration: .8, ease: 'power2.inOut' }, '<.15')
    .to('.cortina-centro', { opacity: 0, scale: .94, duration: .4, ease: 'power2.in' }, '+=.1')
    .to('.cortina-e', { xPercent: -101, duration: 1.1, ease: 'power4.inOut' }, '<.05')
    .to('.cortina-d', { xPercent: 101, duration: 1.1, ease: 'power4.inOut' }, '<')
    .to('.barra-cine-t', { yPercent: -101, duration: 1.3, ease: 'power3.inOut' }, '-=.7')
    .to('.barra-cine-b', { yPercent: 101, duration: 1.3, ease: 'power3.inOut' }, '<')
    .to('.hero .quadro', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, stagger: .16, ease: 'power3.inOut' }, '-=1.1')
    .to('.hero .quadro img', { scale: 1, duration: 2.2, stagger: .16, ease: 'power2.out' }, '<')
    .to('.hero h1 .linha > span', { yPercent: 0, duration: 1.3, stagger: .1, ease: 'power4.out' }, '-=1.5')
    .to('.hero-meandro,.hero-sub,.hero-ctas,.hero-numeros', { opacity: 1, y: 0, duration: 1, stagger: .12 }, '-=.9');
  $$('[data-conta]').forEach(el => {
    const alvo = +el.dataset.conta, de = alvo > 1000 ? 1900 : 0, o = { v: de }, suf = alvo === 120 ? '+' : '';
    el.textContent = de + suf;
    tl.to(o, { v: alvo, duration: 2.2, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v) + suf; } }, '-=2.2');
  });
  if (vistoAntes) tl.timeScale(1.7);
  const parte = () => { if (tl.paused()) tl.play(); };
  addEventListener('load', () => setTimeout(parte, 150));
  setTimeout(parte, 2600); // teto: nunca trava a página
}

if (animar) {
  /* resize/orientação: recalcula pins e scrubs quando a LARGURA muda
     (arrastar a janela, girar o aparelho, cruzar breakpoint). Sem isso o
     pin-spacer do filmstrip fica com medidas da largura antiga e a seção
     sobrepõe o hero ao voltar ao tamanho original. Altura sozinha (barra
     do navegador mobile) não dispara: ignoreMobileResize continua ligado. */
  let larguraAnterior = innerWidth, refreshTimer;
  const agendaRefresh = () => {
    if (innerWidth === larguraAnterior) return;
    larguraAnterior = innerWidth;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 160);
  };
  addEventListener('resize', agendaRefresh, { passive: true });
  addEventListener('orientationchange', () => setTimeout(() => { larguraAnterior = -1; agendaRefresh(); }, 250));

  /* ---------- hero: paralaxe em camadas ao rolar ---------- */
  const heroST = { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true };
  /* fromTo explícito: com gsap.to + invalidateOnRefresh, um refresh feito
     com o hero já rolado regravava o valor inicial alterado (opacidade .15)
     e o hero nunca voltava ao normal no topo */
  gsap.fromTo('.q1', { yPercent: 0 }, { yPercent: -14, ease: 'none', scrollTrigger: heroST });
  gsap.fromTo('.q2', { yPercent: 0 }, { yPercent: 22, ease: 'none', scrollTrigger: heroST });
  gsap.fromTo('.q3', { yPercent: 0 }, { yPercent: -45, ease: 'none', scrollTrigger: heroST });
  gsap.fromTo('.hero-conteudo', { y: 0, opacity: 1 }, { y: -70, opacity: .15, ease: 'none', scrollTrigger: heroST });

  /* ---------- faixa que acelera com a rolagem ---------- */
  const mq = gsap.to('.marquee-trilho', { xPercent: -50, duration: 32, ease: 'none', repeat: -1 });
  ScrollTrigger.create({
    onUpdate(self) {
      const v = Math.min(Math.abs(self.getVelocity()) / 250, 7);
      gsap.to(mq, { timeScale: 1 + v, duration: .25, overwrite: true });
      gsap.to(mq, { timeScale: 1, duration: 1.4, delay: .3 });
    }
  });

  /* ---------- títulos: cada linha sobe de dentro da máscara ---------- */
  $$('.titulo').forEach(t => gsap.from($$('.linha > span', t), {
    yPercent: 115, duration: 1.2, stagger: .12, ease: 'power4.out',
    scrollTrigger: { trigger: t, start: 'top 88%', once: true }
  }));
  gsap.from('.titulo-xl .linha > span', {
    yPercent: 115, duration: 1.3, stagger: .14, ease: 'power4.out',
    scrollTrigger: { trigger: '.filme', start: 'top 65%', once: true }
  });

  /* ---------- textos de apoio ---------- */
  ScrollTrigger.batch('.secao-sub,.abas,.aviso-conceito,.preco-box,.historia-texto p,.checklist li,.faq details,.visite-info .status-grande,.visite-info .horarios,.visite-info address,.visite-info .hero-ctas,.aval-nota,.depoimentos,.rodape-linha', {
    start: 'top 92%', once: true,
    onEnter: els => gsap.from(els, { opacity: 0, y: 30, duration: 1, stagger: .09, ease: 'power3.out', clearProps: 'transform' })
  });

  /* ---------- história: foto abre como cortina + paralaxe ---------- */
  gsap.from('.historia-foto', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.6, ease: 'power4.inOut', scrollTrigger: { trigger: '.historia-foto', start: 'top 80%', once: true } });
  gsap.fromTo('.historia-foto img', { scale: 1.3, yPercent: -7 }, { scale: 1.3, yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.historia-foto', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  gsap.fromTo('.historia-numero', { yPercent: 0 }, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '#historia', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });

  gsap.from('.mapa', { clipPath: 'inset(0% 0% 0% 100%)', duration: 1.5, ease: 'power4.inOut', scrollTrigger: { trigger: '.mapa', start: 'top 85%', once: true } });
  gsap.from('.rodape-nome', { yPercent: 40, opacity: 0, duration: 1.6, ease: 'power4.out', scrollTrigger: { trigger: '.rodape', start: 'top 80%', once: true } });

  /* ---------- filmstrip: o buffet vira uma sequência de cenas ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (min-height: 560px)', () => {
    const sec = $('.filme'), trilho = $('#filmeTrilho'), cenas = $$('.cena', trilho).filter(c => $('.cena-n', c));
    sec.classList.add('modo-h');
    const dist = () => Math.max(0, trilho.scrollWidth - innerWidth);
    const atualizaHud = progresso => {
      let melhor = 0, menor = 1e9;
      cenas.forEach((c, i) => { const r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - innerWidth / 2); if (d < menor) { menor = d; melhor = i; } });
      $('#filmeContador').textContent = `0${melhor + 1} / 0${cenas.length}`;
      $('#filmeBarra').style.transform = `scaleX(${progresso})`;
    };
    /* scrub sem atraso (true, não .9): com catch-up, voltar ao topo logo
       depois de um resize deixava o pin fixo sobre o hero até o tween
       alcançar o scroll — era a sobreposição fotografada */
    const anim = gsap.fromTo(trilho, { x: 0 }, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: sec, pin: true, pinSpacing: true, scrub: true, start: 'top top', end: () => '+=' + dist(),
        invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: self => atualizaHud(self.progress),
        /* depois de qualquer resize/refresh o HUD reflete a posição real,
           nunca o contador/barra da largura anterior */
        onRefresh: self => atualizaHud(self.progress),
      }
    });
    cenas.forEach(c => {
      const img = $('img', c);
      gsap.set(img, { scale: 1.22 });
      gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: anim, start: 'left right', end: 'right left', scrub: true, invalidateOnRefresh: true } });
      gsap.from($('.quadro-f', c), { clipPath: 'inset(0% 100% 0% 0%)', duration: 1.2, ease: 'power4.inOut', scrollTrigger: { trigger: c, containerAnimation: anim, start: 'left 85%', once: true } });
      const textos = $$('.cena-texto > *', c);
      if (textos.length) gsap.from(textos, { opacity: 0, x: 50, duration: 1, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: c, containerAnimation: anim, start: 'left 55%', once: true } });
    });
    gsap.from('.cena-fim > div > *', { opacity: 0, y: 30, duration: 1, stagger: .12, scrollTrigger: { trigger: '.cena-fim', containerAnimation: anim, start: 'left 70%', once: true } });
    /* cleanup ao sair do breakpoint: nada de spacer órfão, transform
       residual no trilho/imagens nem HUD velho esperando o próximo modo */
    return () => {
      sec.classList.remove('modo-h');
      gsap.set(trilho, { clearProps: 'transform' });
      $$('.cena img, .cena .quadro-f, .cena-texto > *, .cena-fim > div > *', sec)
        .forEach(el => gsap.set(el, { clearProps: 'transform,opacity,clipPath' }));
      $('#filmeContador').textContent = `01 / 0${cenas.length}`;
      $('#filmeBarra').style.transform = 'scaleX(0)';
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };
  });
  mm.add('(max-width: 899px), (max-height: 559px)', () => {
    const sec = $('.filme');
    $$('.cena').forEach(c => {
      const f = $('.quadro-f', c);
      if (f) gsap.from(f, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, ease: 'power4.inOut', scrollTrigger: { trigger: c, start: 'top 82%', once: true } });
      const textos = $$('.cena-texto > *', c);
      if (textos.length) gsap.from(textos, { opacity: 0, y: 30, duration: 1, stagger: .1, scrollTrigger: { trigger: c, start: 'top 70%', once: true } });
    });
    gsap.from('.cena-fim > div > *', { opacity: 0, y: 30, duration: 1, stagger: .12, scrollTrigger: { trigger: '.cena-fim', start: 'top 85%', once: true } });
    return () => {
      $$('.cena img, .cena .quadro-f, .cena-texto > *, .cena-fim > div > *', sec)
        .forEach(el => gsap.set(el, { clearProps: 'transform,opacity,clipPath' }));
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };
  });

  /* ---------- cursor de cinema (só mouse) ---------- */
  if (matchMedia('(pointer: fine)').matches) {
    document.documentElement.classList.add('com-cursor');
    const c = $('#cursor'), rotulo = $('span', c); c.style.opacity = 0; let viu = false;
    const xTo = gsap.quickTo(c, 'x', { duration: .45, ease: 'power3' }), yTo = gsap.quickTo(c, 'y', { duration: .45, ease: 'power3' });
    addEventListener('mousemove', e => { if (!viu) { viu = true; gsap.set(c, { x: e.clientX, y: e.clientY }); c.style.opacity = 1; } xTo(e.clientX); yTo(e.clientY); }, { passive: true });
    document.addEventListener('mouseover', e => {
      const foto = e.target.closest('[data-foto]'), alvo = e.target.closest('a,button,summary,.abas button');
      c.classList.toggle('maior', !!foto);
      rotulo.textContent = foto ? 'ver' : '';
      c.style.opacity = alvo && !foto ? .6 : 1;
    });
  }
}

/* cardápio por abas — pratos citados publicamente (buffet muda todo dia) */
const CARDAPIO = {
  quentes: [
    ['Feijoada', 'A clássica da casa, na cuba fumegante do buffet.', 'tradição'],
    ['Frango à parmegiana', 'Um dos pratos mais citados pelos clientes.', 'queridinho'],
    ['Feijão tropeiro', 'Com torresmo, couve e o tempero de sempre.', 'mineiro'],
    ['Risotos do dia', 'A casa é conhecida também pelos risotos do buffet.', 'do dia'],
    ['Pratos veganos', 'Opções sem carne todos os dias, sem ser “só salada”.', 'vegano'],
    ['Bolinho de carne seca com pequi', 'Destaque citado por quem conhece a casa.', 'goiano'],
    ['Guarnições brasileiras', 'Arroz, feijões, farofas e acompanhamentos variados.', 'buffet'],
  ],
  churrasco: [
    ['Picanha', 'Na brasa, cortada na hora.', 'brasa'],
    ['Filé e baby beef', 'Cortes macios da churrasqueira ampla da casa.', 'brasa'],
    ['Fraldinha e cupim', 'Pra quem gosta de carne com gordura e sabor.', 'brasa'],
    ['Panceta e linguiça', 'Os clássicos que não faltam no espeto.', 'brasa'],
    ['Frango com bacon', 'O espeto que some primeiro do buffet.', 'queridinho'],
    ['Coração de frango', 'Tradição de churrasco brasileiro, todo dia.', 'brasa'],
  ],
  mar: [
    ['Salmão ao molho de maracujá', 'Assinatura da casa aos fins de semana.', 'fim de semana'],
    ['Moqueca de peixe com camarão', 'Panela caprichada de sábado e domingo.', 'fim de semana'],
    ['Bacalhau', 'Em preparos variados na linha do buffet.', 'fim de semana'],
    ['Casquinha de siri', 'A queridinha do domingo, citada nas avaliações.', 'domingo'],
    ['Camarão ao vinho', 'Clássico da linha de frutos do mar da casa.', 'fim de semana'],
    ['Coxinha de camarão com catupiry', 'Citada pelo nome por quem almoça aqui.', 'queridinho'],
    ['Salada de batata com bacalhau', 'Fria, fresca e procurada pelo nome.', 'queridinho'],
  ],
  saladas: [
    ['Linha de saladas frescas', 'Folhas, legumes e molhos montados na hora.', 'fresco'],
    ['Pratos frios', 'Variedade fria pra abrir o almoço leve.', 'fresco'],
    ['Mesa de frios de domingo', 'A mesa completa que abre o almoço de domingo.', 'domingo'],
    ['Frutas da estação', 'Pra equilibrar o prato — ou repetir sem culpa.', 'fresco'],
    ['Salada refrescante', 'A queridinha da linha fria, com placa própria no buffet.', 'queridinho'],
    ['Opções vegetarianas', 'Proteína vegetal e acompanhamentos completos.', 'vegano'],
  ],
  doces: [
    ['Pudim de leite', 'O da foto — e o do seu próximo almoço.', 'caseiro'],
    ['Doces caseiros', 'Buffet de doces feito na casa.', 'caseiro'],
    ['Bombons recheados', 'Pra levar o gostinho pra tarde.', 'caseiro'],
    ['Tortas', 'Fatias generosas na vitrine de sobremesas.', 'caseiro'],
    ['Sorvetes e picolés', 'O final gelado que a criançada pede.', 'gelado'],
  ],
  bebidas: [
    ['Sucos artesanais', 'Feitos na casa, sabores que mudam com a fruta da estação.', 'da casa'],
    ['Suco de laranja', 'Espremido na hora, pra acompanhar o prato.', 'natural'],
    ['Caipirinha de morango', 'A citada nas avaliações, pra acompanhar sem pressa.', 'da casa'],
    ['Refrigerante lata', 'Gelado, nos sabores clássicos.', 'gelado'],
    ['Água mineral', 'Com ou sem gás, garrafinha gelada.', 'gelado'],
    ['Água de coco', 'Leve e gelada, pra equilibrar o almoço.', 'natural'],
    ['Cappuccino de cortesia', 'Café, cappuccino e chás por conta da casa na saída.', 'cortesia'],
  ],
};
const pratosEl = $('#pratos');
function mostraAba(chave) {
  pratosEl.innerHTML = CARDAPIO[chave].map(([nome, desc, tag], i) =>
    `<article class="prato" style="animation-delay:${i * 60}ms"><h3>${nome}</h3><p>${desc}</p><span class="tag">${tag}</span></article>`).join('');
}
$$('.abas:not(.abas-pedir) [role=tab]').forEach(btn => btn.addEventListener('click', () => {
  $$('.abas:not(.abas-pedir) [role=tab]').forEach(b => b.setAttribute('aria-selected', b === btn));
  mostraAba(btn.dataset.aba);
}));
mostraAba('quentes');

/* galeria + lightbox */
const FOTOS = [
  ['assets/buffet-linha.jpg', 'A linha do buffet, pronta pro almoço'],
  ['assets/picanha.jpg', 'Churrasco cortado na hora'],
  ['assets/moqueca.jpg', 'Frutos do mar do fim de semana'],
  ['assets/bacalhau.jpg', 'Salada de batata com bacalhau'],
  ['assets/tropeiro.jpg', 'Feijão tropeiro da casa'],
  ['assets/bacon-banana.jpg', 'Espeto de frango com bacon e banana'],
  ['assets/feijoada.jpg', 'Feijoada no buffet'],
  ['assets/legumes.jpg', 'Legumes e pratos quentes do dia'],
  ['assets/prato.jpg', 'Prato montado do seu jeito, por quilo'],
  ['assets/buffet-carnes.jpg', 'Carnes e acompanhamentos'],
  ['assets/salao.jpg', 'Um dos salões da casa'],
  ['assets/pudim.jpg', 'Pudim pra encerrar'],
];
const grid = $('#galeriaGrid');
grid.innerHTML = [0, 1, 2].map(c => '<div class="gal-col">' + FOTOS.map(([src, leg], i) => i % 3 === c ?
  `<button data-foto="${i}" aria-label="Ampliar: ${leg}"><img src="${src}" alt="${leg}" loading="lazy"><figcaption>${leg}</figcaption></button>` : '').join('') + '</div>').join('');
const lb = $('#lightbox'), lbImg = $('#lbImg'), lbLeg = $('#lbLegenda');
let atual = 0;
function abreFoto(i) {
  atual = (i + FOTOS.length) % FOTOS.length;
  lbImg.src = FOTOS[atual][0]; lbImg.alt = FOTOS[atual][1]; lbLeg.textContent = FOTOS[atual][1];
  if (!lb.open) lb.showModal();
}
grid.addEventListener('click', e => {
  const b = e.target.closest('[data-foto]'); if (b) abreFoto(+b.dataset.foto);
});
$('#lbFechar').addEventListener('click', () => lb.close());
$('#lbAnt').addEventListener('click', () => abreFoto(atual - 1));
$('#lbProx').addEventListener('click', () => abreFoto(atual + 1));
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
addEventListener('keydown', e => {
  if (!lb.open) return;
  if (e.key === 'ArrowLeft') abreFoto(atual - 1);
  if (e.key === 'ArrowRight') abreFoto(atual + 1);
});

/* horários + status aberto/fechado (fuso de Goiânia) */
const HORARIOS = [ // [abre, fecha] por dia da semana (0=domingo)
  ['11:00', '15:00'], ['11:00', '14:30'], ['11:00', '14:30'], ['11:00', '14:30'],
  ['11:00', '14:30'], ['11:00', '14:30'], ['11:00', '15:00'],
];
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
function agoraGoiania() {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
}
function status() {
  const agora = agoraGoiania(), dia = agora.getDay();
  const [abre, fecha] = HORARIOS[dia];
  const min = agora.getHours() * 60 + agora.getMinutes();
  const conv = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
  const aberto = min >= conv(abre) && min < conv(fecha);
  const texto = aberto
    ? `● Aberto agora · buffet até ${fecha.replace(':', 'h')}`
    : (min < conv(abre)
      ? `○ Abre hoje às ${abre.replace(':', 'h')}`
      : `○ Fechado · abre ${DIAS[(dia + 1) % 7].toLowerCase()} às ${HORARIOS[(dia + 1) % 7][0].replace(':', 'h')}`);
  for (const el of [$('#statusTopo'), $('#statusGrande')]) {
    el.textContent = texto;
    el.classList.toggle('aberto', aberto);
    el.classList.toggle('fechado', !aberto);
  }
  $('#horarios').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d =>
    `<li class="${d === dia ? 'hoje' : ''}"><span>${DIAS[d]}${d === dia ? ' · hoje' : ''}</span><span>${HORARIOS[d][0].replace(':', 'h')} – ${HORARIOS[d][1].replace(':', 'h')}</span></li>`).join('');
}
status();
setInterval(status, 60000);

/* ===== pedido / sacola =====
   Preços ILUSTRATIVOS [a confirmar com o restaurante] — referência de mercado
   Goiânia (marmita P/M/G), nunca apresentados como tabela oficial da casa. */
const PRODUTOS = [
  {id:'marm-p', cat:'marmitas', nome:'Marmita do dia P', desc:'Montada com os pratos do buffet de hoje: arroz, feijão, uma carne e salada.', preco:24.90, img:'assets/prato.jpg', tag:'retirada ou delivery'},
  {id:'marm-m', cat:'marmitas', nome:'Marmita do dia M', desc:'A queridinha: buffet completo do dia em tamanho generoso.', preco:29.90, img:'assets/buffet-linha.jpg', tag:'mais pedida'},
  {id:'marm-g', cat:'marmitas', nome:'Marmita do dia G', desc:'Pra fome grande ou pra dividir em dois.', preco:34.90, img:'assets/buffet-carnes.jpg', tag:'retirada ou delivery'},
  {id:'marm-churrasco', cat:'marmitas', nome:'Marmita de churrasco', desc:'Carnes da brasa do dia, tropeiro, vinagrete e farofa.', preco:39.90, img:'assets/picanha.jpg', tag:'brasa'},
  {id:'marm-veg', cat:'marmitas', nome:'Marmita vegetariana', desc:'Opções veganas/vegetarianas do buffet e saladas frescas.', preco:27.90, img:'assets/buffet-saladas.jpg', tag:'leve'},
  {id:'kit-2', cat:'kits', nome:'Kit família · 2 pessoas', desc:'Duas marmitas do dia M + 2 sucos naturais + 2 sobremesas caseiras.', preco:79.90, img:'assets/salao.jpg', tag:'pra família'},
  {id:'kit-4', cat:'kits', nome:'Kit família · 4 pessoas', desc:'Quatro marmitas do dia M + 4 sucos + sobremesa pra mesa toda.', preco:149.90, img:'assets/buffet-linha.jpg', tag:'pra família'},
  {id:'kit-empresa', cat:'kits', nome:'Encomenda pra equipe', desc:'Marmitas do dia pra empresa toda — combine quantidade e horário pelo telefone.', preco:27.90, img:'assets/buffet-carnes.jpg', tag:'por marmita'},
  {id:'enc-kg-prot', cat:'fds', nome:'Encomenda por quilo · proteínas e saladas', desc:'Aves, cortes suínos, bacalhoada, camarão ao vinho, salmão ao molho de maracujá e saladas, vendidos por quilo sob encomenda.', preco:120.00, img:'assets/salmao.jpg', tag:'por kg · sob encomenda', fonte:'Ref.: Revista Zelo, ceias de Natal 2025 · confirmar'},
  {id:'enc-kg-acomp', cat:'fds', nome:'Encomenda por quilo · acompanhamentos e sobremesas', desc:'Acompanhamentos e sobremesas da casa por quilo, com pedido limitado e feito pelo contato direto.', preco:90.00, img:'assets/pudim.jpg', tag:'por kg · sob encomenda', fonte:'Ref.: Revista Zelo, ceias de Natal 2025 · confirmar'},
  {id:'enc-feijoada', cat:'fds', nome:'Feijoada de sábado', desc:'A clássica da casa em porção pra levar, com couve, laranja e farofa.', preco:39.90, img:'assets/feijoada.jpg', tag:'sábado'},
  {id:'suco', cat:'sucos', nome:'Suco natural artesanal', desc:'Feito na casa, sabores do dia — confirme pelo telefone.', preco:12.90, img:'assets/legumes.jpg', tag:'da casa'},
  {id:'refri', cat:'sucos', nome:'Refrigerante lata', desc:'Gelado, pra acompanhar a marmita.', preco:7.90, img:'assets/salao.jpg', tag:'bebida'},
  {id:'agua', cat:'sucos', nome:'Água mineral', desc:'Com ou sem gás.', preco:5.90, img:'assets/buffet-saladas.jpg', tag:'bebida'},
  {id:'pudim', cat:'doces', nome:'Pudim de leite', desc:'O da foto, fatia generosa pra encerrar.', preco:14.90, img:'assets/pudim.jpg', tag:'caseiro'},
  {id:'doce', cat:'doces', nome:'Doce caseiro do dia', desc:'Do buffet de doces feito na casa.', preco:12.90, img:'assets/bacon-banana.jpg', tag:'caseiro'},
];
const fmt = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const sacola = new Map(); // id -> qtd
let modoEntrega = 'retirada';
const produtosEl = $('#produtos');

function controleHTML(p) {
  const q = sacola.get(p.id) || 0;
  if (!q) return `<button class="btn-add" data-add="${p.id}">Adicionar · ${fmt(p.preco)}</button>`;
  return `<span class="stepper"><button data-menos="${p.id}" aria-label="Diminuir ${p.nome}">${q === 1 ? '🗑' : '−'}</button><b>${q}</b><button data-mais="${p.id}" aria-label="Aumentar ${p.nome}">+</button></span>`;
}
function mostraProdutos(cat) {
  produtosEl.innerHTML = PRODUTOS.filter(p => p.cat === cat).map((p, i) => `
    <article class="produto" style="animation-delay:${i * 70}ms">
      <img src="${p.img}" alt="${p.nome}" loading="lazy">
      <div class="produto-corpo">
        <span class="tag">${p.tag}</span><h3>${p.nome}</h3><p>${p.desc}</p>
        <div class="produto-rodape">
          <span class="preco">${fmt(p.preco)}<small>${p.fonte || '[a confirmar]'}</small></span>
          <span data-controle="${p.id}">${controleHTML(p)}</span>
        </div>
      </div>
    </article>`).join('');
}
$$('.abas-pedir [role=tab]').forEach(btn => btn.addEventListener('click', () => {
  $$('.abas-pedir [role=tab]').forEach(b => b.setAttribute('aria-selected', b === btn));
  mostraProdutos(btn.dataset.cat);
}));
mostraProdutos('marmitas');

function totais() {
  let qtd = 0, sub = 0;
  for (const [id, q] of sacola) { const p = PRODUTOS.find(x => x.id === id); qtd += q; sub += p.preco * q; }
  return { qtd, sub };
}
function atualizaSacola() {
  const { qtd, sub } = totais();
  const badge = $('#sacolaBadge');
  badge.hidden = !qtd; badge.textContent = qtd;
  $('#sacolaResumo').textContent = qtd ? `${qtd} ${qtd === 1 ? 'item' : 'itens'} · subtotal estimado ${fmt(sub)}` : 'Nenhum item ainda';
  $('#sacolaSubtotal').textContent = fmt(sub);
  $('#finalizarPedido').disabled = !qtd;
  const barra = $('#barraSacola');
  barra.hidden = !qtd;
  $('#barraQtd').textContent = `${qtd} ${qtd === 1 ? 'item' : 'itens'}`;
  $('#barraTotal').textContent = fmt(sub);
  $('#sacolaItens').innerHTML = qtd ? [...sacola].map(([id, q]) => {
    const p = PRODUTOS.find(x => x.id === id);
    return `<div class="item-sacola"><img src="${p.img}" alt="">
      <div class="info"><h4>${p.nome}</h4><span class="unit">${fmt(p.preco)} [a confirmar]</span><div class="total">${fmt(p.preco * q)}</div></div>
      <span class="stepper"><button data-menos="${id}" aria-label="Diminuir">${q === 1 ? '🗑' : '−'}</button><b>${q}</b><button data-mais="${id}" aria-label="Aumentar">+</button></span></div>`;
  }).join('')
  : `<div class="sacola-vazia">Sua sacola tá vazia.<br>Que tal uma marmita do buffet de hoje?</div>`;
  $$('[data-controle]').forEach(c => {
    const p = PRODUTOS.find(x => x.id === c.dataset.controle);
    if (p) c.innerHTML = controleHTML(p);
  });
}
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('mostra');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('mostra'), 2200);
}
function voaPraSacola(origem) {
  if (reduzMovimento || !origem) return;
  const alvo = $('#abrirSacola').getBoundingClientRect(), o = origem.getBoundingClientRect();
  const bola = document.createElement('div'); bola.className = 'voa';
  bola.style.left = (o.left + o.width / 2) + 'px'; bola.style.top = (o.top + o.height / 2) + 'px';
  document.body.appendChild(bola);
  requestAnimationFrame(() => {
    bola.style.left = (alvo.left + alvo.width / 2) + 'px';
    bola.style.top = (alvo.top + alvo.height / 2) + 'px';
    bola.style.transform = 'scale(.35)'; bola.style.opacity = '.5';
  });
  setTimeout(() => {
    bola.remove();
    const b = $('#sacolaBadge'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  }, 680);
}
document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]'), mais = e.target.closest('[data-mais]'), menos = e.target.closest('[data-menos]');
  if (add) {
    sacola.set(add.dataset.add, 1);
    const p = PRODUTOS.find(x => x.id === add.dataset.add);
    atualizaSacola(); voaPraSacola(add); toast(`${p.nome} entrou na sacola`);
  } else if (mais) {
    sacola.set(mais.dataset.mais, (sacola.get(mais.dataset.mais) || 0) + 1); atualizaSacola();
  } else if (menos) {
    const q = (sacola.get(menos.dataset.menos) || 0) - 1;
    q <= 0 ? sacola.delete(menos.dataset.menos) : sacola.set(menos.dataset.menos, q);
    atualizaSacola();
  }
});
let veuTimer;
function abreSacola(abrir) {
  $('#sacola').classList.toggle('aberta', abrir);
  $('#sacola').setAttribute('aria-hidden', !abrir);
  $('#sacola').inert = !abrir; // fechada fora da tela não entra no Tab
  const veu = $('#sacolaVeu');
  clearTimeout(veuTimer); // fechar+reabrir rápido não pode esconder o véu aberto
  if (abrir) { veu.hidden = false; requestAnimationFrame(() => veu.classList.add('mostra')); }
  else { veu.classList.remove('mostra'); veuTimer = setTimeout(() => { if (!$('#sacola').classList.contains('aberta')) veu.hidden = true; }, 350); }
  document.body.classList.toggle('sacola-aberta', abrir);
}
$('#abrirSacola').addEventListener('click', () => abreSacola(true));
$('#barraSacola').addEventListener('click', () => abreSacola(true));
$('#fecharSacola').addEventListener('click', () => abreSacola(false));
$('#sacolaVeu').addEventListener('click', () => abreSacola(false));
addEventListener('keydown', e => { if (e.key === 'Escape') abreSacola(false); });
$$('.entrega-toggle button').forEach(b => b.addEventListener('click', () => {
  modoEntrega = b.dataset.modo;
  $$('.entrega-toggle button').forEach(x => x.classList.toggle('ativo', x === b));
  $('#campoEndereco').hidden = modoEntrega !== 'entrega';
}));
function textoPedido() {
  const { sub } = totais();
  const linhas = [...sacola].map(([id, q]) => {
    const p = PRODUTOS.find(x => x.id === id);
    return `• ${q}x ${p.nome} — ${fmt(p.preco * q)}`;
  });
  const nome = $('#pedNome').value.trim(), obs = $('#pedObs').value.trim();
  const end = $('#pedEndereco').value.trim();
  return [
    'Olá, Grego Restaurante! Quero fazer um pedido:',
    ...linhas,
    `Subtotal estimado: ${fmt(sub)} (preços a confirmar)`,
    modoEntrega === 'entrega' ? `Entrega${end ? ': ' + end : ''} (taxa a confirmar)` : 'Retirada na casa',
    `Pagamento: ${$('#pedPagamento').value}`,
    nome ? `Nome: ${nome}` : null,
    obs ? `Obs.: ${obs}` : null,
  ].filter(Boolean).join('\n');
}
$('#finalizarPedido').addEventListener('click', () => {
  if (!sacola.size) return;
  // destino: telefone confirmado da casa; WhatsApp ainda [a confirmar]
  open(`https://wa.me/556232594080?text=${encodeURIComponent(textoPedido())}`, '_blank', 'noopener');
});
$('#copiarPedido').addEventListener('click', async () => {
  if (!sacola.size) { toast('Sacola vazia — adiciona algo primeiro'); return; }
  try { await navigator.clipboard.writeText(textoPedido()); toast('Resumo copiado ✓'); }
  catch { toast('Não consegui copiar — usa o botão de enviar'); }
});
atualizaSacola();

/* ===== camada final: paralaxe da galeria, carrossel de avaliações, refresh ===== */
(() => {
  const cols = $$('.gal-col');
  if (animar && cols.length) {
    const desloca = [-70, 50, -120];
    cols.forEach((col, i) => gsap.fromTo(col, { y: 0 }, { y: desloca[i] || 0, ease: 'none', scrollTrigger: { trigger: '#galeria', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } }));
    ScrollTrigger.batch('.galeria button', {
      start: 'top 94%', once: true,
      onEnter: els => gsap.from(els, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.3, stagger: .1, ease: 'power4.inOut' })
    });
  }
  // avaliações: uma por vez, troca sozinha (pausa com mouse/foco)
  const deps = $$('#depoimentos blockquote'), pts = $$('#depPontos button');
  let i = 0, pausa = false;
  const vai = n => { i = (n + deps.length) % deps.length; deps.forEach((d, k) => d.classList.toggle('ativo', k === i)); pts.forEach((p, k) => p.classList.toggle('ativo', k === i)); };
  pts.forEach((p, k) => p.addEventListener('click', () => vai(k)));
  const caixa = $('#depoimentos');
  caixa.addEventListener('mouseenter', () => pausa = true); caixa.addEventListener('mouseleave', () => pausa = false);
  caixa.addEventListener('focusin', () => pausa = true); caixa.addEventListener('focusout', () => pausa = false);
  if (!reduzMovimento) setInterval(() => { if (!pausa && !document.hidden) vai(i + 1); }, 6500);
  if (temGsap) {
    addEventListener('load', () => ScrollTrigger.refresh());
    document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
  // botão Ligar não cobre os números do hero no mobile: some enquanto o hero está na tela
  const heroEl = $('.hero');
  if (heroEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => document.body.classList.toggle('hero-na-tela', e.isIntersecting)), { threshold: .35 }).observe(heroEl);
  }
})();
