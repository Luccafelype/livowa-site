// Link da bio e do Direct: um endereço, vários testes. Desde 01/11 o Lucca escolhe o tema e a % de cada teste na aba
// Portas da consulta privada (tabela public.rotas, lida pela RPC pública rota_ler). Se o banco não responder em 1,5 s,
// vale a RESERVA abaixo (o estado de 31/10).
//   ?canal=direct   usa a rota do Direct (as campanhas do OpenReply mandam assim); sem canal = bio
//   ?camp=PERNAS    a campanha pode ter um teste fixo (definido na aba Portas) ou seguir as % do Direct
//   ?f=<id>         força um teste (link mandado à mão; ?f=pele2 abre a pele nova; ?f=emag abre o emagrecimento; ?f=tipos o dos 4 tipos; ?f=escada a idade do condicionamento, 07/12)
// Pele A/B (01/11, pedido do Lucca): a fatia "pele" das Portas se divide entre a selfie de /idade (pele) e o funil novo
// /pele2 (pele2), PELE2_PCT % para o pele2, sorteado uma vez por aparelho. Sem mexer no banco: a aba Portas continua
// com um só número para a pele. Desligar = PELE2_PCT = 0. Comparar na aba Funil: botão Pele (teste-pele) × Pele 2.
const analyticsPronto = import('/comece/funnel-analytics.js');   // 02/11: em paralelo com o banco (antes o banco esperava o arquivo)
const SUPA = 'https://vfzbtnrqbdkfjzhqkiiu.supabase.co', CHAVE = 'sb_publishable_YD3iJdsZlE3gjXM1DdmszA_G9mDNf-K';
const DESTINOS = {
  longevidade: { pele:'/idade/?pele=1', quiz:'/longevidade/', teste:'/idade/', braco:'/braco/', pele2:'/pele2/', pelenova:'/pele/', escada:'/escada/' },
  emagrecimento: { emag:'/emagrecimento/', tipos:'/tipos/' },   // 02/11: teste do emagrecimento (funnelId teste-emagrecimento). Salvar o tema na aba Portas pede a edge com emagrecimento:['emag'] (OPERACOES/funis.md). 22/11: tipos = teste dos 4 tipos (funnelId teste-tipos; campanhas TESTE e TIPO, presas ao post do vídeo)
};
const RESERVA = {
  bio:    { tema:'longevidade', pesos:{ pele:100, quiz:0, teste:0, braco:0 }, fixo:null },   // 23/11 (Lucca): a bio abre SÓ o teste da pele (era 50 pele/50 quiz; o quiz mostrava o teste das pernas)
  direct: { tema:'longevidade', pesos:{ pele:25, quiz:25, teste:0, braco:50 }, fixo:null },
};
const CAMP_RESERVA = { PERNAS:'braco', MUSCULO:'braco', PELE:'pele', IDADE:'quiz', POTENCIA:'braco', TESTE:'tipos', TIPO:'tipos', ESCADA:'escada' };   // 10/11 D1: PERNAS leva ao braço; 22/11: os links das campanhas já levam f= (POTENCIA braco, TESTE/TIPO tipos); aqui é a reserva
const PELE2_PCT = 100;   // 03/11, Lucca: "pode deixar a pele 2". A pele antiga (/idade/?pele=1) sai do sorteio; continua no ar e abre com ?f=pele. Voltar ao A/B = 50
const q = new URLSearchParams(location.search);
const canal = q.get('canal') === 'direct' ? 'direct' : 'bio', camp = (q.get('camp') || '').toUpperCase() || null;

async function lerRota(){
  try {
    const r = await fetch(SUPA + '/rest/v1/rpc/rota_ler', { method:'POST', signal: AbortSignal.timeout(1500),   // 03/11: a RPC leva 0,75-0,87 s; com 0,9 s, 2 em cada 4 entradas caíam na RESERVA e ignoravam a aba Portas
      headers:{ apikey: CHAVE, 'Content-Type':'application/json' }, body: JSON.stringify({ p_canal: canal, p_camp: camp }) });
    if (!r.ok) throw 0;
    const j = await r.json();
    if (!j || !DESTINOS[j.tema]) throw 0;
    return { tema: j.tema, pesos: j.pesos || {}, fixo: j.fixo || null, fonte:'banco' };
  } catch { const x = RESERVA[canal]; return { ...x, fixo: camp ? (CAMP_RESERVA[camp] || null) : null, fonte:'reserva' }; }
}
const rota = await lerRota();
let tema = rota.tema, cat = DESTINOS[tema];
let lista = Object.entries(rota.pesos).filter(([id, p]) => cat[id] && p > 0);
// 10/11, D1 do Lucca ("pode sair"): o teste das pernas (/idade/) sai do funil. A fatia "teste" da aba Portas vai para o
// braço e a campanha fixa em "teste" (PERNAS) abre o braço; ?f=teste (link mandado à mão) continua abrindo as pernas.
if (cat.braco){ const t = lista.find(([b]) => b === 'teste'); if (t){ lista = lista.filter(([b]) => b !== 'teste'); const b = lista.find(([x]) => x === 'braco'); if (b) b[1] += t[1]; else lista.push(['braco', t[1]]); } }
if (rota.fixo === 'teste') rota.fixo = 'braco';
if (!lista.length){ tema = 'longevidade'; cat = DESTINOS.longevidade; lista = Object.entries(RESERVA.bio.pesos).filter(([, p]) => p > 0); }   // tema sem isca: não deixa a pessoa sem destino
const todos = { ...DESTINOS.longevidade, ...DESTINOS.emagrecimento };
const chave = 'livowa_braco_' + canal + '_' + tema;
// 27/11: entrada por pasta (/comece/tipos/ = ?f=tipos), cada uma com título e imagem próprios na prévia do Instagram
const fPasta = (location.pathname.match(/^\/comece\/([a-z0-9]+)\/?$/) || [])[1];
if (fPasta && !q.get('f') && todos[fPasta]) q.set('f', fPasta);
let id = q.get('f');
if (!todos[id]) id = rota.fixo && todos[rota.fixo] ? rota.fixo : null;
if (!id){
  try { id = localStorage.getItem(chave); } catch {}
  if (!lista.some(([b]) => b === id)){   // teste que saiu da divisão não prende mais a pessoa
    let r = Math.random() * lista.reduce((a, [, p]) => a + p, 0);
    id = lista.find(([, p]) => (r -= p) < 0)[0];
  }
  try { localStorage.setItem(chave, id); } catch {}
}
// 11/11, Lucca: a pele principal é a nova (/pele/, idade e vitalidade); a pele2 fica de reserva. Voltar à pele2 = PELE_PRINCIPAL = null
const PELE_PRINCIPAL = 'pelenova';
if (id === 'pele' && q.get('f') !== 'pele' && PELE_PRINCIPAL) id = PELE_PRINCIPAL;
// a pele sorteada (ou fixa por campanha) vira pele ou pele2; ?f=pele / ?f=pele2 não sorteiam
if (id === 'pele' && q.get('f') !== 'pele' && PELE2_PCT > 0){
  let lado = null;
  try { lado = localStorage.getItem('livowa_pele_ab'); } catch {}
  if (PELE2_PCT >= 100) lado = 'pele2';   // quem já tinha sorteado a pele antiga também passa para a pele2
  if (lado !== 'pele' && lado !== 'pele2'){ lado = Math.random()*100 < PELE2_PCT ? 'pele2' : 'pele'; try { localStorage.setItem('livowa_pele_ab', lado); } catch {} }
  id = lado;
}
const url = todos[id];
// 23/11 (Lucca): quem vem da BIO para a pele vê a 1ª página falando de idade biológica (a bio promete "Descubra sua idade
// biológica"); só a capa muda, e só neste link. Campanha do Direct e ?f= mantêm a capa de sempre.
const capaBio = canal === 'bio' && !camp && !q.get('f') && id === 'pelenova';
try { const Analytics = await Promise.race([analyticsPronto, new Promise((_, n) => setTimeout(n, 300))]);
  Analytics.init({ enabled:true, funnelId:'link-bio', variant:id, supabaseUrl:SUPA, supabaseKey:CHAVE });
  Analytics.track('view', { stepId:'roteador', valueText:`${canal}:${tema}${camp ? ':' + camp : ''}:${rota.fonte}` }); } catch {}
['f', 'camp'].forEach(x => q.delete(x)); q.set('v', id); q.set('canal', canal); if (capaBio) q.set('capa', 'bio');   // sem ?sid: cada funil abre a própria sessão. 03/11: canal=bio|direct segue para o teste (a ponte da bio, /assets/js/ponte.js, só aparece com canal=bio)
if (!q.has('utm_source')) q.set('utm_source', canal === 'direct' ? 'ig_direct' : 'ig_bio');
if (camp && !q.has('utm_campaign')) q.set('utm_campaign', camp.toLowerCase());
// o sid da bio fica na aba; apagar para o funil abrir sessão nova e não cair na linha 'link-bio' do resumo
setTimeout(() => { try { sessionStorage.removeItem('livowa_sid'); } catch {} location.replace(url + (url.includes('?') ? '&' : '?') + q); }, 60);   // dá tempo do evento sair (keepalive)
