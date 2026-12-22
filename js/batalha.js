// Tela de batalha: até 3 contra 3 na frente, o resto na reserva
const fichas = carregar();
const monstros = carregarMonstros();
const CHAVE_LUTA = 'eterngears-batalha';
const area = document.getElementById('area');
let luta = null;
try { luta = JSON.parse(localStorage.getItem(CHAVE_LUTA)); } catch {}

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dado = (n) => 1 + Math.floor(Math.random() * n);
const rolar = (txt) => { const [, q, f, m] = String(txt).match(/(\d*)d(\d+)\s*([+-]\s*\d+)?/i) || []; if (!f) return 0; let t = Number((m || '0').replace(/\s/g, '')); for (let i = 0; i < (Number(q) || 1); i++) t += dado(Number(f)); return Math.max(0, t); };
const CAIXA = 'border border-metal bg-fundo px-2 py-1 max-w-full';
const botao = (r, a, extra = '') => `<button type="button" data-a="${a}" ${extra} class="border border-metal px-3 py-1 cursor-pointer disabled:opacity-40">${r}</button>`;
const entrada = (id, r, v = '', tipo = 'number') => `<label>${r} <input id="${id}" type="${tipo}" value="${esc(v)}" class="${CAIXA} ${tipo === 'number' ? 'w-20' : 'w-44'}"></label>`;
const opcoes = (id, lista) => `<select id="${id}" class="${CAIXA}">${lista.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('')}</select>`;
const val = (id) => document.getElementById(id)?.value ?? '';

const fichaDe = (p) => fichas.find((f) => f.id === p.ficha);
const hp = (p) => { if (!p.ficha) return p.hp; const f = fichaDe(p); return f.hpAtual === '' ? calcular(f).hp ?? 0 : Number(f.hpAtual); };
const mudarHp = (p, delta) => { const max = p.ficha ? calcular(fichaDe(p)).hp ?? 0 : p.max; const v = Math.min(max, Math.max(0, hp(p) + delta)); if (p.ficha) fichaDe(p).hpAtual = v; else p.hp = v; };
const lado = (jog) => luta.todos.filter((p) => !!p.ficha === jog);
const frente = (jog) => lado(jog).filter((p) => p.frente);
const registrar = (t) => luta.log.unshift(`R${luta.rodada}: ${t}`);
const salvarTudo = () => { salvar(fichas); try { localStorage.setItem(CHAVE_LUTA, JSON.stringify(luta)); } catch {} };

function novaRodada() {
    luta.rodada++; luta.vez = 0;
    for (const jog of [true, false]) {
        for (const p of frente(jog)) if (hp(p) <= 0) p.frente = false;
        for (const p of lado(jog)) if (!p.frente && hp(p) > 0 && frente(jog).length < 3) { p.frente = true; registrar(`${p.nome} entrou na frente`); }
    }
    const inimigos = frente(false);
    if (!inimigos.length || !frente(true).length) return;
    const media = Math.ceil(inimigos.reduce((t, p) => t + p.cd, 0) / inimigos.length);
    for (const p of frente(true)) {
        const f = fichaDe(p), nivel = f.nivel;
        const bonus = nivel <= 4 ? 0 : nivel <= 10 ? 1 : nivel <= 16 ? 2 : 3;
        f.reacao = Math.min(100, Number(f.reacao || 0) + media + bonus);
        p.usadas = 0;
    }
    luta.ordem = [...frente(true), ...inimigos].sort((a, b) => b.ini - a.ini).map((p) => p.id);
}

function passar() {
    do luta.vez++; while (luta.vez < luta.ordem.length && hp(luta.todos[luta.ordem[luta.vez]]) <= 0);
    if (luta.vez >= luta.ordem.length) novaRodada();
}

const ataquesDe = (p) => (p.ataques?.length ? p.ataques : [{ nome: 'Ataque', chance: 100, dano: p.dano || '1d4', efeito: '' }]);

function cartao(p, atual) {
    let extra = `${p.ia ? 'Esperto (você escolhe o alvo)' : 'Aleatório'} · CD ${p.cd}`, ca = p.ca, reacoes = '';
    if (p.ficha) {
        const f = fichaDe(p), c = calcular(f), custos = c.reacao.slice(1);
        ca = c.ca; extra = `Reação ${f.reacao || 0}/100`;
        reacoes = `<div class="flex flex-wrap gap-1 text-sm">${['Erro', 'Crítico', 'Ação Bônus', 'Defesa'].map((n, i) => botao(`${n} ${custos[i]}`, 'reagir', `data-id="${p.id}" data-c="${custos[i]}" ${f.reacao < custos[i] || p.usadas >= 2 || hp(p) <= 0 ? 'disabled' : ''}`)).join('')}${botao('Oportunidade 5', 'reagir', `data-id="${p.id}" data-c="5" ${f.reacao < 5 || p.usadas >= 2 || hp(p) <= 0 ? 'disabled' : ''}`)}</div>`;
    }
    return `<div class="bg-painel p-3 border-metal ${atual ? 'border-4' : 'border'}"><b>${esc(p.nome)}</b><p>HP ${hp(p)} · CA ${ca}${hp(p) <= 0 ? ' · Caído' : ''} ${botao('Ajustar HP', 'hp', `data-id="${p.id}"`)}</p><p class="text-sm">${extra}</p>${p.notas ? `<details class="text-sm"><summary>Ataques e traços</summary><p class="whitespace-pre-line">${esc(p.notas)}</p></details>` : ''}${reacoes}</div>`;
}

function acoes(p) {
    const alvos = (jog) => frente(jog).filter((a) => hp(a) > 0).map((a) => [a.id, a.nome]);
    if (!p.ficha) return `<p>Alvo: ${opcoes('alvo', p.ia ? alvos(true) : [['', 'aleatório'], ...alvos(true)])} Ataque: ${opcoes('ataque', [['', 'sortear pela chance'], ...ataquesDe(p).map((x, n) => [n, `${x.nome} (${x.chance}%${x.dano ? ', ' + x.dano : ''})`])])}</p>${botao('Atacar', 'inimigo')}`;
    const f = fichaDe(p), reserva = lado(true).filter((a) => !a.frente && hp(a) > 0);
    const golpe = luta.golpe?.id === p.id ? luta.golpe : null;
    return `<p>Alvo: ${opcoes('alvo', alvos(false))} Mira: ${opcoes('mira', [['Tronco', 'Tronco'], ['Membros', 'Membros (vantagem, metade)'], ['Cabeça', 'Cabeça (desvantagem, crítico)']])}</p>
        <p>Golpe: ${opcoes('golpe', f.ataques.length ? f.ataques.map((a, i) => [i, `${a.nome || 'sem nome'} (${a.dano || '?'})`]) : [['', 'nenhum golpe salvo']])} ${entrada('dano', 'Dano rolado na mesa')} ${botao('Acertou', 'atacar')} ${botao('Errou', 'errar')}</p>
        <p>${golpe ? `<b>${esc(golpe.nome)}: 1d${golpe.faces}</b> ${botao('Manter', 'manter')} ${botao('Descartar', 'descartar')}`
            : f.sorteou ? `Golpe novo só após descanso curto ${botao('Fez descanso curto', 'descanso')}`
            : `${entrada('nomeGolpe', 'Golpe novo', '', 'text')} ${entrada('faces', 'Dado de criação d', 5)} ${botao('Sortear', 'sortear')}`}</p>
        <p>${entrada('item', 'Item usado', '', 'text')} ${entrada('cura', 'Cura em si', 0)} ${botao('Usar item', 'item')}</p>
        ${reserva.length ? `<p>${opcoes('entra', reserva.map((a) => [a.id, a.nome]))} ${botao('Trocar (gasta a Ação)', 'trocar')}</p>` : ''}`;
}

const escolhidos = {};
function listaEscolhidos() {
    return monstros.filter((m) => escolhidos[m.id]).map((m) => `<div class="flex items-center gap-2 border border-metal bg-painel p-2"><b class="flex-1">${escolhidos[m.id]} × ${esc(m.nome)}</b>${botao('Remover', 'remover', `data-id="${esc(m.id)}"`)}</div>`).join('') || '<p class="text-base">Nenhum monstro adicionado.</p>';
}

function desenhar() {
    if (!luta) {
        const caixa = 'border border-metal bg-painel p-3';
        area.innerHTML = `<h1 class="font-titulo text-4xl text-metal">Montar batalha</h1>
        <p class="text-base">Marque quem luta. Os três primeiros de cada lado começam na frente.</p>
        <div class="grid gap-6 md:grid-cols-2 items-start">
        <section class="space-y-3"><h2 class="font-titulo text-2xl text-metal border-b border-metal">Jogadores</h2>
        ${fichas.map((f) => { const c = calcular(f); return `<div class="${caixa} flex items-center gap-3 has-[.jogador:checked]:border-4">
            <label class="flex flex-1 min-w-0 items-center gap-3 cursor-pointer"><input type="checkbox" value="${f.id}" class="jogador size-6 shrink-0 accent-metal">
            <span class="min-w-0 break-words"><b>${esc(f.nome || 'Sem nome')}</b><br><span class="text-sm">${esc([f.raca, f.classe, 'nível ' + f.nivel].filter(Boolean).join(', '))}. HP ${c.hp ?? '?'}, CA ${c.ca}</span></span></label>
            <label class="text-sm">Iniciativa<input id="ini-${f.id}" type="number" placeholder="rolar" class="block w-20 border border-metal bg-fundo px-2 py-1 text-base"></label></div>`; }).join('') || '<p>Nenhuma ficha salva neste navegador.</p>'}
        <a class="underline text-base" href="fichas.html">Criar ou importar ficha</a></section>
        <section class="space-y-3"><h2 class="font-titulo text-2xl text-metal border-b border-metal">Inimigos</h2>
        <div class="flex flex-wrap gap-2 items-end"><label class="flex-1 min-w-0">Monstro<select id="monstro" class="${CAIXA} w-full">${[...monstros].sort((a, b) => a.nome.localeCompare(b.nome)).map((m) => `<option value="${esc(m.id)}">${esc(m.nome)} (vida ${esc(m.vida || m.hp)})</option>`).join('')}</select></label>
        ${entrada('qtd', 'Quantos', 1)} ${botao('Adicionar', 'add', monstros.length ? '' : 'disabled')}</div>
        <div id="escolhidos" class="space-y-2">${listaEscolhidos()}</div>
        <a class="underline text-base" href="monstros.html">Criar ou importar inimigo</a></section></div>
        <div class="sticky bottom-0 bg-fundo border-t-4 border-double border-metal py-3 text-right">${botao('Começar batalha', 'comecar')}</div>`;
        return;
    }
    const fim = !lado(false).some((p) => hp(p) > 0) ? 'Vitória dos jogadores' : !lado(true).some((p) => hp(p) > 0) ? 'Os jogadores caíram' : '';
    const p = luta.todos[luta.ordem[luta.vez]];
    const coluna = (jog, t) => `<div class="space-y-2"><h2 class="font-titulo text-xl text-metal">${t}</h2>${frente(jog).map((a) => cartao(a, a === p)).join('')}<p class="text-sm">Reserva: ${lado(jog).filter((a) => !a.frente && hp(a) > 0).map((a) => esc(a.nome)).join(', ') || 'vazia'}</p></div>`;
    area.innerHTML = `<div class="flex justify-between"><h1 class="font-titulo text-3xl text-metal">Rodada ${luta.rodada}</h1>${botao('Encerrar batalha', 'encerrar')}</div>
        <p>Ordem: ${luta.ordem.map((i, n) => (n === luta.vez ? `<b class="text-metal">${esc(luta.todos[i].nome)}</b>` : esc(luta.todos[i].nome))).join(', ')}</p>
        <div class="grid gap-4 md:grid-cols-2">${coluna(true, 'Jogadores')}${coluna(false, 'Inimigos')}</div>
        <section class="acoes border-4 border-double border-metal p-3 space-y-3">${fim ? `<b>${fim}</b>` : `<h2 class="font-titulo text-2xl">Vez de ${esc(p.nome)}</h2>${acoes(p)}${botao('Passar a vez', 'passar')}`}</section>
        <ul class="text-sm">${luta.log.slice(0, 12).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`;
}

area.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = b.dataset.a;
    if (a === 'add' || a === 'remover') {
        if (a === 'add') { const id = val('monstro'); escolhidos[id] = Math.min(30, (escolhidos[id] || 0) + Math.max(1, Math.trunc(Number(val('qtd'))) || 1)); }
        else delete escolhidos[b.dataset.id];
        document.getElementById('escolhidos').innerHTML = listaEscolhidos(); return;
    }
    if (a === 'comecar') {
        const jog = [...document.querySelectorAll('.jogador:checked')].map((x) => ({ ficha: x.value, nome: fichas.find((f) => f.id === x.value).nome || 'Sem nome', ini: val('ini-' + x.value) === '' ? dado(20) + calcular(fichas.find((f) => f.id === x.value)).iniciativa : Number(val('ini-' + x.value)) }));
        const montando = monstros.flatMap((m) => { const q = escolhidos[m.id] || 0; return Array.from({ length: q }, (_, i) => { const vida = Math.max(1, /d/i.test(m.vida || '') ? rolar(m.vida) : Number(m.vida || m.hp)); return { ...m, ficha: undefined, hp: vida, max: vida, nome: q > 1 ? `${m.nome} ${i + 1}` : m.nome }; }); });
        if (!jog.length || !montando.length) return alert('Escolha ao menos um jogador e um inimigo.');
        luta = { rodada: 0, vez: 0, ordem: [], log: [], todos: [...jog, ...montando.map((m) => ({ ...m, ini: dado(20) }))].map((p, id) => ({ ...p, id, frente: false })) };
        novaRodada(); registrar('Iniciativa: ' + luta.ordem.map((i) => `${luta.todos[i].nome} ${luta.todos[i].ini}`).join(', ')); salvarTudo(); return desenhar();
    }
    if (a === 'encerrar') { if (!confirm('Encerrar a batalha? HP e Reação ficam salvos nas fichas.')) return; luta = null; try { localStorage.removeItem(CHAVE_LUTA); } catch {} return desenhar(); }

    const p = luta.todos[luta.ordem[luta.vez]], alvo = luta.todos[val('alvo')], f = p.ficha && fichaDe(p);
    if (a === 'reagir') { const q = luta.todos[b.dataset.id]; fichaDe(q).reacao -= Number(b.dataset.c); q.usadas++; registrar(`${q.nome} usou uma Reação (${b.dataset.c})`); }
    if (a === 'atacar') {
        if (!alvo || val('dano') === '') return alert('Escolha o alvo e digite o dano rolado.');
        const n = Math.max(0, Number(val('dano')));
        const final = val('mira') === 'Membros' ? Math.floor(n / 2) : n;
        mudarHp(alvo, -final); registrar(`${p.nome} acertou ${alvo.nome} (${val('mira')}): ${final} de dano`); passar();
    }
    if (a === 'errar') { registrar(`${p.nome} errou`); passar(); }
    if (a === 'inimigo') {
        const vivos = frente(true).filter((x) => hp(x) > 0), v = alvo || vivos[dado(vivos.length) - 1];
        if (!v) return;
        const lista = ataquesDe(p);
        let sorte = Math.random() * lista.reduce((s, x) => s + Number(x.chance || 0), 0);
        const atq = val('ataque') === '' ? lista.find((x) => (sorte -= Number(x.chance || 0)) < 0) || lista[0] : lista[val('ataque')];
        let res;
        if (/\bTR\b/.test(atq.efeito || '')) res = `pede teste de resistência${atq.dano ? `, dano rolado ${rolar(atq.dano)} (use Ajustar HP)` : ''}`;
        else if (!atq.dano) res = 'sem dano direto';
        else {
            const d20 = dado(20), acertou = d20 === 20 || (d20 > 1 && d20 + p.atq >= calcular(fichaDe(v)).ca);
            const dano = acertou ? rolar(atq.dano) + (d20 === 20 ? rolar(atq.dano) : 0) : 0;
            mudarHp(v, -dano); res = `d20 ${d20}, ${acertou ? dano + ' de dano' : 'errou'}`;
        }
        registrar(`${p.nome} usou ${atq.nome} em ${v.nome}: ${res}${atq.efeito ? ` [${atq.efeito}]` : ''}`); passar();
    }
    if (a === 'hp') { const q = luta.todos[b.dataset.id], n = Number(prompt(`Somar ao HP de ${q.nome} (use -5 para dano):`)); if (!n) return; mudarHp(q, n); registrar(`${q.nome}: HP ${n > 0 ? '+' : ''}${n}`); }
    if (a === 'sortear') { const faces = dado(Math.max(1, Number(val('faces')))); luta.golpe = { id: p.id, nome: val('nomeGolpe') || 'Golpe novo', faces }; f.sorteou = true; }
    if (a === 'manter') { f.ataques = [...f.ataques.filter((x) => !x.improvisado), { nome: luta.golpe.nome, dano: `1d${luta.golpe.faces}`, improvisado: true }]; registrar(`${p.nome} aprendeu ${luta.golpe.nome}`); delete luta.golpe; }
    if (a === 'descartar') delete luta.golpe;
    if (a === 'descanso') f.sorteou = false;
    if (a === 'item') { mudarHp(p, Number(val('cura'))); registrar(`${p.nome} usou ${val('item') || 'um item'}`); passar(); }
    if (a === 'trocar') { const n = luta.todos[val('entra')]; p.frente = false; n.frente = true; luta.ordem[luta.vez] = n.id; n.usadas = 0; registrar(`${p.nome} deu lugar a ${n.nome}`); passar(); }
    if (a === 'passar') passar();
    salvarTudo(); desenhar();
});
desenhar();
