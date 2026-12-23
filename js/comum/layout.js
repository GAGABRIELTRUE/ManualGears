// Header, menu lateral e rodapé de todas as páginas. Edite os links só aqui.
(() => {
    const paginas = [
        ['index.html', 'Início'],
        ['fichas.html', 'Fichas'],
        ['aventura.html', 'Aventura'],
        ['batalha.html', 'Batalha'],
    ];
    const atual = location.pathname.split('/').pop() || 'index.html';
    const links = paginas.map(([url, nome]) => `
        <li><a href="${url}" ${url === atual ? 'aria-current="page"' : ''}
            class="block border-b border-metal/40 px-2 py-3 hover:text-metal aria-[current=page]:font-bold aria-[current=page]:text-metal">${nome}</a></li>`).join('');

    document.body.insertAdjacentHTML('afterbegin', `
        <header class="fixed inset-x-0 top-0 h-16 flex items-center gap-3 px-4 bg-painel border-b-4 border-double border-metal">
            <button id="abrir-menu" type="button" aria-label="Abrir menu" class="p-2 text-2xl leading-none text-metal cursor-pointer">&#9776;</button>
            <a href="index.html" class="font-titulo text-2xl text-metal">Etern Gears</a>
            <button id="alternar-tema" type="button" class="ml-auto border border-metal px-3 py-1 text-sm cursor-pointer">Modo escuro</button>
        </header>
        <dialog id="menu" aria-label="Menu" class="m-0 h-dvh max-h-dvh w-64 bg-painel text-tinta border-r-4 border-double border-metal backdrop:bg-black/60">
            <nav class="p-4">
                <button id="fechar-menu" type="button" aria-label="Fechar menu" class="mb-4 p-2 text-2xl leading-none text-metal cursor-pointer">&times;</button>
                <ul>${links}</ul>
            </nav>
        </dialog>`);

    document.body.insertAdjacentHTML('beforeend', `
        <footer class="border-t-4 border-double border-metal py-6 text-center text-sm">Etern Gears</footer>`);
})();
