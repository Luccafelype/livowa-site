// livowa.com/escada (07/12/2026) · teste da ESCADA: a idade do condicionamento, pela conta sem exercício do estudo HUNT
// (Noruega). Vídeo do Lucca: "Comenta ESCADA que eu te mando". Conta, fontes e limites:
// livowa-empresa/tarefas/escada-vo2.md e tarefas/escada-vo2/pesquisa.md.
// CONTA (igual à calculadora oficial da NTNU, worldfitnesslevel.org/all.js, conferida no código; coeficientes do VO2 =
// Nes 2011 MSSE, reproduzidos em Peterman 2020 JAHA Tab. 1, PMC7428991; no artigo a cintura é 0,369/0,259, o site usa
// 0,37/0,258). A conversão VO2 → idade e a média por idade existem SÓ no código da calculadora (não achamos artigo).
// Erro do modelo (Nes 2011): SEE 5,7 (homem) e 5,1 (mulher) mL/kg/min → a idade é estimativa grosseira; na tela: "não é exame".
// A/B do fim (ideia do Lucca, 07/12): A = resultado na tela; B = resultado pela conversa (Direct). B só com B_LIGADO.
// Regras: sem promessa, sem "grátis"/"consulta", sem "vídeo", fim com UMA ação (cartão verde), sem relógio de prazo.
// Texto: sem aspas retas dentro de frase.
import * as Analytics from '/idade/funnel-analytics.js';
import { dicaDirect } from '/assets/js/dica-direct.js?v=3';

const $ = id => document.getElementById(id);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const Q = new URLSearchParams(location.search);
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);

// ---------- A/B do fim ----------
const B_LIGADO = false;   // 07/12: espera a resposta do Lucca (RESPONDER 12). true = 50/50 sorteado uma vez por aparelho
function variante(){
  const f = (Q.get('r') || '').toLowerCase();
  if (f === 'a' || f === 'b') return f;   // forçar à mão (teste)
  if (!B_LIGADO) return 'a';
  let v = null; try { v = localStorage.getItem('livowa_escada_ab'); } catch {}
  if (v !== 'a' && v !== 'b'){ v = Math.random() < 0.5 ? 'a' : 'b'; try { localStorage.setItem('livowa_escada_ab', v); } catch {} }
  return v;
}
const VAR = variante();

const SUPA_URL = 'https://vfzbtnrqbdkfjzhqkiiu.supabase.co', SUPA_KEY = 'sb_publishable_YD3iJdsZlE3gjXM1DdmszA_G9mDNf-K';   // chave pública
const PONTE = window.lvPonte?.props?.() || {};
const track = (tipo, o = {}) => Analytics.track(tipo, { ...o, props:{ ...(o.props || {}), versao:'v2', fim:VAR, ...PONTE } });
Analytics.init({ enabled:true, funnelId:'teste-escada', variant:Q.get('v') || 'direto', supabaseUrl:SUPA_URL, supabaseKey:SUPA_KEY });
track('view');
const WHATSAPP = '5562991774809';

const R = {};   // respostas
let codigo = null, RES = null;
const ALFA = 'ACDEFGHJKMNPQRTUVWXY34679';
function meuCodigo(){ if (!codigo){ const a = crypto.getRandomValues(new Uint8Array(4)); codigo = 'LV-' + [...a].map(x => ALFA[x % ALFA.length]).join(''); } return codigo; }
const nome1 = () => (R.nome || '').trim().split(/\s+/)[0] || '';
function nomeBonito(){ const n = nome1(); return n ? n[0].toLocaleUpperCase('pt-BR') + n.slice(1) : ''; }
const fem = () => R.sexo !== 'm';
const g = (f, m) => fem() ? f : m;
const cap = t => t ? t[0].toLocaleUpperCase('pt-BR') + t.slice(1) : '';

// =====================================================================
// A CONTA (worldfitnesslevel.org/all.js; ver o cabeçalho)
// =====================================================================
function vo2(sexo, idade, cintura, fc, pa){
  return sexo === 'm'
    ? 100.27 + 0.226 * pa - 0.296 * idade - 0.37 * cintura - 0.155 * fc
    : 74.736 + 0.198 * pa - 0.247 * idade - 0.258 * cintura - 0.114 * fc;
}
const idadeCond = (sexo, v) => sexo === 'm' ? 160.7 - 2.513 * v : 155.8 - 3.049 * v;   // a calculadora mostra 20 a 75
const mediaIdade = (sexo, idade) => sexo === 'm' ? 63.6 - 0.393 * idade : 51.6 - 0.328 * idade;
function calcularConta(){
  const freq = +R.freq || 0, dur = freq ? (+R.dur || 1) : 0, int = freq ? (+R.int || 1) : 0;
  const pa = freq * dur * int;   // 0 a 45
  const v = vo2(R.sexo, R.idade, R.cintura, R.fc, pa);
  const bruta = idadeCond(R.sexo, v);
  const ic = Math.min(75, Math.max(20, Math.round(bruta)));
  const media = mediaIdade(R.sexo, R.idade);
  const pct = v / media * 100;
  const faixa = pct >= 100 ? 'acima' : pct >= 85 ? 'pouco_abaixo' : 'abaixo';
  return { pa, vo2:Math.round(v * 10) / 10, idadeCond:ic, menos20:bruta < 20, mais75:bruta > 75, dif:ic - R.idade,
           media:Math.round(media * 10) / 10, pct:Math.round(pct), faixa };
}

const ROT = {
  incomodo:{ escada:'cansar fácil na escada ou na subida', disposicao:'falta de disposição no dia a dia', coracao:'cuidar do coração', voltar:'voltar a me exercitar', viver:'viver mais e melhor' },
  freq:{ 0:'quase nunca', 1:'1 vez por semana', 2:'2 a 3 vezes por semana', 3:'quase todo dia' },
  dur:{ 1:'menos de 30 min', 1.5:'30 min ou mais' },
  int:{ 1:'leve', 5:'ofegante e suando', 10:'perto do limite' },
};

// ---------- telas ----------
const ORDEM = ['capa', 'idade', 'nome', 'estudo', 'cintura', 'fc', 'freq', 'dur', 'int', 'incomodo', 'carregando', 'resultado'];
const UM = ['freq', 'dur', 'int', 'incomodo'];   // uma escolha (avança sozinho)
const BARRA = ORDEM;
const pBarra = s => { const i = BARRA.indexOf(s === 'trava' ? 'resultado' : s); return i < 0 ? null : Math.log(i + 2) / Math.log(BARRA.length + 1); };
const LIMITE = [0, (pBarra('estudo') + pBarra('cintura')) / 2, (pBarra('int') + pBarra('incomodo')) / 2, 1];
(function montarBarra(){ [...$('barra').querySelectorAll('.b-trilho i')].forEach((el, k) => { el.style.flex = `${LIMITE[k + 1] - LIMITE[k]} 1 0`; }); })();
function pintarBarra(s){
  const p = pBarra(s); if (p == null) return;
  [...$('barra').querySelectorAll('.b-trilho i')].forEach((el, k) => {
    el.firstElementChild.style.width = Math.round(Math.max(0, Math.min(1, (p - LIMITE[k]) / (LIMITE[k + 1] - LIMITE[k]))) * 100) + '%';
  });
  window.__barra = Math.round(p * 100);
}
// quem marcou "quase nunca" pula duração e intensidade
const pula = s => (s === 'dur' || s === 'int') && +R.freq === 0;

let cur = 'capa';
const FIM = ['capa', 'carregando', 'resultado', 'trava'];
function show(s){
  if (cur === 'fc' && s !== 'fc') pararPulso();
  document.querySelectorAll('.screen').forEach(el => el.hidden = el.dataset.s !== s);
  cur = s;
  track('step_view', { stepId:s, stepIndex:ORDEM.indexOf(s) });
  $('back').classList.toggle('some', FIM.includes(s));
  pintarBarra(s);
  const cta = $('cta'), c2 = $('cta-2');
  $('cta-bar').hidden = FIM.includes(s);
  cta.hidden = false; c2.hidden = true; cta.classList.remove('off');
  cta.textContent = 'Continuar';
  document.querySelectorAll('.nm').forEach(el => { el.textContent = nome1() ? nomeBonito() + ', ' : ''; ajustarMaiuscula(el); });
  document.querySelectorAll('.ao').forEach(el => { el.textContent = g('a', 'o'); });
  if (s === 'idade') posicionar('idade');
  if (s === 'cintura') posicionar('cintura');
  if (s === 'fc') prepararFc();
  if (s === 'nome'){ cta.classList.toggle('off', nome1().length < 2); c2.hidden = false; c2.textContent = 'Pular'; }
  if (UM.includes(s)) cta.classList.toggle('off', R[s] == null);
  if (s === 'resultado') prepararFechamento();
  if (s === 'trava') prepararTrava();
  window.scrollTo(0, 0);
  requestAnimationFrame(medirBarra);
}
function ajustarMaiuscula(el){
  const t = el.nextSibling; if (!t || t.nodeType !== 3) return;
  const s = t.textContent; if (!s) return;
  t.textContent = (nome1() ? s[0].toLocaleLowerCase('pt-BR') : s[0].toLocaleUpperCase('pt-BR')) + s.slice(1);
}
function medirBarra(){ const b = $('cta-bar'); document.documentElement.style.setProperty('--cta-h', (b.hidden ? 0 : b.offsetHeight) + 'px'); }
addEventListener('resize', medirBarra);
function acimaDoTeclado(){
  const vv = window.visualViewport; if (!vv) return;
  const a = document.activeElement, digitando = !!a && a.tagName === 'INPUT' && a.type === 'text';
  const kb = digitando ? Math.max(0, Math.round(document.documentElement.clientHeight - (vv.height + vv.offsetTop))) : 0;
  const on = kb > 60;
  document.documentElement.style.setProperty('--kb', (on ? kb : 0) + 'px');
  document.body.classList.toggle('teclado', on);
}
if (window.visualViewport){ visualViewport.addEventListener('resize', acimaDoTeclado); visualViewport.addEventListener('scroll', acimaDoTeclado); }
addEventListener('focusin', () => setTimeout(acimaDoTeclado, 60));
addEventListener('focusout', () => setTimeout(acimaDoTeclado, 60));
if ('ResizeObserver' in window) new ResizeObserver(medirBarra).observe($('cta-bar'));
function proxima(){
  let i = ORDEM.indexOf(cur) + 1;
  while (pula(ORDEM[i])) i++;
  if (ORDEM[i] === 'carregando') return calcular();
  show(ORDEM[i]);
}
$('back').addEventListener('click', () => {
  if (cur === 'fc' && fcModo === 'contando'){ pararPulso(); return modoFc('medir'); }
  let i = ORDEM.indexOf(cur) - 1;
  while (i > 0 && pula(ORDEM[i])) i--;
  if (i >= 0) show(ORDEM[i]);
});

// ---------- rodas (o mesmo componente do /tipos/ e do /pele/) ----------
const H = 44;
const como = {};
function roda(id, de, ate){
  const w = $(id), itens = [], key = id.slice(2);
  for (let v = de; v <= ate; v++){
    const d = document.createElement('div'); d.textContent = v; d.id = `${id}-${v}`;
    d.setAttribute('role', 'option'); d.setAttribute('aria-selected', 'false'); w.appendChild(d); itens.push(d);
  }
  let mao = false, valor = null;
  const pick = () => {
    const i = Math.max(0, Math.min(itens.length - 1, Math.round(w.scrollTop / H)));
    if (valor === de + i) return;
    if (valor != null){ const a = itens[valor - de]; a.classList.remove('sel'); a.setAttribute('aria-selected', 'false'); }
    valor = de + i; itens[i].classList.add('sel'); itens[i].setAttribute('aria-selected', 'true');
    w.setAttribute('aria-activedescendant', itens[i].id);
    R[key] = valor;
    if (mao) como[key] = como[key] || 'rolou';
  };
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(ev => w.addEventListener(ev, () => { mao = true; }, { passive:true }));
  w.addEventListener('scroll', pick, { passive:true });
  w.addEventListener('keydown', e => {
    const passo = { ArrowDown:1, ArrowUp:-1, PageDown:10, PageUp:-10 }[e.key];
    if (passo){ e.preventDefault(); w.scrollTo({ top:(Math.max(de, Math.min(ate, valor + passo)) - de) * H, behavior:'smooth' }); }
    else if (e.key === 'Enter'){ e.preventDefault(); if (!como[key]) como[key] = 'confirmou'; $('cta').click(); }
  });
  itens.forEach((d, j) => d.addEventListener('click', () => {
    mao = true;
    if (de + j === valor){ if (!como[key]) como[key] = 'confirmou'; }
    else w.scrollTo({ top:j * H, behavior:'smooth' });
  }));
  return {
    get valor(){ return valor; },
    set(v){ mao = false; w.scrollTop = (Math.max(de, Math.min(ate, v)) - de) * H; pick(); },
    pronta: () => w.clientHeight > 0,
  };
}
// 18 a 90: o modelo foi feito em adultos de 19 a 90 anos (Nes 2011)
const RODA = { idade:roda('w-idade', 18, 90), cintura:roda('w-cintura', 50, 170), fc:roda('w-fc', 35, 130) };
// ponto de partida da roda (não é dado da pessoa)
const PADRAO = { f:{ idade:40, cintura:85, fc:72 }, m:{ idade:40, cintura:95, fc:70 } };
function posicionar(...ks){
  const p = PADRAO[R.sexo] || PADRAO.f;
  requestAnimationFrame(() => ks.forEach(k => { if (RODA[k].pronta()) RODA[k].set(como[k] && R[k] != null ? R[k] : p[k]); }));
}

// ---------- o batimento: cronômetro de 30 s (caminho principal, 19/12) ou a roda ("Já sei o meu") ----------
// Modos da tela fc: medir (o relógio parado em 30) → contando (3-2-1 e 30 s) → contou (ela digita as batidas; × 2) · sei (roda).
const SEG = 30, CONTA_MIN = 18, CONTA_MAX = 65;   // 18-65 batidas em 30 s = 36-130 por minuto (a faixa da roda)
let pulsoIv = null, fcModo = 'medir';
function anelPulso(frac){ $('pulso-c').style.strokeDashoffset = (PERIM * (1 - frac)).toFixed(1); }
function modoFc(m){
  fcModo = m;
  const cta = $('cta'), c2 = $('cta-2');
  $('fc-medir').hidden = m === 'sei'; $('fc-sei').hidden = m !== 'sei';
  $('pulso-rel').hidden = m === 'contou'; $('pulso-conta').hidden = m !== 'contou'; $('fc-dica').hidden = m === 'contou'; $('fc-tit').hidden = m === 'contou';
  $('cta-bar').hidden = m === 'contando';
  cta.classList.remove('off'); c2.hidden = false;
  if (m === 'medir'){
    $('relogio').textContent = SEG; $('pulso-txt').textContent = `${SEG} segundos`; anelPulso(1);
    cta.textContent = 'Começar o cronômetro'; c2.textContent = 'Já sei o meu batimento';
  }
  if (m === 'contou'){ cta.textContent = 'Continuar'; c2.textContent = 'Medir de novo'; validarConta(); }
  if (m === 'sei'){ cta.textContent = 'Continuar'; c2.textContent = 'Medir com o cronômetro'; posicionar('fc'); }
  requestAnimationFrame(medirBarra);
}
function prepararFc(){
  pararPulso();
  modoFc(R.fcComo === 'mediu' && R.conta ? 'contou' : R.fcComo && R.fcComo !== 'mediu' ? 'sei' : 'medir');
}
function pararPulso(){ clearInterval(pulsoIv); pulsoIv = null; }
function iniciarPulso(){
  const RAPIDO = Q.has('rapido') && LOCAL, PASSO = RAPIDO ? 40 : 1000;
  track('answer', { stepId:'pulso', valueText:'comecou' });
  modoFc('contando');
  let prep = 3, s = SEG;
  $('relogio').textContent = prep; $('pulso-txt').textContent = 'Prepare-se para contar'; anelPulso(1);
  pulsoIv = setInterval(() => {
    if (prep > 1){ prep--; $('relogio').textContent = prep; return; }
    if (prep === 1){ prep = 0; $('relogio').textContent = s; $('pulso-txt').textContent = 'Conte as batidas'; try { navigator.vibrate?.(80); } catch {} return; }
    s--; $('relogio').textContent = Math.max(0, s); anelPulso(Math.max(0, s) / SEG);
    if (s <= 0) fimPulso();
  }, PASSO);
}
function fimPulso(){
  pararPulso(); try { navigator.vibrate?.(300); } catch {}
  $('relogio').textContent = '0'; anelPulso(0); $('pulso-txt').textContent = 'Pare de contar';
  setTimeout(() => { if (cur !== 'fc' || fcModo !== 'contando') return; R.conta = null; $('conta').value = ''; modoFc('contou'); $('conta').focus({ preventScroll:true }); }, 900);
}
function validarConta(){
  const n = parseInt($('conta').value, 10), ok = n >= CONTA_MIN && n <= CONTA_MAX;
  R.conta = ok ? n : null;
  $('pulso-bpm').innerHTML = ok ? `Seu batimento: <b>${n * 2} por minuto</b> <span class="nota">(${n} em 30 segundos × 2)</span>`
    : $('conta').value && n > 0 ? 'Esse número parece fora do comum. Confira ou meça de novo.' : '';
  $('cta').classList.toggle('off', !ok);
}
$('conta').addEventListener('input', () => { $('conta').value = $('conta').value.replace(/\D/g, '').slice(0, 3); validarConta(); });
$('conta').addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); $('conta').blur(); $('cta').click(); } });

// ---------- nome ----------
$('nome').addEventListener('input', () => { R.nome = $('nome').value.replace(/[<>]/g, '').slice(0, 40); $('cta').classList.toggle('off', nome1().length < 2); });
$('nome').addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); $('cta').click(); } });

// ---------- opções de uma escolha (avançam sozinhas) ----------
function ligarOpcoes(box){
  const tela = box.closest('.screen')?.dataset.s;
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    const q = box.dataset.q, v = b.dataset.v;
    R[q] = v;
    box.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    track('answer', { stepId:q, valueText:v });
    $('cta').classList.remove('off');
    setTimeout(() => { if (cur === tela) proxima(); }, 260);
  });
}

// ---------- botões principais ----------
$('cta').addEventListener('click', () => {
  if ($('cta').classList.contains('off')){ if (cur === 'nome') $('nome').focus(); return; }
  if (cur === 'nome'){ R.nome = nomeBonito(); track('answer', { stepId:'nome', valueText:'ok' }); return proxima(); }
  if (cur === 'idade'){ track('answer', { stepId:'idade', valueText:String(R.idade), props:{ como:como.idade || 'padrao' } }); return proxima(); }
  if (cur === 'cintura'){ track('answer', { stepId:'cintura', valueText:String(R.cintura), props:{ como:como.cintura || 'padrao' } }); return proxima(); }
  if (cur === 'fc'){
    if (fcModo === 'medir') return iniciarPulso();
    if (fcModo === 'contou'){ if (!R.conta) return $('conta').focus(); R.fc = R.conta * 2; R.fcComo = 'mediu'; track('answer', { stepId:'fc', valueText:String(R.fc), props:{ como:'mediu', batidas30s:R.conta } }); return proxima(); }
    if (fcModo === 'sei'){ R.fcComo = como.fc || 'padrao'; track('answer', { stepId:'fc', valueText:String(R.fc), props:{ como:R.fcComo } }); return proxima(); }
    return;
  }
  if (UM.includes(cur) || cur === 'estudo') return proxima();
});
$('cta-2').addEventListener('click', () => {
  if (cur === 'nome'){ R.nome = ''; $('nome').value = ''; track('answer', { stepId:'nome', valueText:'pulou' }); proxima(); }
  else if (cur === 'fc'){
    if (fcModo === 'medir'){ track('answer', { stepId:'fc', valueText:'sei' }); modoFc('sei'); }
    else { track('answer', { stepId:'fc', valueText:'medir' }); R.conta = null; modoFc('medir'); }
  }
});

// ---------- carregamento ----------
const PERIM = 326.7;
function progresso(p){ $('prog-c').style.strokeDashoffset = (PERIM * (1 - p / 100)).toFixed(1); $('prog-pct').textContent = `${Math.round(p)}%`; }
async function calcular(){
  const TIT = ['Lendo as suas respostas…', 'Aplicando a conta do estudo HUNT…', 'Comparando com a média da sua idade…', 'Calculando a idade do seu condicionamento…'];
  show('carregando'); progresso(0);
  const RAPIDO = Q.has('rapido') && LOCAL;
  let pct = 0, k = -1;
  await new Promise(res => { const t = setInterval(() => {
    pct = Math.min(100, pct + (RAPIDO ? 25 : 1.6)); progresso(pct);
    const kk = Math.min(TIT.length - 1, Math.floor(pct / (100 / TIT.length)));
    if (kk !== k){ k = kk; const el = $('prog-tit'); el.textContent = TIT[k]; el.classList.remove('troca'); void el.offsetWidth; el.classList.add('troca');
      [...$('prog-dots').children].forEach((d, i) => d.classList.toggle('on', i === k)); }
    if (pct >= 100){ clearInterval(t); res(); }
  }, RAPIDO ? 40 : 100); });
  await new Promise(res => setTimeout(res, RAPIDO ? 50 : 350));
  RES = calcularConta();
  montarResultado();
  track('complete', { stepId:VAR === 'b' ? 'trava' : 'resultado', stepIndex:ORDEM.indexOf('resultado'), valueText:String(RES.idadeCond),
    props:{ codigo:meuCodigo(), variante:VAR, idade_cond:RES.idadeCond, idade:R.idade, dif:RES.dif, vo2:RES.vo2, media:RES.media,
            pct:RES.pct, faixa:RES.faixa, pa:RES.pa, respostas:respostasLimpa() } });
  show(VAR === 'b' ? 'trava' : 'resultado');
}

// ---------- resultado (A) ----------
const anos = n => `${n} ano${n === 1 ? '' : 's'}`;
function frasesIdade(){
  const { idadeCond:ic, dif, menos20, mais75 } = RES;
  const numero = menos20 ? 'menos de 20' : mais75 ? 'mais de 75' : String(ic);
  const comp = mais75 && dif > 0 ? 'acima da sua idade' : menos20 && dif < 0 ? 'abaixo da sua idade'
    : dif > 0 ? `${anos(dif)} acima da sua idade` : dif < 0 ? `${anos(-dif)} abaixo da sua idade` : 'igual à sua idade';
  return { numero, comp };
}
function montarResultado(){
  const nome = nomeBonito(), { numero, comp } = frasesIdade(), { dif, vo2:v, media, faixa } = RES;
  $('r-idade').innerHTML = `<p class="nota">${nome ? esc(nome) + ', a' : 'A'} idade do seu condicionamento é</p>
    <p class="numero">${esc(numero)}<span>anos</span></p>
    <p class="compara${dif > 0 ? ' acima' : ''}">${esc(cap(comp))}</p>
    <div class="duas-idades"><div><span class="nota">Sua idade</span><b>${R.idade}</b></div><div class="sua"><span class="nota">Seu condicionamento</span><b>${RES.menos20 ? '&lt;20' : RES.mais75 ? '75+' : RES.idadeCond}</b></div></div>`;
  const FX = { acima:'acima da média', pouco_abaixo:'um pouco abaixo da média', abaixo:'abaixo da média' };
  $('r-folego').innerHTML = `<p><b>Seu fôlego está ${FX[faixa]} para ${g('uma mulher', 'um homem')} de ${R.idade} anos.</b></p>
    <p class="nota">Consumo máximo de oxigênio (VO₂ máx) estimado: ${fmt(v)} mL/kg/min. A média para a sua idade é ${fmt(media)}.</p>`;
  $('r-fonte').textContent = 'Estimativa pela conta do estudo HUNT (Noruega), não é exame. O teste de esteira mede de verdade.';
}
const fmt = n => String(Math.round(n)).replace('.', ',');
function respostasLimpa(){
  return { sexo:R.sexo, idade:R.idade, cintura:R.cintura, fc:R.fc, fc_como:R.fcComo || 'padrao', freq:+R.freq, dur:+R.freq ? +R.dur : null,
           int:+R.freq ? +R.int : null, incomodo:R.incomodo, nome:nomeBonito().slice(0, 40) };
}

// =====================================================================
// FECHAMENTO. A: cartão verde com UM botão (WhatsApp com a mensagem e o código) e o Direct embaixo.
// B: o Direct em 1º (copia a mensagem e abre a conversa), WhatsApp embaixo.
// =====================================================================
const sou = () => nomeBonito() ? `Sou ${g('a', 'o')} ${nomeBonito()}. ` : '';
function mensagem(){
  const inc = R.incomodo ? ` O que mais me incomoda: ${ROT.incomodo[R.incomodo]}.` : '';
  if (VAR === 'b') return `Oi, Dr. Lucca! ${sou()}Fiz o teste da escada, código ${meuCodigo()}. Quero receber o meu resultado.`;
  const { numero } = frasesIdade();
  return `Oi, Dr. Lucca! ${sou()}Fiz o teste da escada, código ${meuCodigo()}. Deu idade do condicionamento de ${numero} anos (tenho ${R.idade}).${inc} Quero saber por onde começar.`;
}
const linkWA = () => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem())}`;
function prepararFechamento(){
  const nome = nomeBonito(), acima = RES && RES.dif > 0;
  const tit = acima ? 'quer baixar a idade do seu condicionamento?' : 'quer manter o seu condicionamento em dia?';
  $('r-ponte-tit').textContent = nome ? `${nome}, ${tit}` : cap(tit);
  $('r-cta').href = linkWA();
}
function prepararTrava(){
  const nome = nomeBonito();
  $('t-tit').textContent = nome ? `${nome}, o seu resultado está pronto` : 'O seu resultado está pronto';
  $('t-wa').href = linkWA();
}
const fimProps = () => ({ escolha:'explicar', codigo:meuCodigo(), variante:VAR, idade_cond:RES?.idadeCond ?? null });
$('r-cta').addEventListener('click', () => { $('r-cta').href = linkWA(); track('cta_click', { stepId:'resultado', valueText:'explicar', props:{ canal:'whatsapp', ...fimProps() } }); });
$('cta-dm').addEventListener('click', e => abrirDirect(e, 'resultado'));
$('t-dm').addEventListener('click', e => abrirDirect(e, 'trava'));
$('t-wa').addEventListener('click', () => { $('t-wa').href = linkWA(); track('cta_click', { stepId:'trava', valueText:'resultado', props:{ canal:'whatsapp', ...fimProps() } }); });

// Direct: o Instagram não aceita texto pronto. Copia DENTRO do toque (exigência do iOS), avisa e deixa o link abrir o app.
function copiar(txt){
  let ok = false;
  try { const t = document.createElement('textarea'); t.value = txt; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.appendChild(t); t.select(); t.setSelectionRange(0, txt.length); ok = document.execCommand('copy'); t.remove(); } catch {}
  try { navigator.clipboard?.writeText(txt).catch(() => {}); } catch {}
  return ok;
}
let toastT = null;
const NO_INSTAGRAM = /Instagram/i.test(navigator.userAgent);
function abrirDirect(e, tela){
  const txt = mensagem(), copiou = copiar(txt);
  track('cta_click', { stepId:tela, valueText:tela === 'trava' ? 'resultado' : 'explicar', props:{ canal:'direct', copiou, noInstagram:NO_INSTAGRAM, ...fimProps() } });
  if (NO_INSTAGRAM){ e.preventDefault(); dicaDirect({ mensagem:txt, copiou, voz:false }); return; }
  if (copiou){ $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true; }, 6000); return; }
  e.preventDefault();
  $('aviso-msg').textContent = txt; $('aviso-link').href = 'https://ig.me/m/dr.luccamarques'; $('aviso-dm').hidden = false;
}
$('aviso-dm').addEventListener('click', ev => { if (ev.target === $('aviso-dm')) $('aviso-dm').hidden = true; });
$('aviso-link').addEventListener('click', () => { track('cta_click', { stepId:cur, valueText:'explicar|abrir', props:{ canal:'direct', ...fimProps() } }); setTimeout(() => { $('aviso-dm').hidden = true; }, 800); });

// ---------- início ----------
document.querySelectorAll('.opts[data-q]').forEach(ligarOpcoes);
show('capa');
window.__escada = { R, estado:() => ({ cur, codigo, res:RES, barra:window.__barra, variante:VAR, fcModo }), show, mensagem, calcularConta, ORDEM, fimPulso };
