// Abre e fecha a barra lateral (carregar depois do layout.js)
(() => {
    const menu = document.getElementById('menu');
    document.getElementById('abrir-menu').addEventListener('click', () => menu.showModal());
    document.getElementById('fechar-menu').addEventListener('click', () => menu.close());
    menu.addEventListener('click', (e) => {
        if (e.target === menu || e.target.closest('a')) menu.close();
    });
})();
