// Cliques da batalha e primeira exibição
area.addEventListener('change', (e) => { if (e.target.id === 'mesa') { luta.mesa = e.target.checked; salvarTudo(); desenhar(); } });

area.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = b.dataset.a;
    if (a === 'add' || a === 'remover') {
        if (a === 'add') { const id = val('monstro'); escolhidos[id] = Math.min(30, (escolhidos[id] || 0) + Math.max(1, Math.trunc(Number(val('qtd'))) || 1)); }
        else delete escolhidos[b.dataset.id];
        document.getElementById('escolhidos').innerHTML = listaEscolhidos(); return;
    }
    if (a === 'comecar') {
        const jog = [...document.querySelectorAll('.jogador:checked')].map((x) => ({ ficha: x.value, nome: fichas.find((f) => f.id === x.value).nome || 'Sem nome', ini: val('ini-' + x.value) === '' ? dado(20) + calcular(fichas.find((f) => f.id === x.value)).iniciativa : Number(val('ini-' + x.value)) }));
        const montando = monstros.flatMap((m) => { const q = escolhidos[m.id] || 0; return Array.from({ length: q }, (_, i) => { const rolagem = rolarDano(m.vida || '', false); const vida = Math.max(1, rolagem ? rolagem.total : Number(m.vida || m.hp) || 1); return { ...m, rolagemVida: rolagem ? `${rolagem.texto} = ${vida}` : `fixa em ${vida} (sem dado na ficha)`, ficha: undefined, hp: vida, max: vida, nome: q > 1 ? `${m.nome} ${i + 1}` : m.nome }; }); });
        if (!jog.length || !montando.length) return alert('Escolha ao menos um jogador e um inimigo.');
        luta = { rodada: 0, vez: 0, ordem: [], log: [], todos: [...jog, ...montando.map((m) => ({ ...m, ini: dado(20) }))].map((p, id) => ({ ...p, id, frente: false })) };
        novaRodada(); for (const q of lado(false)) registrar(`Vida de ${q.nome}: ${q.rolagemVida}`); registrar('Iniciativa: ' + luta.ordem.map((i) => `${luta.todos[i].nome} ${luta.todos[i].ini}`).join(', ')); salvarTudo(); return desenhar();
    }
    const fechar = () => { luta = null; try { localStorage.removeItem(CHAVE_LUTA); } catch {} desenhar(); };
    if (a === 'encerrar') { luta.encerrando = true; salvarTudo(); return desenhar(); }
    if (a === 'voltar') { delete luta.encerrando; salvarTudo(); return desenhar(); }
    if (a === 'sem-xp') { if (confirm('Encerrar sem dar XP?')) fechar(); return; }
    if (a === 'dar-xp') {
        const resumo = lado(true).filter((q) => q.rodadas).map((q) => {
            const f = fichaDe(q), ganho = xpDe(val(`rod-${q.id}`), document.getElementById(`fuga-${q.id}`).checked), antes = f.nivel;
            f.xp = Number(f.xp || 0) + ganho;
            while (f.nivel < 25 && f.xp >= XP_TOTAL[f.nivel]) f.nivel++;
            return `${q.nome}: +${ganho} XP (total ${f.xp})${f.nivel > antes ? `, subiu para o nível ${f.nivel}!` : ''}`;
        });
        salvar(fichas); alert(resumo.join('\n')); return fechar();
    }

    const p = luta.todos[luta.ordem[luta.vez]], alvo = luta.todos[val('alvo')], f = p.ficha && fichaDe(p);
    rolagens = [];
    if (a !== 'hp') delete luta.dica;
    if (['rolar-ataque', 'atacar', 'extra', 'errar', 'inimigo', 'passar'].includes(a)) delete luta.gatilho;
    if (a === 'reagir') { luta.dica = b.dataset.k; const q = luta.todos[b.dataset.id]; fichaDe(q).reacao -= Number(b.dataset.c); q.usadas = (q.usadas || 0) + 1;
        const nomes = { erro: 'ao erro do inimigo', critico: 'ao próprio crítico', bonus: 'como Ação Bônus', defesa: 'de Defesa ou Esquiva' };
        registrar(`${q.nome} ativou a Reação ${nomes[b.dataset.k]} (${b.dataset.c} pontos)`);
        if (['erro', 'critico', 'bonus'].includes(b.dataset.k)) (luta.extras ??= []).push({ id: q.id, tipo: b.dataset.k, alvo: luta.gatilho?.alvo });
        if (luta.gatilho?.tipo === b.dataset.k) delete luta.gatilho; }
    if (a === 'atacar' && golpear(p, alvo, null, val('mira'), { dano: val('dano'), nat20: document.getElementById('nat20').checked })) passar();
    if (a === 'rolar-ataque' && golpear(p, alvo, f.ataques[val('golpe')], val('mira'))) passar();
    if (a === 'extra') {
        const x = luta.extras[0], q = luta.todos[x.id];
        const manual = luta.mesa && { dano: val('x-dano'), nat20: document.getElementById('x-nat20').checked };
        const rotulo = x.tipo === 'erro' ? 'contra-ataque' : 'ação bônus';
        if (golpear(q, luta.todos[val('x-alvo')], fichaDe(q).ataques[val('x-golpe')], val('x-mira'), manual, rotulo)) luta.extras.shift();
    }
    if (a === 'dispensar') { const x = luta.extras.shift(); registrar(`${luta.todos[x.id].nome}: ${x.tipo === 'erro' ? 'contra-ataque' : 'ação bônus'} resolvido na mesa`); }
    if (a === 'livre') { const n = Number(b.dataset.n), v = dado(n); rolagens = [[n, v]]; registrar(`Rolagem livre d${n}: ${v}`); }
    if (a === 'errar') { registrar(`${p.nome} errou`); passar(); }
    if (a === 'inimigo') {
        const vivos = frente(true).filter((x) => hp(x) > 0), v = alvo || vivos[dado(vivos.length) - 1];
        if (!v) return;
        const lista = ataquesDe(p);
        let sorte = Math.random() * lista.reduce((s, x) => s + Number(x.chance || 0), 0);
        const atq = val('ataque') === '' ? lista.find((x) => (sorte -= Number(x.chance || 0)) < 0) || lista[0] : lista[val('ataque')];
        let res;
        if (/\bTR\b/.test(atq.efeito || '')) res = `pede teste de resistência${atq.dano ? `, dano rolado ${rolarDano(atq.dano, false)?.total ?? 0} (use Ajustar HP)` : ''}`;
        else if (!atq.dano) res = 'sem dano direto';
        else {
            const d20 = dado(20); rolagens = [[20, d20]]; const acertou = d20 === 20 || (d20 > 1 && d20 + p.atq >= calcular(fichaDe(v)).ca);
            const golpeado = acertou ? rolarDano(atq.dano, d20 === 20) : null, dano = golpeado?.total ?? 0; rolagens.push(...(golpeado?.dados || []));
            mudarHp(v, -dano); res = `d20 ${d20}, ${acertou ? dano + ' de dano' : 'errou'}`;
            if (!acertou) luta.gatilho = { id: v.id, tipo: 'erro', alvo: p.id, texto: `${p.nome} errou ${v.nome}!` };
        }
        registrar(`${p.nome} usou ${atq.nome} em ${v.nome}: ${res}${atq.efeito ? ` [${atq.efeito}]` : ''}`); passar();
    }
    if (a === 'hp') { const q = luta.todos[b.dataset.id], n = Number(prompt(`Somar ao HP de ${q.nome} (use -5 para dano):`)); if (!n) return; mudarHp(q, n); registrar(`${q.nome}: HP ${n > 0 ? '+' : ''}${n}`); }
    if (a === 'sortear') { const lados = Math.max(1, Number(val('faces'))), faces = dado(lados); rolagens = [[lados, faces]]; luta.golpe = { id: p.id, nome: val('nomeGolpe') || 'Golpe novo', faces }; f.sorteou = true; }
    if (a === 'manter') { f.ataques = [...f.ataques.filter((x) => !x.improvisado), { nome: luta.golpe.nome, dano: `1d${luta.golpe.faces}`, improvisado: true }]; registrar(`${p.nome} aprendeu ${luta.golpe.nome}`); delete luta.golpe; }
    if (a === 'descartar') delete luta.golpe;
    if (a === 'descanso') f.sorteou = false;
    if (a === 'carregar') {
        // o ganho normal já entrou no início da rodada: somar mais 2x dá o triplo
        const extra = 2 * (p.ganho ?? ganhoDe(p));
        f.reacao = Math.min(100, Number(f.reacao || 0) + extra);
        registrar(`${p.nome} carregou Reação: +${extra} (${f.reacao}/100)`); passar();
    }
    if (a === 'item') { mudarHp(p, Number(val('cura'))); registrar(`${p.nome} usou ${val('item') || 'um item'}`); passar(); }
    if (a === 'trocar') { const n = luta.todos[val('entra')]; p.frente = false; n.frente = true; luta.ordem[luta.vez] = n.id; n.usadas = 0; contarRodada(n); registrar(`${p.nome} deu lugar a ${n.nome}`); passar(); }
    if (a === 'passar') passar();
    salvarTudo(); desenhar(); animarDados(rolagens);
});
// Inimigos vindos da página de aventura
if (!luta) {
    try {
        for (const i of JSON.parse(localStorage.getItem('eterngears-encontro')) || []) {
            const m = monstros.find((x) => x.nome === i.nome);
            if (m) escolhidos[m.id] = i.qtd;
        }
        localStorage.removeItem('eterngears-encontro');
    } catch {}
}

desenhar();
