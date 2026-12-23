// Aventura: relógio do mundo, encontros e diário
const CHAVE = 'eterngears-aventura', CHAVE_BIOMAS = 'eterngears-biomas';
const ler = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) || padrao; } catch { return padrao; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const NOVA = () => ({ t: 8 * 60, acumulado: 0, modo: 'explorando', ritmo: 3, freq: 6, bioma: '', jogadores: 4, barulho: false, estrada: false, discreto: false, sinais: 0, sinal: null, perigo: null, diario: [] });
let a = { ...NOVA(), ...ler(CHAVE, {}) };
let biomas = ler(CHAVE_BIOMAS, []);
let relogio = null; // começa sempre pausado

const area = document.getElementById('area');
const $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dado = (n) => 1 + Math.floor(Math.random() * n);
const sorteio = (l) => l[dado(l.length) - 1];
const noite = () => { const h = Math.floor(a.t / 60) % 24; return h < 6 || h >= 18; };
const hora = (m, t = m + 1e-6) => `Dia ${Math.floor(t / 1440) + 1} · ${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const periodo = () => (noite() ? '🌙 Noite' : Math.floor(a.t / 60) % 24 < 12 ? '🌅 Manhã' : '☀️ Tarde');
const biomaAtual = () => biomas.find((b) => b.nome === a.bioma);
const salvar = () => gravar(CHAVE, a);
const anotar = (texto) => { a.diario.unshift({ t: a.t, texto }); desenharDiario(); };

// Para o relógio e mostra o aviso
function alerta(texto, inimigos = []) {
    a.perigo = { texto, inimigos };
    anotar(texto);
    pausar();
}

function surgir(tipo) {
    const b = biomaAtual(), lista = b?.[tipo];
    if (!lista?.length) return alerta(`Resultado ${tipo}, mas este bioma não tem criaturas listadas. O Mestre decide.`);
    const nome = sorteio(lista), n = a.jogadores, min = Math.ceil(n / 2);
    let qtd = 1;
    if (tipo === 'comum') qtd = min + dado(n - min + 1) - 1;
    if (nome === 'Lobo') qtd = dado(3);
    if (nome === 'Lobo Mortificado') qtd = dado(2);
    const quem = `${qtd} × ${nome}`, inimigos = [{ nome, qtd }];
    if (tipo !== 'animal') return alerta(`⚔️ Apareceu: ${quem}`, inimigos);

    const r = dado(6);
    let reacao, parar;
    if (/^(Vaca|Cervo)/.test(nome)) { reacao = r <= 4 ? 'fogem' : r === 5 ? 'observam' : 'atacam se acuados'; parar = r === 6; }
    else if (/^(Leão|Lobo|Urso|Javali)$/.test(nome)) { reacao = r <= 2 ? 'observam' : r <= 4 ? 'se aproximam' : 'atacam'; parar = r >= 5; }
    else if (nome === 'Macaco') { reacao = r <= 3 ? 'ficam curiosos' : 'tentam roubar'; parar = r >= 4; }
    else { reacao = 'aparecem (sem regra de reação)'; parar = true; }
    const texto = `🐾 ${quem}: ${reacao} (d6 ${r})`;
    if (parar) alerta(texto, inimigos); else anotar(texto);
}

function rolarEncontro() {
    const b = biomaAtual();
    if (!b || b.vila) return;
    const mod = (noite() ? -2 : 0) - (a.barulho ? 1 : 0) - a.sinais + (a.discreto ? 2 : 0) + (a.estrada ? 2 : 0);
    const d = dado(20), total = Math.min(20, Math.max(1, d + mod));
    const conta = `d20 ${d}${mod ? (mod > 0 ? ' +' : ' ') + mod : ''} = ${total}`;
    const [especial, comum, animal] = b.faixas;
    if (total <= especial) {
        if (!a.sinal) { a.sinal = { t: a.t }; return alerta(`👁️ Sinal de Presença: algo perigoso está por perto (${conta}).`); }
        a.sinal = null; surgir('especial');
    } else if (total <= comum) surgir('comum');
    else if (total <= animal) surgir('animal');
    else anotar(`🍃 Calmo (${conta}): ${b.calmo.length ? sorteio(b.calmo) : sorteio(['Uma fonte de água limpa.', 'Ervas úteis (valem 1 poção simples).', 'Um abrigo natural para descanso.', 'Um viajante ou NPC no caminho.', 'Uma pista de quest ou ruína antiga.', 'Vista aberta do bioma (mostre o mapa).'])}`);
}

// Avança minuto a minuto e para no primeiro perigo
function avancar(minutos) {
    a.perigo = null;
    while (minutos > 0 && !a.perigo) {
        const passo = Math.min(1, minutos);
        minutos -= passo; a.t += passo; a.acumulado += passo;
        if (biomaAtual()?.vila) { a.acumulado = 0; continue; }
        if (a.sinal && a.modo === 'explorando' && a.t - a.sinal.t >= 18) { a.sinal = null; surgir('especial'); }
        else if (a.acumulado >= (a.modo === 'descansando' ? 120 : a.freq) - 1e-6) { a.acumulado = 0; rolarEncontro(); }
    }
    atualizar();
}

function pausar() { clearInterval(relogio); relogio = null; atualizar(); }
function tocar() {
    if (!biomaAtual()) return alert('Importe o arquivo de biomas e escolha um bioma.');
    a.perigo = null;
    relogio = setInterval(() => avancar(1 / a.ritmo), 1000);
    atualizar();
}

const CAIXA = 'border border-metal bg-fundo px-2 py-1 max-w-full';
const botao = (r, acao) => `<button type="button" data-a="${acao}" class="border border-metal px-3 py-1 cursor-pointer">${r}</button>`;
const lista = (rotulo, k, opcoes) => `<label>${rotulo} <select data-k="${k}" class="${CAIXA}">${opcoes.map(([v, n]) => `<option value="${esc(v)}" ${String(a[k]) === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
const marca = (rotulo, k) => `<label><input type="checkbox" data-k="${k}" ${a[k] ? 'checked' : ''}> ${rotulo}</label>`;
const numero = (rotulo, k, min) => `<label>${rotulo} <input type="number" min="${min}" data-k="${k}" value="${a[k]}" class="${CAIXA} w-20"></label>`;
const arquivo = (rotulo, id) => `<label class="border border-metal px-3 py-1 cursor-pointer">${rotulo}<input type="file" id="${id}" accept=".json" class="sr-only"></label>`;

function montar() {
    area.innerHTML = `<section class="border-4 border-double border-metal bg-painel p-4 text-center space-y-3">
            <div id="relogio"></div><div id="controles" class="flex flex-wrap justify-center gap-2"></div>
            <details id="ajuste" class="text-sm"><summary class="cursor-pointer">Mudar o horário</summary>
                <div class="flex flex-wrap justify-center items-center gap-2 pt-2"><label>Dia <input id="novo-dia" type="number" min="1" class="${CAIXA} w-20"></label>
                <label>Hora <input id="nova-hora" type="time" class="${CAIXA}"></label>${botao('Aplicar', 'ajustar')}</div></details></section>
        <div id="perigo" role="status"></div>
        <section class="flex flex-wrap items-center gap-3">
            ${lista('Local', 'bioma', [['', 'escolher'], ...biomas.map((b) => [b.nome, b.vila ? `🏘️ ${b.nome}` : b.nome])])}
            ${lista('Modo', 'modo', [['explorando', 'Explorando'], ['descansando', 'Descansando (rola a cada 2 h)']])}
            ${lista('Ritmo', 'ritmo', [2, 3, 4, 6].map((n) => [n, `${n} min por hora`]))}
            ${lista('Rolar a cada', 'freq', [6, 30, 60].map((n) => [n, `${n} min`]))}
            ${numero('Jogadores', 'jogadores', 1)} ${numero('Sinais ignorados', 'sinais', 0)}
            ${marca('Barulho ou combate recente', 'barulho')} ${marca('Estrada ou trilha', 'estrada')} ${marca('Grupo discreto', 'discreto')}
        </section>
        <details class="text-sm"><summary>Regras deste bioma</summary><p id="regras" class="whitespace-pre-line"></p></details>
        <section class="space-y-2"><h2 class="font-titulo text-2xl text-metal border-b border-metal">Diário</h2>
            <div class="flex flex-wrap gap-2"><input id="nota" aria-label="Anotação" placeholder="Escreva uma anotação" class="${CAIXA} flex-1">${botao('Anotar', 'anotar')}</div>
            <ul id="diario" class="space-y-1 max-h-96 overflow-y-auto"></ul></section>
        <div class="flex flex-wrap gap-2 text-sm">${arquivo('Importar locais', 'f-biomas')} ${arquivo('Importar aventura', 'f-aventura')} ${botao('Exportar aventura', 'exportar')} ${botao('Nova aventura', 'nova')}</div>`;
    // ao abrir o ajuste, preenche com o horário atual
    $('ajuste').addEventListener('toggle', () => {
        if (!$('ajuste').open) return;
        pausar();
        const t = Math.floor(a.t + 1e-6);
        $('novo-dia').value = Math.floor(t / 1440) + 1;
        $('nova-hora').value = `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
    });
    desenharDiario(); atualizar();
}

function desenharDiario() {
    const el = $('diario');
    if (el) el.innerHTML = a.diario.map((d) => `<li class="border-l-4 border-metal bg-painel px-2 py-1"><small class="text-metal">${hora(d.t)}</small> ${esc(d.texto)}</li>`).join('') || '<li>Nada anotado ainda.</li>';
}

let controlesAtuais = '', perigoAtual = '';
function atualizar() {
    if (!$('relogio')) return;
    $('relogio').innerHTML = `<p class="font-titulo text-4xl">${hora(a.t)}</p><p>${periodo()}${biomaAtual()?.vila ? ' · 🏘️ na vila, sem encontros' : ''} · ${relogio ? 'tempo passando' : 'pausado'}${a.sinal ? ' · 👁️ há um Sinal na área' : ''}</p>`;
    // só recria os botões quando mudam, para o clique não se perder a cada segundo
    const controles = botao(relogio ? '⏸ Pausar' : '▶ Passar o tempo', 'tocar') + botao('+10 min', 'p10') + botao('+1 h', 'p60') + botao('Até amanhecer', 'amanhecer') + (a.sinal ? botao('Saímos da área', 'sair') : '');
    if (controles !== controlesAtuais || !$('controles').innerHTML) $('controles').innerHTML = controlesAtuais = controles;
    const p = a.perigo;
    const perigo = p ? `<div class="border-4 border-amber-500 bg-painel p-3 space-y-2"><p><b>${esc(p.texto)}</b></p>${p.inimigos.length ? botao('⚔️ Abrir batalha', 'batalha') : ''} ${botao('Fechar aviso', 'fechar')}</div>` : '';
    if (perigo !== perigoAtual || !$('perigo').innerHTML) $('perigo').innerHTML = perigoAtual = perigo;
    $('regras').textContent = biomaAtual()?.regras || 'Sem regras especiais.';
    salvar();
}

area.addEventListener('click', (e) => {
    const acao = e.target.closest('[data-a]')?.dataset.a;
    if (!acao) return;
    if (acao === 'tocar') return relogio ? pausar() : tocar();
    if (acao === 'p10') return avancar(10);
    if (acao === 'p60') return avancar(60);
    if (acao === 'amanhecer') return avancar((6 * 60 - (a.t % 1440) + 1440) % 1440 || 1440);
    if (acao === 'ajustar') {
        const dia = Math.trunc(Number($('novo-dia').value)), [h, m] = $('nova-hora').value.split(':').map(Number);
        if (!(dia >= 1) || Number.isNaN(m)) return alert('Informe o dia e a hora.');
        // mudar o horário à mão não rola encontros
        a.t = (dia - 1) * 1440 + h * 60 + m; a.acumulado = 0; a.perigo = null;
        if (a.sinal) a.sinal.t = a.t;
        $('ajuste').open = false;
        anotar('🕰️ O Mestre ajustou o horário.');
    }
    if (acao === 'sair') { a.sinal = null; anotar('O grupo saiu da área do Sinal.'); }
    if (acao === 'fechar') a.perigo = null;
    if (acao === 'anotar') { const t = $('nota').value.trim(); if (!t) return; anotar(`📝 ${t}`); $('nota').value = ''; }
    if (acao === 'batalha') {
        const salvos = ler('eterngears-monstros', []).map((m) => m.nome);
        const faltam = a.perigo.inimigos.filter((i) => !salvos.includes(i.nome)).map((i) => i.nome);
        if (faltam.length) return alert(`Importe os inimigos na página Fichas. Falta: ${faltam.join(', ')}`);
        if (localStorage.getItem('eterngears-batalha') && !confirm('Há uma batalha em andamento. Os inimigos entrarão quando ela for encerrada. Abrir?')) return;
        gravar('eterngears-encontro', a.perigo.inimigos);
        pausar(); location.href = 'batalha.html'; return;
    }
    if (acao === 'exportar') {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([JSON.stringify(a, null, 2)], { type: 'application/json' }));
        link.download = 'aventura-eterngears.json'; link.click(); return URL.revokeObjectURL(link.href);
    }
    if (acao === 'nova') { if (!confirm('Apagar o relógio e o diário atuais?')) return; pausar(); a = NOVA(); salvar(); return montar(); }
    atualizar();
});
area.addEventListener('keydown', (e) => { if (e.target.id === 'nota' && e.key === 'Enter') area.querySelector('[data-a=anotar]').click(); });
area.addEventListener('change', async (e) => {
    const el = e.target, k = el.dataset.k;
    if (k) {
        a[k] = el.type === 'checkbox' ? el.checked : ['ritmo', 'freq', 'jogadores', 'sinais'].includes(k) ? Math.max(k === 'jogadores' ? 1 : 0, Number(el.value) || 0) : el.value;
        if (k === 'bioma') a.sinal = null;
        if (k === 'modo' || k === 'freq') a.acumulado = 0;
        return atualizar();
    }
    if (el.type !== 'file') return;
    try {
        const dados = JSON.parse(await el.files[0].text());
        if (el.id === 'f-biomas') {
            if (!dados.every((b) => b.nome && b.faixas)) throw new Error();
            biomas = dados; gravar(CHAVE_BIOMAS, biomas);
        } else {
            if (!Array.isArray(dados.diario)) throw new Error();
            pausar(); a = { ...NOVA(), ...dados }; salvar();
        }
        montar();
    } catch { alert('Arquivo inválido.'); }
});

montar();