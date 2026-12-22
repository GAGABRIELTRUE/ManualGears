// Textos dos botões "?". Edite aqui quando as regras mudarem.
const AJUDA = {
    turno: ['Seu turno', 'Uma Ação (atacar, lançar magia ou Esquivar), uma Ação Bônus (certas habilidades ou magias rápidas) e Movimento até o seu deslocamento. Reações são usadas fora do turno.'],
    atacar: ['Atacar', 'Gasta a Ação. Tronco: rolagem normal, dano total. Membros: vantagem, metade do dano. Cabeça: desvantagem e, se acertar, crítico (dados de dano rolados de novo).'],
    golpe: ['Golpe novo', 'Sorteia o dado de dano do golpe. Depois escolha Manter (fica na ficha) ou Descartar. Outro sorteio só após um descanso curto.'],
    item: ['Usar item', 'Registra o item, soma a cura digitada em você e passa a vez.'],
    trocar: ['Trocar', 'Gasta a Ação: você vai para a reserva e outro personagem assume o seu lugar.'],
    erro: ['Reação ao erro', 'Libera quando um inimigo erra um ataque contra você.'],
    critico: ['Reação ao crítico', 'Libera quando você acerta um crítico.'],
    bonus: ['Reação como Ação Bônus', 'Você usa a Reação como uma Ação Bônus. Na fuga, esses pontos valem 1 sucesso automático na Barra de Fuga.'],
    defesa: ['Defesa ou Esquiva', 'Você faz uma defesa como Ação Bônus, ou a Esquiva.'],
    carregar: ['Carregar Reação', 'Gasta a Ação para ganhar o triplo dos pontos de Reação desta rodada (máximo 100).'],
};
const ajuda = (k) => `<button type="button" popovertarget="ajuda-${k}" aria-label="Ajuda: ${AJUDA[k][0]}" class="size-7 rounded-full border border-metal text-metal cursor-pointer">?</button>`;
const painesDeAjuda = () => Object.entries(AJUDA).map(([k, [t, d]]) => `<div popover id="ajuda-${k}" class="m-auto w-80 max-w-[90vw] border-4 border-double border-metal bg-painel text-tinta p-4"><h3 class="font-titulo text-xl text-metal">${t}</h3><p>${d}</p></div>`).join('');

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