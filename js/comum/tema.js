// Carregue no <head>, sem defer, para a página não piscar
(() => {
    const raiz = document.documentElement;
    const sistema = window.matchMedia('(prefers-color-scheme: dark)');
    const salvo = () => { try { return localStorage.getItem('tema'); } catch { return null; } };
    const aplicar = (tema) => {
        raiz.dataset.theme = tema;
        const botao = document.getElementById('alternar-tema');
        if (botao) botao.textContent = tema === 'dark' ? 'Modo claro' : 'Modo escuro';
    };
    const doSistema = () => (sistema.matches ? 'dark' : 'light');

    aplicar(salvo() || doSistema());
    document.addEventListener('DOMContentLoaded', () => aplicar(raiz.dataset.theme));
    sistema.addEventListener('change', () => { if (!salvo()) aplicar(doSistema()); });
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#alternar-tema')) return;
        const novo = raiz.dataset.theme === 'dark' ? 'light' : 'dark';
        aplicar(novo);
        try { localStorage.setItem('tema', novo); } catch {}
    });
})();
