// Grego Restaurante — prévia conceitual
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduzMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* preloader — sai rápido, com teto de segurança pra nunca travar */
(() => {
  const pre = $('#preloader');
  if (!pre) return;
  if (reduzMovimento) { pre.remove(); return; }
  const inicio = performance.now();
  let saiu = false;
  const sai = () => {
    if (saiu) return; saiu = true;
    const espera = Math.max(0, 850 - (performance.now() - inicio));
    setTimeout(() => { pre.classList.add('saiu'); setTimeout(() => pre.remove(), 500); }, espera);
  };
  addEventListener('load', sai);
  setTimeout(sai, 1600); // teto: mesmo se algo demorar, libera a página
})();

/* topo + menu mobile */
const topo = $('#topo'), menu = $('#menu'), hamb = $('#hamb');
addEventListener('scroll', () => topo.classList.toggle('rolou', scrollY > 40), { passive: true });
hamb.addEventListener('click', () => {
  const aberto = menu.classList.toggle('aberto');
  hamb.setAttribute('aria-expanded', aberto);
  hamb.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
});
$$('#menu a').forEach(a => a.addEventListener('click', () => menu.classList.remove('aberto')));


/* reveals */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('visivel'); io.unobserve(e.target); }
}), { threshold: 0.12 });
$$('.reveal').forEach(el => {
  const irmaos = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
  el.style.setProperty('--atraso', Math.min(irmaos.indexOf(el), 5) * 90 + 'ms');
  io.observe(el);
});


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
    ['Camarão', 'Coxinha de camarão com catupiry citada nas avaliações.', 'fim de semana'],
    ['Salada de batata com bacalhau', 'Fria, fresca e procurada pelo nome.', 'queridinho'],
  ],
  saladas: [
    ['Linha de saladas frescas', 'Folhas, legumes e molhos montados na hora.', 'fresco'],
    ['Pratos frios', 'Variedade fria pra abrir o almoço leve.', 'fresco'],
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
};
const pratosEl = $('#pratos');
function mostraAba(chave) {
  pratosEl.innerHTML = CARDAPIO[chave].map(([nome, desc, tag], i) =>
    `<article class="prato"><h3>${nome}</h3><p>${desc}</p><span class="tag">${tag}</span></article>`).join('');
}
$$('.abas [role=tab]').forEach(btn => btn.addEventListener('click', () => {
  $$('.abas [role=tab]').forEach(b => b.setAttribute('aria-selected', b === btn));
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
grid.innerHTML = FOTOS.map(([src, leg], i) =>
  `<button data-foto="${i}" aria-label="Ampliar: ${leg}"><img src="${src}" alt="${leg}" loading="lazy"><figcaption>${leg}</figcaption></button>`).join('');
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
  {id:'enc-mar', cat:'fds', nome:'Encomenda frutos do mar', desc:'Salmão ao maracujá, moqueca ou bacalhau do fim de semana, pra retirar.', preco:44.90, img:'assets/moqueca.jpg', tag:'sáb · dom · feriado'},
  {id:'enc-feijoada', cat:'fds', nome:'Feijoada de sábado', desc:'A clássica da casa em porção pra levar, com couve, laranja e farofa.', preco:39.90, img:'assets/feijoada.jpg', tag:'sábado'},
  {id:'enc-salmao', cat:'fds', nome:'Salmão ao maracujá', desc:'Assinatura da casa em encomenda de fim de semana.', preco:46.90, img:'assets/salmao.jpg', tag:'sáb · dom · feriado'},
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
  return `<span class="stepper"><button data-menos="${p.id}" aria-label="Diminuir ${p.nome}">${'−'}</button><b>${q}</b><button data-mais="${p.id}" aria-label="Aumentar ${p.nome}">+</button></span>`;
}
function mostraProdutos(cat) {
  produtosEl.innerHTML = PRODUTOS.filter(p => p.cat === cat).map((p, i) => `
    <article class="produto">
      <img src="${p.img}" alt="${p.nome}" loading="lazy">
      <div class="produto-corpo">
        <span class="tag">${p.tag}</span><h3>${p.nome}</h3><p>${p.desc}</p>
        <div class="produto-rodape">
          <span class="preco">${fmt(p.preco)}<small>[a confirmar]</small></span>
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
      <span class="stepper"><button data-menos="${id}" aria-label="Diminuir">${'−'}</button><b>${q}</b><button data-mais="${id}" aria-label="Aumentar">+</button></span></div>`;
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
document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]'), mais = e.target.closest('[data-mais]'), menos = e.target.closest('[data-menos]');
  if (add) {
    sacola.set(add.dataset.add, 1);
    const p = PRODUTOS.find(x => x.id === add.dataset.add);
    atualizaSacola(); toast(`${p.nome} entrou na sacola`);
  } else if (mais) {
    sacola.set(mais.dataset.mais, (sacola.get(mais.dataset.mais) || 0) + 1); atualizaSacola();
  } else if (menos) {
    const q = (sacola.get(menos.dataset.menos) || 0) - 1;
    q <= 0 ? sacola.delete(menos.dataset.menos) : sacola.set(menos.dataset.menos, q);
    atualizaSacola();
  }
});
function abreSacola(abrir) {
  $('#sacola').classList.toggle('aberta', abrir);
  $('#sacola').setAttribute('aria-hidden', !abrir);
  const veu = $('#sacolaVeu');
  if (abrir) { veu.hidden = false; requestAnimationFrame(() => veu.classList.add('mostra')); }
  else { veu.classList.remove('mostra'); setTimeout(() => veu.hidden = true, 350); }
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
