// Desenha a ficha e reage aos cliques
let fichas = carregar();
let atual = fichas[0]?.id;
const area = document.getElementById('area');
const ficha = () => fichas.find((f) => f.id === atual);

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CAIXA = 'w-full border border-metal bg-fundo px-2 py-1';
const campo = (rotulo, p, v, tipo = 'text') => `<label class="block">${rotulo}<input id="${p}" data-p="${p}" type="${tipo}" value="${esc(v)}" class="${CAIXA}"></label>`;
const texto = (rotulo, p, v) => `<label class="block">${rotulo}<textarea id="${p}" data-p="${p}" rows="2" class="${CAIXA}">${esc(v)}</textarea></label>`;
const lista = (rotulo, p, v, opcoes, travado) => `<label class="block">${rotulo}<select id="${p}" data-p="${p}" ${travado ? 'disabled' : ''} class="${CAIXA}"><option value="">a escolher</option>${
    Object.entries(opcoes).map(([k, n]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
const nomes = (obj) => Object.fromEntries(Object.keys(obj).map((k) => [k, k]));
const botao = (rotulo, acao, extra = '') => `<button type="button" data-a="${acao}" ${extra} class="border border-metal px-3 py-1 cursor-pointer disabled:opacity-40">${rotulo}</button>`;
const secao = (titulo, corpo) => `<section class="space-y-3"><h2 class="font-titulo text-2xl text-metal border-b border-metal">${titulo}</h2>${corpo}</section>`;
const grade = (corpo) => `<div class="grid gap-3 sm:grid-cols-2">${corpo}</div>`;

function extras(tipo, x, i) {
    return `<div class="border border-metal bg-painel p-3 space-y-2">
        ${campo('Nome', `${tipo}.${i}.nome`, x.nome)}${texto('Descrição e efeitos condicionais', `${tipo}.${i}.desc`, x.desc)}
        ${x.efeitos.map((e, j) => `<div class="flex items-end gap-2">${lista('Altera', `${tipo}.${i}.efeitos.${j}.alvo`, e.alvo, ALVOS)}${campo('Valor', `${tipo}.${i}.efeitos.${j}.valor`, e.valor, 'number')}${botao('×', 'tirar', `data-l="${tipo}.${i}.efeitos" data-i="${j}" aria-label="Remover efeito"`)}</div>`).join('')}
        <label class="flex gap-2"><input type="checkbox" data-p="${tipo}.${i}.equipado" ${x.equipado ? 'checked' : ''}> Equipado / ativo</label>
        ${botao('+ Efeito', 'efeito', `data-l="${tipo}.${i}.efeitos"`)} ${botao('Remover', 'tirar', `data-l="${tipo}" data-i="${i}"`)}</div>`;
}

function bonusRacial(f, c) {
    if (!c.raca || f.raca === 'Humano') return '';
    if (f.bonusRacial) return `<p>Bônus racial: <b>${ATRIBUTOS[f.bonusRacial]} +${c.raca.bonus[f.bonusRacial]}</b></p>${botao('Mestre: destravar bônus', 'destravar-bonus')}`;
    return `<p>Escolha um bônus racial (só uma vez):</p><div class="flex flex-wrap gap-2">${Object.entries(c.raca.bonus)
        .map(([k, v]) => botao(`${ATRIBUTOS[k]} +${v}`, 'bonus', `data-k="${k}"`)).join('')}</div>`;
}

function desenhar() {
    const foco = document.activeElement?.id;
    const f = ficha();
    const barra = `<div class="flex flex-wrap gap-2 items-end">
        ${lista('Ficha', 'escolher', atual, Object.fromEntries(fichas.map((x) => [x.id, x.nome || 'Sem nome'])))}
        ${botao('Nova', 'nova')}${f ? botao('Exportar', 'exportar') + botao('Apagar', 'apagar') : ''}
        <label class="border border-metal px-3 py-1 cursor-pointer">Importar<input type="file" id="importar" accept=".json" class="sr-only"></label></div>`;
    if (!f) { area.innerHTML = barra + '<p>Crie uma ficha ou importe um arquivo.</p>'; return; }

    const c = calcular(f);
    const vertentes = c.classe ? nomes(c.classe.vertentes) : {};
    const aumentos = NIVEIS_AUMENTO.filter((n) => n <= f.nivel);
    const pendentes = [!f.raca && 'raça', c.raca && f.raca !== 'Humano' && !f.bonusRacial && 'bônus racial (em Habilidades e Traços)', !f.classe && 'classe', f.nivel >= 3 && !f.vertente && 'vertente',
        ...aumentos.filter((n) => !(f.aumentos[n]?.talento || (f.aumentos[n]?.a && f.aumentos[n]?.b))).map((n) => `aumento do nível ${n}`),
        c.classe && Array.from({ length: f.nivel - 1 }, (_, i) => i + 2).some((n) => !f.hpRolado[n]) && 'dados de HP'].filter(Boolean);

    const tracos = [
        ...(c.raca ? c.raca.tracos.filter((t) => f.raca !== 'Humano' || !t.startsWith('Versatilidade')) : []),
        c.raca && `Idiomas: ${c.raca.idiomas}`,
        c.classe && `Proficiências: ${c.classe.prof}`, c.classe && `Conjuração: ${c.classe.conj}`,
        f.nivel >= 5 && 'Pico I: Ataque Extra (ao Atacar, ataca duas vezes).',
        f.nivel >= 11 && 'Pico II: Surto de Poder (1 ação adicional por descanso curto).',
        f.nivel >= 17 && 'Pico III: Ápice de Poder (1 minuto, 1 vez por descanso longo).',
        f.nivel >= 3 && f.vertente && `Nível 3, ${f.vertente}: ${c.classe.vertentes[f.vertente]}`,
        f.vertente && f.nivel >= 6 && 'Nível 6, Aprimoramento I: +1 dado do efeito (ou +1 alvo).',
        f.vertente && f.nivel >= 10 && 'Nível 10, Aprimoramento II: +1 uso por descanso (ou dobra a duração).',
        f.vertente && f.nivel >= 14 && 'Nível 14, Aprimoramento III: alcance, área ou alvos dobrados.',
        f.vertente && f.nivel >= 17 && 'Nível 17, Forma Suprema da Marca.',
        f.nivel >= 20 && 'Nível 20: Característica Capitular.', f.nivel >= 25 && 'Nível 25: Transformação Final.',
        ...[f.versatil && f.talentoHumano, ...aumentos.map((n) => f.aumentos[n]?.tipo === 'talento' && f.aumentos[n].talento)]
            .filter(Boolean).map((t) => `Talento ${t}: ${DADOS.talentos[t]}`),
    ].filter(Boolean);

    area.innerHTML = barra
        + (pendentes.length ? `<p role="status" class="border-2 border-metal p-3">Falta escolher: ${pendentes.join(', ')}.</p>` : '')
        + secao('📜 Informações Básicas', grade(
            campo('Nome do Personagem', 'nome', f.nome) + campo('Nome do Jogador', 'jogador', f.jogador)
            + lista('Raça', 'raca', f.raca, nomes(DADOS.racas)) + lista('Classe', 'classe', f.classe, nomes(DADOS.classes), f.vertente)
            + lista('Vertente (não muda depois)', 'vertente', f.vertente, vertentes, f.vertente)
            + campo('Nível', 'nivel', f.nivel, 'number') + campo(`XP (próximo nível em ${XP_TOTAL[f.nivel] ?? 'máximo'})`, 'xp', f.xp, 'number')
            + campo('Conceito', 'conceito', f.conceito))
            + (f.vertente ? botao('Mestre: destravar vertente', 'destravar') : '')
            + (f.raca === 'Humano' ? `<label class="flex gap-2"><input type="checkbox" data-p="versatil" ${f.versatil ? 'checked' : ''}> Versatilidade Humana (perícia e talento no lugar do +1)</label>` : '')
            + (f.versatil && f.raca === 'Humano' ? grade(campo('Perícia', 'pericia', f.pericia) + lista('Talento', 'talentoHumano', f.talentoHumano, nomes(DADOS.talentos))) : ''))
        + secao('⚔️ Estatísticas de Combate', grade(
            campo(`Pontos de Vida: atual / ${c.hp ?? '__'}`, 'hpAtual', f.hpAtual, 'number')
            + `<p>Classe de Armadura: <b>${c.ca}</b><br><small>${esc(c.caOrigem)}</small></p>`
            + `<p>Iniciativa: <b>${sinal(c.iniciativa)}</b><br>Deslocamento: <b>${c.deslocamento} m</b></p>`
            + campo(`Dados de Vida${c.classe ? ` (d${c.classe.dv})` : ''}: atual / ${f.nivel}`, 'dvAtual', f.dvAtual, 'number')
            + campo('Reação disponível: __ / 100', 'reacao', f.reacao, 'number')
            + `<p>Nível de Reação: <b>${c.reacao[0]}</b><br><small>erro ${c.reacao[1]}, crítico ${c.reacao[2]}, Ação Bônus ${c.reacao[3]}, Defesa ou Esquiva ${c.reacao[4]}</small></p>`)
            + (c.classe && f.nivel > 1 ? `<p>Dado rolado de HP por nível (d${c.classe.dv})</p><div class="grid grid-cols-4 sm:grid-cols-6 gap-2">${Array.from({ length: f.nivel - 1 }, (_, i) => campo(`Nv ${i + 2}`, `hpRolado.${i + 2}`, f.hpRolado[i + 2], 'number')).join('')}</div>` : ''))
        + secao('💪 Atributos (pontuação / modificador)', grade(Object.entries(ATRIBUTOS).map(([k, n]) =>
            campo(`${n}: <b>${c.attr[k].valor} / ${sinal(c.attr[k].mod)}</b> (base abaixo)`, `base.${k}`, f.base[k], 'number')).join(''))
            + aumentos.map((n) => { const a = f.aumentos[n] || {}; return `<div class="border border-metal p-3">${lista(`Nível ${n}: aumento ou talento`, `aumentos.${n}.tipo`, a.tipo, { atributo: '+2 em um ou +1 em dois', talento: 'Talento' })}${
                a.tipo === 'talento' ? lista('Talento', `aumentos.${n}.talento`, a.talento, nomes(DADOS.talentos))
                : a.tipo ? grade(lista('+1 em', `aumentos.${n}.a`, a.a, ATRIBUTOS) + lista('+1 em', `aumentos.${n}.b`, a.b, ATRIBUTOS)) : ''}</div>`; }).join(''))
        + secao('🧪 Testes de Resistência', `<ul class="grid grid-cols-2">${Object.entries(ATRIBUTOS).map(([k, n]) => { const p = c.classe?.tr.includes(k); return `<li>${p ? '☑' : '☐'} ${n} ${sinal(c.attr[k].mod + (p ? c.prof : 0))}</li>`; }).join('')}</ul><p>Bônus de Proficiência: +${c.prof}</p>`)
        + secao('🗡️ Ataques e Magias', `<p>🎯 Mira: Tronco (dano total) | Membros (Vantagem, metade do dano) | Cabeça (Desvantagem, crítico).</p><p>📦 Espaços de Ataque: ${f.ataques.length} / ${c.espacosAtaque}</p>`
            + f.ataques.map((a, i) => `<div class="border border-metal bg-painel p-3">${grade(campo('Nome da arma/ataque', `ataques.${i}.nome`, a.nome) + lista(`Atributo (bônus de ataque ${a.atributo ? sinal(c.attr[a.atributo].mod + c.prof) : '__'})`, `ataques.${i}.atributo`, a.atributo, ATRIBUTOS) + campo('Dano/tipo', `ataques.${i}.dano`, a.dano))}${botao('Remover', 'tirar', `data-l="ataques" data-i="${i}"`)}</div>`).join('')
            + botao('+ Ataque', 'ataque', f.ataques.length >= c.espacosAtaque ? 'disabled' : ''))
        + secao('✨ Habilidades e Traços', bonusRacial(f, c) + `<ul class="list-disc pl-5">${tracos.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p>📦 Espaços de Habilidade: ${f.habilidades.length} / ${c.espacosHabilidade}</p>`
            + f.habilidades.map((h, i) => extras('habilidades', h, i)).join('') + botao('+ Habilidade', 'habilidade', f.habilidades.length >= c.espacosHabilidade ? 'disabled' : ''))
        + secao('🎒 Inventário', f.itens.map((x, i) => extras('itens', x, i)).join('') + botao('+ Item', 'item') + grade(campo('Dinheiro (co)', 'dinheiro', f.dinheiro, 'number') + campo('Recursos de classe', 'recurso', f.recurso)))
        + secao('❤️ Personalidade e História', texto('Traços de personalidade', 'personalidade', f.personalidade) + texto('Ideais', 'ideais', f.ideais) + texto('Vínculos', 'vinculos', f.vinculos) + texto('Defeitos', 'defeitos', f.defeitos) + texto('História e flashbacks', 'historia', f.historia));

    if (foco) document.getElementById(foco)?.focus({ preventScroll: true });
}

const caminho = (obj, p) => p.split('.').reduce((o, k) => (o[k] ??= {}), obj);
const atualizar = () => { salvar(fichas); desenhar(); };

area.addEventListener('change', async (e) => {
    const el = e.target;
    if (el.id === 'importar') {
        try {
            const dados = JSON.parse(await el.files[0].text());
            if (!dados.base || !Array.isArray(dados.itens)) throw new Error();
            const nova = { ...novaFicha(), ...dados, id: Date.now().toString(36) };
            fichas.push(nova); atual = nova.id; atualizar();
        } catch { alert('Esse arquivo não é uma ficha válida.'); }
        return;
    }
    const p = el.dataset.p;
    if (!p) return;
    if (p === 'escolher') { atual = el.value || atual; return desenhar(); }
    const f = ficha();
    if (p === 'vertente' && !confirm(`Escolher ${el.value}? Essa escolha não pode ser desfeita.`)) return desenhar();
    const partes = p.split('.'), chave = partes.pop();
    const alvo = partes.length ? caminho(f, partes.join('.')) : f;
    alvo[chave] = el.type === 'checkbox' ? el.checked : el.value;
    if (p === 'raca') f.bonusRacial = '';
    if (p === 'nivel') f.nivel = Math.min(25, Math.max(1, Math.trunc(Number(el.value)) || 1));
    limitar(f);
    // espera o clique/Tab terminar antes de redesenhar
    salvar(fichas); setTimeout(desenhar, 150);
});

area.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const f = ficha(), { a, l, i } = b.dataset;
    if (a === 'nova') { const n = novaFicha(); fichas.push(n); atual = n.id; }
    if (a === 'exportar') return exportar(f);
    if (a === 'apagar') { if (!confirm('Apagar esta ficha?')) return; fichas = fichas.filter((x) => x !== f); atual = fichas[0]?.id; }
    if (a === 'destravar') { if (!confirm('Só o Mestre: destravar a vertente?')) return; f.vertente = ''; }
    if (a === 'bonus') { if (!confirm(`Escolher ${b.textContent}? Só dá para escolher uma vez.`)) return; f.bonusRacial = b.dataset.k; }
    if (a === 'destravar-bonus') { if (!confirm('Só o Mestre: destravar o bônus racial?')) return; f.bonusRacial = ''; }
    if (a === 'ataque') f.ataques.push({});
    if (a === 'item' || a === 'habilidade') f[a === 'item' ? 'itens' : 'habilidades'].push({ equipado: true, efeitos: [] });
    if (a === 'efeito') caminho(f, l).push({ alvo: '', valor: 1 });
    if (a === 'tirar') caminho(f, l).splice(Number(i), 1);
    if (a === 'nova' || a === 'apagar') { salvar(fichas); return desenhar(); }
    limitar(f);
    atualizar();
});

desenhar();