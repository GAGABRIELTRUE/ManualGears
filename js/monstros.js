// Fichas de inimigos, salvas no navegador
const area = document.getElementById('area');
let lista = carregarMonstros(), editando = null;
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CAIXA = 'w-full border border-metal bg-fundo px-2 py-1';
const CAMPOS = [['nome', 'Nome', 'text'], ['vida', 'Dado de vida (ex.: 3d6 ou 2d8+4)', 'text'], ['ca', 'CA', 'number'], ['cd', 'CD (desafio)', 'number'], ['atq', 'Bônus de ataque', 'number']];
const linha = (x = {}) => `<div class="ataque grid gap-2 sm:grid-cols-4 border border-metal bg-painel p-3">${[['nome', 'Ataque'], ['chance', 'Chance %'], ['dano', 'Dano (ex.: 1d4)'], ['efeito', 'Efeito']].map(([k, r]) => `<label>${r}<input data-k="${k}" value="${esc(x[k])}" class="${CAIXA}"></label>`).join('')}<button type="button" data-a="tirar" class="border border-metal px-3 py-1 cursor-pointer justify-self-start">Remover</button></div>`;
const botao = (r, a, id = '') => `<button type="button" data-a="${a}" data-id="${esc(id)}" class="border border-metal px-3 py-1 cursor-pointer">${r}</button>`;
const gravar = () => { try { localStorage.setItem('eterngears-monstros', JSON.stringify(lista)); } catch { alert('Não consegui salvar.'); } };

function desenhar() {
    const m = lista.find((x) => x.id === editando) || { vida: '2d6', ca: 12, cd: 1, atq: 3 };
    const secao = (t, c) => `<section class="space-y-3"><h2 class="font-titulo text-2xl text-metal border-b border-metal">${t}</h2>${c}</section>`;
    const campo = ([k, r, t]) => `<label class="block">${r}<input id="${k}" type="${t}" value="${esc(m[k])}" class="${CAIXA}"></label>`;
    if (m.vida === undefined) m.vida = m.hp;
    area.innerHTML = `<div class="flex flex-wrap gap-2 items-end">
        <label class="w-full sm:w-64">Ficha de inimigo<select id="escolher" class="${CAIXA}"><option value="">Novo inimigo</option>${[...lista].sort((a, b) => a.nome.localeCompare(b.nome)).map((x) => `<option value="${esc(x.id)}" ${x.id === editando ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></label>
        ${botao('Nova', 'cancelar')}${editando ? botao('Apagar', 'apagar', editando) : ''}${lista.length ? botao('Exportar todos', 'exportar') : ''}
        <label class="border border-metal px-3 py-1 cursor-pointer">Importar<input type="file" id="arquivo" accept=".json" class="sr-only"></label></div>
        ${secao('Informações básicas', campo(CAMPOS[0]) + `<label class="flex gap-2"><input type="checkbox" id="ia" ${m.ia ? 'checked' : ''}> Esperto ou chefe</label>`)}
        ${secao('Estatísticas de combate', `<div class="grid gap-3 grid-cols-2 sm:grid-cols-3">${CAMPOS.slice(1).map(campo).join('')}</div>`)}
        ${secao('Ataques', `<div id="ataques" class="space-y-2">${(m.ataques || []).map(linha).join('')}</div>${botao('+ Ataque', 'ataque')}`)}
        ${secao('Traços e anotações', `<textarea id="notas" rows="10" aria-label="Traços e anotações" class="${CAIXA}">${esc(m.notas)}</textarea>`)}
        ${botao('Salvar inimigo', 'salvar')}`;
}

area.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const { a, id } = b.dataset;
    if (a === 'ataque') return document.getElementById('ataques').insertAdjacentHTML('beforeend', linha({ chance: 100 }));
    if (a === 'exportar') {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([JSON.stringify(lista, null, 2)], { type: 'application/json' }));
        link.download = 'inimigos-eterngears.json';
        link.click();
        return URL.revokeObjectURL(link.href);
    }
    if (a === 'tirar') return b.closest('.ataque').remove();
    if (a === 'apagar') { if (!confirm('Apagar este inimigo?')) return; lista = lista.filter((x) => x.id !== id); }
    if (a === 'salvar') {
        const novo = { id: editando || Date.now().toString(36), notas: document.getElementById('notas').value, ia: document.getElementById('ia').checked };
        for (const [k, , t] of CAMPOS) { const v = document.getElementById(k).value; novo[k] = t === 'number' ? Number(v) : v; }
        novo.ataques = [...area.querySelectorAll('.ataque')].map((d) => Object.fromEntries([...d.querySelectorAll('[data-k]')].map((c) => [c.dataset.k, c.value.trim()]))).filter((x) => x.nome);
        if (!novo.nome) return alert('Dê um nome ao inimigo.');
        if (!/\d*d[1-9]\d*|^\s*[1-9]\d*\s*$/i.test(novo.vida)) return alert('Defina o dado de vida (ex.: 3d6 ou 2d8+4) ou, para chefes, um número fixo.');
        lista = [...lista.filter((x) => x.id !== novo.id), novo];
    }
    editando = a === 'salvar' ? lista.at(-1).id : null;
    gravar(); desenhar();
});
area.addEventListener('change', async (e) => {
    if (e.target.id === 'escolher') { editando = e.target.value || null; return desenhar(); }
    if (e.target.id !== 'arquivo') return;
    try {
        const novos = JSON.parse(await e.target.files[0].text()).filter((x) => x.id && x.nome);
        lista = [...lista.filter((x) => !novos.some((n) => n.id === x.id)), ...novos];
        gravar(); desenhar();
    } catch { alert('Esse arquivo não é uma lista de inimigos.'); }
});
desenhar();