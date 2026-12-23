// O que aparece na tela da batalha
const CAIXA = 'border border-metal bg-fundo px-2 py-1 max-w-full';
const botao = (r, a, extra = '') => `<button type="button" data-a="${a}" ${extra} class="border border-metal px-3 py-1 cursor-pointer disabled:opacity-40">${r}</button>`;
const entrada = (id, r, v = '', tipo = 'number') => `<label>${r} <input id="${id}" type="${tipo}" value="${esc(v)}" class="${CAIXA} ${tipo === 'number' ? 'w-20' : 'w-44'}"></label>`;
const opcoes = (id, lista) => `<select id="${id}" class="${CAIXA}">${lista.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('')}</select>`;
const val = (id) => document.getElementById(id)?.value ?? '';

function painelXp() {
    return `<section class="border-4 border-double border-metal p-3 space-y-2"><h2 class="font-titulo text-2xl text-metal">Experiência</h2>
        <p class="text-sm">Rodadas × CD médio (${cdMedio()}). Ajuste as rodadas se precisar.</p>
        ${lado(true).filter((p) => p.rodadas).map((p) => `<div class="flex flex-wrap items-center gap-2 border-b border-metal/40 pb-1"><b class="flex-1">${esc(p.nome)}</b>
            ${entrada(`rod-${p.id}`, 'Rodadas', p.rodadas)}<label><input type="checkbox" id="fuga-${p.id}" ${p.fugiu ? 'checked' : ''}> Fugiu</label></div>`).join('')}
        ${botao('Entregar XP e encerrar', 'dar-xp')} ${botao('Encerrar sem XP', 'sem-xp')} ${luta.encerrando ? botao('Voltar', 'voltar') : ''}</section>`;
}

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

// Ataque fora do turno, liberado por uma Reação
function painelExtra() {
    const x = luta.extras?.[0];
    if (!x) return '';
    const p = luta.todos[x.id], vivos = frente(false).filter((a) => hp(a) > 0).sort((a) => (a.id === x.alvo ? -1 : 1));
    return `<div class="border-4 border-amber-500 bg-painel p-3 space-y-2"><p><b>${x.tipo === 'erro' ? 'Contra-ataque' : 'Ação Bônus'} de ${esc(p.nome)}</b></p>
        <p>Alvo: ${opcoes('x-alvo', vivos.map((a) => [a.id, a.nome]))} Golpe: ${opcoes('x-golpe', fichaDe(p).ataques.map((g, i) => [i, g.nome || 'golpe']))} Mira: ${opcoes('x-mira', ['Tronco', 'Membros', 'Cabeça'].map((m) => [m, m]))}</p>
        ${luta.mesa ? `<p>${entrada('x-dano', 'Dano rolado na mesa')} <label><input type="checkbox" id="x-nat20"> 20 natural</label></p>` : ''}
        ${botao('Atacar', 'extra')} ${botao(x.tipo === 'erro' ? 'Dispensar' : 'Usei para outra coisa', 'dispensar')}</div>`;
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
        <a class="underline text-base" href="fichas.html">Criar ou importar inimigo</a></section></div>
        <div class="sticky bottom-0 bg-fundo border-t-4 border-double border-metal py-3 text-right">${botao('Começar batalha', 'comecar')}</div>`;
        return;
    }
    const fim = !lado(false).some((p) => hp(p) > 0) ? 'Vitória dos jogadores' : !lado(true).some((p) => hp(p) > 0) ? 'Os jogadores caíram' : '';
    const p = luta.todos[luta.ordem[luta.vez]];
    const coluna = (jog, t) => `<div class="space-y-2"><h2 class="font-titulo text-xl text-metal">${t}</h2>${frente(jog).map((a) => cartao(a, a === p)).join('')}<p class="text-sm">Reserva: ${lado(jog).filter((a) => !a.frente && hp(a) > 0).map((a) => esc(a.nome)).join(', ') || 'vazia'}</p></div>`;
    area.innerHTML = `<div class="flex justify-between"><h1 class="font-titulo text-3xl text-metal">Rodada ${luta.rodada}</h1>${botao('Encerrar batalha', 'encerrar')}</div>
        <p>Ordem: ${luta.ordem.map((i, n) => (n === luta.vez ? `<b class="text-metal">${esc(luta.todos[i].nome)}</b>` : esc(luta.todos[i].nome))).join(', ')}</p>
        <div class="grid gap-4 items-start lg:grid-cols-[1fr_1.6fr_1fr]">${coluna(true, 'Jogadores')}
        <div class="space-y-3">${painelExtra()}${avisoGatilho()}${painelLog()}
        <section class="acoes border-4 border-double border-metal p-3 space-y-3">${fim || luta.encerrando ? `<b class="font-titulo text-3xl">${fim || 'Encerrando'}</b>${painelXp()}` : `<h2 class="font-titulo text-2xl">Vez de ${esc(p.nome)}</h2>${acoes(p)}${botao('Passar a vez', 'passar')}`}</section>
        <div class="flex flex-wrap gap-2 items-center">Rolar: ${[4, 6, 8, 10, 12, 20, 100].map((n) => botao('d' + n, 'livre', `data-n="${n}"`)).join('')}</div></div>
        ${coluna(false, 'Inimigos')}</div>${painesDeAjuda()}`;
    atingido = null; novidade = false;
}
