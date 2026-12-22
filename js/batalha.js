// Tela de batalha: até 3 contra 3 na frente, o resto na reserva
const fichas = carregar();
const monstros = carregarMonstros();
const CHAVE_LUTA = 'eterngears-batalha';
const area = document.getElementById('area');
let luta = null, atingido = null, novidade = false, rolagens = [];
try { luta = JSON.parse(localStorage.getItem(CHAVE_LUTA)); } catch {}

if (luta && !luta.todos.every((p) => !p.ficha || fichas.some((f) => f.id === p.ficha))) luta = null;

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dado = (n) => 1 + Math.floor(Math.random() * n);
const rolar = (txt) => { const [, q, f, m] = String(txt).match(/(\d*)d(\d+)\s*([+-]\s*\d+)?/i) || []; if (!f) return 0; let t = Number((m || '0').replace(/\s/g, '')); for (let i = 0; i < (Number(q) || 1); i++) t += dado(Number(f)); return Math.max(0, t); };
// Dano: no crítico, só os dados são rolados de novo (o número fixo conta uma vez)
function rolarDano(txt, critico) {
    const s = String(txt).replace(/\s/g, '');
    const dados = [...s.matchAll(/(\d*)d(\d+)/gi)];
    if (!dados.length) return null;
    const faces = [], rolados = [];
    for (let v = critico ? 2 : 1; v > 0; v--) for (const [, q, f] of dados) for (let i = 0; i < (Number(q) || 1); i++) { const n = dado(Number(f)); faces.push(n); rolados.push([Number(f), n]); }
    const fixo = (s.replace(/\d*d\d+/gi, '').match(/[+-]\d+/g) || []).reduce((t, n) => t + Number(n), 0);
    return { dados: rolados, total: Math.max(0, faces.reduce((t, n) => t + n, fixo)), texto: `${txt}: ${faces.join(' + ')}${fixo ? (fixo > 0 ? ' + ' : ' - ') + Math.abs(fixo) : ''}` };
}
const CAIXA = 'border border-metal bg-fundo px-2 py-1 max-w-full';
const botao = (r, a, extra = '') => `<button type="button" data-a="${a}" ${extra} class="border border-metal px-3 py-1 cursor-pointer disabled:opacity-40">${r}</button>`;
const entrada = (id, r, v = '', tipo = 'number') => `<label>${r} <input id="${id}" type="${tipo}" value="${esc(v)}" class="${CAIXA} ${tipo === 'number' ? 'w-20' : 'w-44'}"></label>`;
const opcoes = (id, lista) => `<select id="${id}" class="${CAIXA}">${lista.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('')}</select>`;
const val = (id) => document.getElementById(id)?.value ?? '';

const fichaDe = (p) => fichas.find((f) => f.id === p.ficha);
const hp = (p) => { if (!p.ficha) return p.hp; const f = fichaDe(p); return f.hpAtual === '' ? calcular(f).hp ?? 0 : Number(f.hpAtual); };
const mudarHp = (p, delta) => { if (delta < 0) atingido = p.id; const max = p.ficha ? calcular(fichaDe(p)).hp ?? 0 : p.max; const v = Math.min(max, Math.max(0, hp(p) + delta)); if (p.ficha) fichaDe(p).hpAtual = v; else p.hp = v; };
const lado = (jog) => luta.todos.filter((p) => !!p.ficha === jog);
const frente = (jog) => lado(jog).filter((p) => p.frente);
const registrar = (t) => (novidade = true) && luta.log.unshift(`R${luta.rodada}: ${t}`);
const salvarTudo = () => { salvar(fichas); try { localStorage.setItem(CHAVE_LUTA, JSON.stringify(luta)); } catch {} };

// Pontos de Reação que o personagem ganha nesta rodada
function ganhoDe(p) {
    const inimigos = frente(false), nivel = fichaDe(p).nivel;
    if (!inimigos.length) return 0;
    const media = Math.ceil(inimigos.reduce((t, x) => t + x.cd, 0) / inimigos.length);
    return media + (nivel <= 4 ? 0 : nivel <= 10 ? 1 : nivel <= 16 ? 2 : 3);
}

function novaRodada() {
    luta.rodada++; luta.vez = 0;
    for (const jog of [true, false]) {
        for (const p of frente(jog)) if (hp(p) <= 0) p.frente = false;
        for (const p of lado(jog)) if (!p.frente && hp(p) > 0 && frente(jog).length < 3) { p.frente = true; registrar(`${p.nome} entrou na frente`); }
    }
    const inimigos = frente(false);
    if (!inimigos.length || !frente(true).length) return;
    for (const p of frente(true)) {
        const f = fichaDe(p);
        p.ganho = ganhoDe(p);
        f.reacao = Math.min(100, Number(f.reacao || 0) + p.ganho);
        p.usadas = 0;
        contarRodada(p);
    }
    luta.ordem = [...frente(true), ...inimigos].sort((a, b) => b.ini - a.ini).map((p) => p.id);
}

// XP = rodadas em que participou × CD médio (metade para quem fugiu)
const cdMedio = () => Math.ceil(lado(false).reduce((t, p) => t + p.cd, 0) / lado(false).length);
const contarRodada = (p) => { if (p.contada !== luta.rodada) { p.contada = luta.rodada; p.rodadas = (p.rodadas || 0) + 1; } };
const xpDe = (rodadas, fugiu) => { const total = Math.max(0, Math.trunc(Number(rodadas)) || 0) * cdMedio(); return fugiu ? Math.floor(total / 2) : total; };

function painelXp() {
    return `<section class="border-4 border-double border-metal p-3 space-y-2"><h2 class="font-titulo text-2xl text-metal">Experiência</h2>
        <p class="text-sm">Rodadas × CD médio (${cdMedio()}). Ajuste as rodadas se precisar.</p>
        ${lado(true).filter((p) => p.rodadas).map((p) => `<div class="flex flex-wrap items-center gap-2 border-b border-metal/40 pb-1"><b class="flex-1">${esc(p.nome)}</b>
            ${entrada(`rod-${p.id}`, 'Rodadas', p.rodadas)}<label><input type="checkbox" id="fuga-${p.id}" ${p.fugiu ? 'checked' : ''}> Fugiu</label></div>`).join('')}
        ${botao('Entregar XP e encerrar', 'dar-xp')} ${botao('Encerrar sem XP', 'sem-xp')} ${luta.encerrando ? botao('Voltar', 'voltar') : ''}</section>`;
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
        reacoes = `<div class="space-y-1 text-sm">${[['erro', 'Erro'], ['critico', 'Crítico'], ['bonus', 'Ação Bônus'], ['defesa', 'Defesa']].map(([k, n], i) => {
            const custo = custos[i];
            const semGatilho = (k === 'erro' || k === 'critico') && !(luta.gatilho?.tipo === k && luta.gatilho.id === p.id);
            return `<div class="flex items-center gap-2">${botao(`${n} (${custo})`, 'reagir', `data-id="${p.id}" data-c="${custo}" data-k="${k}" ${semGatilho || f.reacao < custo || p.usadas >= 2 || hp(p) <= 0 ? 'disabled' : ''}`)}${ajuda(k)}</div>`;
        }).join('')}<p>Reações nesta rodada: ${p.usadas || 0}/2</p></div>`;
    }
    const max = p.ficha ? calcular(fichaDe(p)).hp : p.max;
    const barra = (v, m, cor) => `<div class="h-3 border border-metal bg-fundo"><div class="h-full ${cor}" style="width:${Math.min(100, (100 * v) / (m || 1))}%"></div></div>`;
    return `<div class="bg-painel p-3 space-y-1 border-metal ${atual ? 'border-4' : 'border'} ${p.id === atingido ? 'abalo' : ''} ${hp(p) <= 0 ? 'opacity-50' : ''}"><b class="font-titulo text-xl">${esc(p.nome)}</b><p>HP ${hp(p)}/${max} · CA ${ca}${hp(p) <= 0 ? ' · Caído' : ''}</p>${barra(hp(p), max, 'bg-red-700')}${p.ficha ? barra(Number(fichaDe(p).reacao || 0), 100, 'bg-metal') : ''}<p class="text-sm">${extra}</p>${botao('Ajustar HP', 'hp', `data-id="${p.id}"`)}${p.notas ? `<details class="text-sm"><summary>Ataques e traços</summary><p class="whitespace-pre-line">${esc(p.notas)}</p></details>` : ''}${reacoes}</div>`;
}

// Ícone e cor de cada tipo de registro
function tipoDeRegistro(t) {
    if (t.includes('CRÍTICO')) return ['💥', 'border-l-red-700'];
    if (/errou/.test(t)) return ['💨', 'border-l-stone-500'];
    if (/de dano|HP -/.test(t)) return ['⚔️', 'border-l-red-700'];
    if (t.includes('Reação')) return ['⚡', 'border-l-amber-500'];
    if (/Rolagem|Iniciativa/.test(t)) return ['🎲', 'border-l-sky-700'];
    if (/HP \+| usou /.test(t)) return ['🧪', 'border-l-emerald-700'];
    return ['⚙️', 'border-l-metal'];
}

// "R1: quem fez o quê: conta" vira rodada, frase e detalhes
function item(linha, destaque) {
    const [, rodada, texto] = linha.match(/^R(\d+): (.*)$/) || [, '', linha];
    const corte = texto.indexOf(': ');
    const titulo = corte < 0 ? texto : texto.slice(0, corte), detalhe = corte < 0 ? '' : texto.slice(corte + 2);
    const [icone, cor] = tipoDeRegistro(texto);
    return `<li class="flex gap-2 border border-metal/40 border-l-4 ${cor} rounded-r ${destaque ? `bg-painel p-3 shadow-md ${novidade ? 'novo' : ''}` : 'px-2 py-1 text-sm opacity-80'}">
        <span aria-hidden="true" class="${destaque ? 'text-2xl' : ''}">${icone}</span>
        <div class="flex-1 min-w-0"><p class="${destaque ? 'font-bold' : ''}">${esc(titulo)}</p>${detalhe ? `<p class="text-sm">${esc(detalhe)}</p>` : ''}</div>
        <span class="self-start text-xs text-metal">R${rodada}</span></li>`;
}

// Aviso de que uma Reação ficou disponível (ou por que não ficou)
function avisoGatilho() {
    const g = luta.gatilho;
    if (!g) return '';
    const p = luta.todos[g.id], f = fichaDe(p), custo = calcular(f).reacao[g.tipo === 'erro' ? 1 : 2];
    const motivo = p.usadas >= 2 ? 'já usou 2 Reações nesta rodada' : f.reacao < custo ? `faltam pontos (${f.reacao || 0}/${custo})` : hp(p) <= 0 ? 'está caído' : '';
    return `<div role="status" class="border-4 border-amber-500 bg-painel p-3 space-y-2"><p><b>⚡ ${esc(g.texto)}</b></p>${motivo ? `<p class="text-sm">Sem Reação: ${esc(p.nome)} ${motivo}.</p>`
        : botao(`Usar Reação (${custo})`, 'reagir', `data-id="${p.id}" data-c="${custo}" data-k="${g.tipo}"`)}</div>`;
}

function painelLog() {
    const [ultima, ...resto] = luta.log;
    const dica = AJUDA[luta.dica];
    return `<section class="border-4 border-double border-metal p-2 space-y-2" aria-live="polite">
        <h2 class="font-titulo text-xl text-metal text-center border-b border-metal">Telégrafo de batalha</h2>
        <ul>${ultima ? item(ultima, true) : ''}</ul>
        ${dica ? `<p class="border border-dashed border-metal p-2 text-sm"><b>Agora: ${dica[0]}.</b> ${dica[1]}</p>` : ''}
        <ul class="max-h-52 overflow-y-auto space-y-1">${resto.slice(0, 30).map((l) => item(l)).join('')}</ul></section>`;
}

function acoes(p) {
    const alvos = (jog) => frente(jog).filter((a) => hp(a) > 0).map((a) => [a.id, a.nome]);
    if (!p.ficha) return `<p>Alvo: ${opcoes('alvo', p.ia ? alvos(true) : [['', 'aleatório'], ...alvos(true)])} Ataque: ${opcoes('ataque', [['', 'sortear pela chance'], ...ataquesDe(p).map((x, n) => [n, `${x.nome} (${x.chance}%${x.dano ? ', ' + x.dano : ''})`])])}</p>${botao('Atacar', 'inimigo')}`;
    const f = fichaDe(p), reserva = lado(true).filter((a) => !a.frente && hp(a) > 0);
    const golpe = luta.golpe?.id === p.id ? luta.golpe : null;
    return `<p>Neste turno: 1 Ação, 1 Ação Bônus e movimento de ${calcular(f).deslocamento} m ${ajuda('turno')}</p>
        <h3 class="font-titulo text-xl text-metal">Atacar ${ajuda('atacar')}</h3><p>Alvo: ${opcoes('alvo', alvos(false))} Mira: ${opcoes('mira', [['Tronco', 'Tronco'], ['Membros', 'Membros (vantagem, metade)'], ['Cabeça', 'Cabeça (desvantagem, crítico)']])}</p>
        <p>Golpe: ${opcoes('golpe', f.ataques.length ? f.ataques.map((a, i) => [i, `${a.nome || 'sem nome'} (${a.dano || '?'})`]) : [['', 'nenhum golpe salvo']])} ${luta.mesa ? `${entrada('dano', 'Dano rolado na mesa')} <label><input type="checkbox" id="nat20"> 20 natural</label> ${botao('Acertou', 'atacar')} ${botao('Errou', 'errar')}` : botao('Atacar (rolar dados)', 'rolar-ataque', f.ataques.length ? '' : 'disabled')}</p>
        <label class="flex gap-2"><input type="checkbox" id="mesa" ${luta.mesa ? 'checked' : ''}> Dados na mesa (digitar o resultado)</label>
        <h3 class="font-titulo text-xl text-metal">Carregar Reação ${ajuda('carregar')}</h3><p>${botao(`Carregar (+${2 * (p.ganho ?? ganhoDe(p))})`, 'carregar')}</p>
        <h3 class="font-titulo text-xl text-metal">Golpe novo ${ajuda('golpe')}</h3>
        <p>${golpe ? `<b>${esc(golpe.nome)}: 1d${golpe.faces}</b> ${botao('Manter', 'manter')} ${botao('Descartar', 'descartar')}`
            : f.sorteou ? `Golpe novo só após descanso curto ${botao('Fez descanso curto', 'descanso')}`
            : `${entrada('nomeGolpe', 'Golpe novo', '', 'text')} ${entrada('faces', 'Dado de criação d', 5)} ${botao('Sortear', 'sortear')}`}</p>
        <h3 class="font-titulo text-xl text-metal">Usar item ${ajuda('item')}</h3>
        <p>${entrada('item', 'Item usado', '', 'text')} ${entrada('cura', 'Cura em si', 0)} ${botao('Usar item', 'item')}</p>
        ${reserva.length ? `<h3 class="font-titulo text-xl text-metal">Trocar ${ajuda('trocar')}</h3><p>${opcoes('entra', reserva.map((a) => [a.id, a.nome]))} ${botao('Trocar (gasta a Ação)', 'trocar')}</p>` : ''}`;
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
            <label class="flex flex-1 min-w-0 items-center gap-3 cursor-pointer"><input type="checkbox" value="${f.id}" class="jogador size-6 shrink-0 accent-metal" ${f.classe ? '' : 'disabled'}>
            <span class="min-w-0 break-words"><b>${esc(f.nome || 'Sem nome')}</b><br><span class="text-sm">${esc([f.raca, f.classe, 'nível ' + f.nivel].filter(Boolean).join(', '))}. ${f.classe ? `HP ${c.hp}, CA ${c.ca}` : 'escolha a classe na ficha para lutar'}</span></span></label>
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
        <div class="grid gap-4 items-start lg:grid-cols-[1fr_1.6fr_1fr]">${coluna(true, 'Jogadores')}
        <div class="space-y-3">${avisoGatilho()}${painelLog()}
        <section class="acoes border-4 border-double border-metal p-3 space-y-3">${fim || luta.encerrando ? `<b class="font-titulo text-3xl">${fim || 'Encerrando'}</b>${painelXp()}` : `<h2 class="font-titulo text-2xl">Vez de ${esc(p.nome)}</h2>${acoes(p)}${botao('Passar a vez', 'passar')}`}</section>
        <div class="flex flex-wrap gap-2 items-center">Rolar: ${[4, 6, 8, 10, 12, 20, 100].map((n) => botao('d' + n, 'livre', `data-n="${n}"`)).join('')}</div></div>
        ${coluna(false, 'Inimigos')}</div>${painesDeAjuda()}`;
    atingido = null; novidade = false;
}

area.addEventListener('change', (e) => { if (e.target.id === 'mesa') { luta.mesa = e.target.checked; salvarTudo(); desenhar(); } });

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
        const montando = monstros.flatMap((m) => { const q = escolhidos[m.id] || 0; return Array.from({ length: q }, (_, i) => { const rolagem = rolarDano(m.vida || '', false); const vida = Math.max(1, rolagem ? rolagem.total : Number(m.vida || m.hp) || 1); return { ...m, rolagemVida: rolagem ? `${rolagem.texto} = ${vida}` : `fixa em ${vida} (sem dado na ficha)`, ficha: undefined, hp: vida, max: vida, nome: q > 1 ? `${m.nome} ${i + 1}` : m.nome }; }); });
        if (!jog.length || !montando.length) return alert('Escolha ao menos um jogador e um inimigo.');
        luta = { rodada: 0, vez: 0, ordem: [], log: [], todos: [...jog, ...montando.map((m) => ({ ...m, ini: dado(20) }))].map((p, id) => ({ ...p, id, frente: false })) };
        novaRodada(); for (const q of lado(false)) registrar(`Vida de ${q.nome}: ${q.rolagemVida}`); registrar('Iniciativa: ' + luta.ordem.map((i) => `${luta.todos[i].nome} ${luta.todos[i].ini}`).join(', ')); salvarTudo(); return desenhar();
    }
    const fechar = () => { luta = null; try { localStorage.removeItem(CHAVE_LUTA); } catch {} desenhar(); };
    if (a === 'encerrar') { luta.encerrando = true; salvarTudo(); return desenhar(); }
    if (a === 'voltar') { delete luta.encerrando; salvarTudo(); return desenhar(); }
    if (a === 'sem-xp') { if (confirm('Encerrar sem dar XP?')) fechar(); return; }
    if (a === 'dar-xp') {
        const resumo = lado(true).filter((q) => q.rodadas).map((q) => {
            const f = fichaDe(q), ganho = xpDe(val(`rod-${q.id}`), document.getElementById(`fuga-${q.id}`).checked), antes = f.nivel;
            f.xp = Number(f.xp || 0) + ganho;
            while (f.nivel < 25 && f.xp >= XP_TOTAL[f.nivel]) f.nivel++;
            return `${q.nome}: +${ganho} XP (total ${f.xp})${f.nivel > antes ? `, subiu para o nível ${f.nivel}!` : ''}`;
        });
        salvar(fichas); alert(resumo.join('\n')); return fechar();
    }

    const p = luta.todos[luta.ordem[luta.vez]], alvo = luta.todos[val('alvo')], f = p.ficha && fichaDe(p);
    rolagens = [];
    if (a !== 'hp') delete luta.dica;
    if (['rolar-ataque', 'atacar', 'errar', 'inimigo', 'passar'].includes(a)) delete luta.gatilho;
    if (a === 'reagir') { luta.dica = b.dataset.k; const q = luta.todos[b.dataset.id]; fichaDe(q).reacao -= Number(b.dataset.c); q.usadas = (q.usadas || 0) + 1;
        const nomes = { erro: 'ao erro do inimigo', critico: 'ao próprio crítico', bonus: 'como Ação Bônus', defesa: 'de Defesa ou Esquiva' };
        registrar(`${q.nome} ativou a Reação ${nomes[b.dataset.k]} (${b.dataset.c} pontos)`);
        if (luta.gatilho?.tipo === b.dataset.k) delete luta.gatilho; }
    if (a === 'atacar') {
        if (!alvo || val('dano') === '') return alert('Escolha o alvo e digite o dano rolado.');
        const n = Math.max(0, Number(val('dano')));
        const final = val('mira') === 'Membros' ? Math.floor(n / 2) : n;
        const critico = val('mira') === 'Cabeça' || document.getElementById('nat20').checked;
        if (critico) luta.gatilho = { id: p.id, tipo: 'critico', texto: `${p.nome} acertou um crítico!` };
        mudarHp(alvo, -final); registrar(`${p.nome} acertou ${alvo.nome} (${val('mira')}): ${critico ? 'CRÍTICO, ' : ''}${final} de dano`); passar();
    }
    if (a === 'rolar-ataque') {
        const g = f.ataques[val('golpe')], mira = val('mira');
        if (!alvo || !g) return alert('Escolha o alvo e o golpe.');
        if (rolarDano(g.dano, false) === null) return alert('Esse golpe não tem dado de dano (ex.: 1d8) na ficha.');
        const c = calcular(f), bonus = (g.atributo ? c.attr[g.atributo].mod : 0) + c.prof;
        const d = [dado(20), dado(20)];
        rolagens = (mira === 'Tronco' ? d.slice(0, 1) : d).map((v) => [20, v]);
        const d20 = mira === 'Membros' ? Math.max(...d) : mira === 'Cabeça' ? Math.min(...d) : d[0];
        const natural = d20 === 20 || (d20 === 19 && f.vertente === 'Campeão');
        const acertou = natural || (d20 > 1 && d20 + bonus >= alvo.ca);
        let res = `d20 ${mira === 'Tronco' ? d20 : `${d.join('/')} → ${d20}`} ${sinal(bonus)} = ${d20 + bonus} contra CA ${alvo.ca}: `;
        if (acertou) {
            const critico = natural || mira === 'Cabeça', dano = rolarDano(g.dano, critico);
            const final = mira === 'Membros' ? Math.floor(dano.total / 2) : dano.total;
            mudarHp(alvo, -final); rolagens.push(...dano.dados);
            if (critico) luta.gatilho = { id: p.id, tipo: 'critico', texto: `${p.nome} acertou um crítico!` };
            res += `${critico ? 'CRÍTICO' : 'acertou'}, ${dano.texto} = ${final} de dano`;
        } else res += 'errou';
        registrar(`${p.nome} → ${alvo.nome} (${g.nome || 'golpe'}, ${mira}): ${res}`); passar();
    }
    if (a === 'livre') { const n = Number(b.dataset.n), v = dado(n); rolagens = [[n, v]]; registrar(`Rolagem livre d${n}: ${v}`); }
    if (a === 'errar') { registrar(`${p.nome} errou`); passar(); }
    if (a === 'inimigo') {
        const vivos = frente(true).filter((x) => hp(x) > 0), v = alvo || vivos[dado(vivos.length) - 1];
        if (!v) return;
        const lista = ataquesDe(p);
        let sorte = Math.random() * lista.reduce((s, x) => s + Number(x.chance || 0), 0);
        const atq = val('ataque') === '' ? lista.find((x) => (sorte -= Number(x.chance || 0)) < 0) || lista[0] : lista[val('ataque')];
        let res;
        if (/\bTR\b/.test(atq.efeito || '')) res = `pede teste de resistência${atq.dano ? `, dano rolado ${rolarDano(atq.dano, false)?.total ?? 0} (use Ajustar HP)` : ''}`;
        else if (!atq.dano) res = 'sem dano direto';
        else {
            const d20 = dado(20); rolagens = [[20, d20]]; const acertou = d20 === 20 || (d20 > 1 && d20 + p.atq >= calcular(fichaDe(v)).ca);
            const golpeado = acertou ? rolarDano(atq.dano, d20 === 20) : null, dano = golpeado?.total ?? 0; rolagens.push(...(golpeado?.dados || []));
            mudarHp(v, -dano); res = `d20 ${d20}, ${acertou ? dano + ' de dano' : 'errou'}`;
            if (!acertou) luta.gatilho = { id: v.id, tipo: 'erro', texto: `${p.nome} errou ${v.nome}!` };
        }
        registrar(`${p.nome} usou ${atq.nome} em ${v.nome}: ${res}${atq.efeito ? ` [${atq.efeito}]` : ''}`); passar();
    }
    if (a === 'hp') { const q = luta.todos[b.dataset.id], n = Number(prompt(`Somar ao HP de ${q.nome} (use -5 para dano):`)); if (!n) return; mudarHp(q, n); registrar(`${q.nome}: HP ${n > 0 ? '+' : ''}${n}`); }
    if (a === 'sortear') { const lados = Math.max(1, Number(val('faces'))), faces = dado(lados); rolagens = [[lados, faces]]; luta.golpe = { id: p.id, nome: val('nomeGolpe') || 'Golpe novo', faces }; f.sorteou = true; }
    if (a === 'manter') { f.ataques = [...f.ataques.filter((x) => !x.improvisado), { nome: luta.golpe.nome, dano: `1d${luta.golpe.faces}`, improvisado: true }]; registrar(`${p.nome} aprendeu ${luta.golpe.nome}`); delete luta.golpe; }
    if (a === 'descartar') delete luta.golpe;
    if (a === 'descanso') f.sorteou = false;
    if (a === 'carregar') {
        // o ganho normal já entrou no início da rodada: somar mais 2x dá o triplo
        const extra = 2 * (p.ganho ?? ganhoDe(p));
        f.reacao = Math.min(100, Number(f.reacao || 0) + extra);
        registrar(`${p.nome} carregou Reação: +${extra} (${f.reacao}/100)`); passar();
    }
    if (a === 'item') { mudarHp(p, Number(val('cura'))); registrar(`${p.nome} usou ${val('item') || 'um item'}`); passar(); }
    if (a === 'trocar') { const n = luta.todos[val('entra')]; p.frente = false; n.frente = true; luta.ordem[luta.vez] = n.id; n.usadas = 0; contarRodada(n); registrar(`${p.nome} deu lugar a ${n.nome}`); passar(); }
    if (a === 'passar') passar();
    salvarTudo(); desenhar(); animarDados(rolagens);
});
desenhar();