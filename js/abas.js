// Abas da página de fichas: ver as que existem ou criar/editar
(() => {
    const barra = document.getElementById('abas');
    const editores = { personagem: document.getElementById('ed-personagem'), inimigo: document.getElementById('ed-inimigo') };
    let aba = 'ver', tipo = 'personagem', busca = '';
    const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const botao = (rotulo, acao, extra = '') => `<button type="button" data-a="${acao}" ${extra} class="border border-metal px-3 py-1 cursor-pointer aria-pressed:bg-metal aria-pressed:text-fundo">${rotulo}</button>`;
    const listar = () => (tipo === 'personagem' ? carregar() : carregarMonstros());
    const gravar = (itens) => {
        if (tipo === 'personagem') return salvar(itens);
        try { localStorage.setItem('eterngears-monstros', JSON.stringify(itens)); } catch { alert('Não consegui salvar.'); }
    };
    const baixar = (dados, nome) => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' }));
        link.download = nome; link.click(); URL.revokeObjectURL(link.href);
    };

    function cartoes() {
        const itens = listar().filter((x) => (x.nome || '').toLowerCase().includes(busca.toLowerCase()))
            .sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
        return itens.map((x) => `<li class="border border-metal bg-painel p-3 space-y-2">
            <b class="font-titulo text-xl">${esc(x.nome || 'Sem nome')}</b>
            <p class="text-sm">${esc(tipo === 'personagem' ? [x.raca, x.classe, 'nível ' + x.nivel].filter(Boolean).join(', ') : `CD ${x.cd} · vida ${x.vida || x.hp} · CA ${x.ca}`)}</p>
            <div class="flex flex-wrap gap-2 text-sm">${['abrir', 'exportar', 'apagar'].map((a) => botao(a[0].toUpperCase() + a.slice(1), a, `data-id="${esc(x.id)}"`)).join('')}</div></li>`).join('')
            || '<li>Nenhuma ficha encontrada.</li>';
    }

    function desenhar() {
        for (const [nome, el] of Object.entries(editores)) if (aba === 'ver' || nome !== tipo) { el.hidden = true; el.innerHTML = ''; }
        const tipos = `<div class="flex gap-2">${botao('Personagens', 'tipo', `data-v="personagem" aria-pressed="${tipo === 'personagem'}"`)}${botao('Inimigos', 'tipo', `data-v="inimigo" aria-pressed="${tipo === 'inimigo'}"`)}</div>`;
        barra.innerHTML = `<div class="flex gap-2 border-b-4 border-double border-metal pb-2">${botao('Ver fichas', 'aba', `data-v="ver" aria-pressed="${aba === 'ver'}"`)}${botao('Criar / editar', 'aba', `data-v="criar" aria-pressed="${aba === 'criar'}"`)}</div>${tipos}`
            + (aba === 'ver'
                ? `<div class="flex flex-wrap gap-2"><input id="busca" type="search" placeholder="Buscar pelo nome" aria-label="Buscar pelo nome" value="${esc(busca)}" class="flex-1 min-w-0 border border-metal bg-fundo px-2 py-1">
                    <label class="border border-metal px-3 py-1 cursor-pointer">Importar<input type="file" id="importar" accept=".json" class="sr-only"></label>
                    ${tipo === 'inimigo' ? botao('Exportar todos', 'todos') : ''}</div><ul id="cartoes" class="grid gap-3 sm:grid-cols-2">${cartoes()}</ul>`
                : botao(tipo === 'personagem' ? '+ Novo personagem' : '+ Novo inimigo', 'novo'));
    }

    function abrir(id) {
        aba = 'criar'; desenhar();
        editores[tipo].hidden = false;
        (tipo === 'personagem' ? editorPersonagem : editorInimigo)(id);
    }

    barra.addEventListener('click', (e) => {
        const b = e.target.closest('[data-a]');
        if (!b) return;
        const { a, v, id } = b.dataset;
        if (a === 'novo') return abrir(null);
        if (a === 'abrir') return abrir(id);
        const item = listar().find((x) => x.id === id);
        if (a === 'exportar') return baixar(tipo === 'inimigo' ? [item] : item, `${tipo}-${item.nome || 'sem-nome'}.json`);
        if (a === 'todos') return baixar(listar(), 'inimigos-eterngears.json');
        if (a === 'apagar') { if (!confirm(`Apagar ${item.nome || 'esta ficha'}?`)) return; gravar(listar().filter((x) => x.id !== id)); }
        if (a === 'aba') aba = v;
        if (a === 'tipo') { tipo = v; busca = ''; }
        desenhar();
    });
    barra.addEventListener('input', (e) => {
        if (e.target.id !== 'busca') return;
        busca = e.target.value;
        document.getElementById('cartoes').innerHTML = cartoes();
    });
    // Importa personagem (um objeto) ou inimigos (uma lista) e mostra a aba certa
    barra.addEventListener('change', async (e) => {
        if (e.target.id !== 'importar') return;
        try {
            const dados = JSON.parse(await e.target.files[0].text());
            if (Array.isArray(dados)) {
                const novos = dados.filter((x) => x.id && x.nome);
                if (!novos.length) throw new Error();
                tipo = 'inimigo';
                gravar([...listar().filter((x) => !novos.some((n) => n.id === x.id)), ...novos]);
            } else {
                if (!dados.base || !Array.isArray(dados.itens)) throw new Error();
                tipo = 'personagem';
                gravar([...listar(), { ...novaFicha(), ...dados, id: Date.now().toString(36) }]);
            }
            desenhar();
        } catch { alert('Esse arquivo não é uma ficha válida.'); }
    });
    desenhar();
})();
