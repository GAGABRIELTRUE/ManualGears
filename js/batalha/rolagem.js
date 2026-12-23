// Rolagem e animação dos dados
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

// Dados girando na tela (clique para pular)
function animarDados(lista) {
    if (!lista.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tela = document.createElement('div');
    tela.className = 'fixed inset-0 z-50 flex flex-wrap items-center justify-center content-center gap-6 bg-black/60 cursor-pointer';
    tela.innerHTML = lista.map(([f]) => `<figure class="text-center text-white"><div class="dado girando">?</div><figcaption>d${f}</figcaption></figure>`).join('');
    document.body.append(tela);
    const dados = tela.querySelectorAll('.dado');
    const giro = setInterval(() => dados.forEach((d, i) => (d.textContent = 1 + Math.floor(Math.random() * lista[i][0]))), 70);
    const parar = setTimeout(() => {
        clearInterval(giro);
        dados.forEach((d, i) => { d.textContent = lista[i][1]; d.classList.remove('girando'); });
    }, 900);
    const fechar = () => { clearInterval(giro); clearTimeout(parar); tela.remove(); };
    tela.addEventListener('click', fechar);
    setTimeout(fechar, 2300);
}
