// Batalha em andamento: o que é carregado, consultado e salvo
const fichas = carregar();
const monstros = carregarMonstros();
const CHAVE_LUTA = 'eterngears-batalha';
const area = document.getElementById('area');
let luta = null, atingido = null, novidade = false, rolagens = [];
try { luta = JSON.parse(localStorage.getItem(CHAVE_LUTA)); } catch {}

if (luta && !luta.todos.every((p) => !p.ficha || fichas.some((f) => f.id === p.ficha))) luta = null;

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fichaDe = (p) => fichas.find((f) => f.id === p.ficha);
const hp = (p) => { if (!p.ficha) return p.hp; const f = fichaDe(p); return f.hpAtual === '' ? calcular(f).hp ?? 0 : Number(f.hpAtual); };
const mudarHp = (p, delta) => { if (delta < 0) atingido = p.id; const max = p.ficha ? calcular(fichaDe(p)).hp ?? 0 : p.max; const v = Math.min(max, Math.max(0, hp(p) + delta)); if (p.ficha) fichaDe(p).hpAtual = v; else p.hp = v; };
const lado = (jog) => luta.todos.filter((p) => !!p.ficha === jog);
const frente = (jog) => lado(jog).filter((p) => p.frente);
const registrar = (t) => (novidade = true) && luta.log.unshift(`R${luta.rodada}: ${t}`);
const salvarTudo = () => { salvar(fichas); try { localStorage.setItem(CHAVE_LUTA, JSON.stringify(luta)); } catch {} };
