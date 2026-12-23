// Regras da batalha: rodadas, XP, turnos e ataques
// Pontos de Reação que o personagem ganha nesta rodada
function ganhoDe(p) {
    const inimigos = frente(false), nivel = fichaDe(p).nivel;
    if (!inimigos.length) return 0;
    const media = Math.ceil(inimigos.reduce((t, x) => t + x.cd, 0) / inimigos.length);
    return media + (nivel <= 4 ? 0 : nivel <= 10 ? 1 : nivel <= 16 ? 2 : 3);
}

function novaRodada() {
    luta.rodada++; luta.vez = 0;
    for (const jog of [true, false]) {
        for (const p of frente(jog)) if (hp(p) <= 0) p.frente = false;
        for (const p of lado(jog)) if (!p.frente && hp(p) > 0 && frente(jog).length < 3) { p.frente = true; registrar(`${p.nome} entrou na frente`); }
    }
    const inimigos = frente(false);
    if (!inimigos.length || !frente(true).length) return;
    for (const p of frente(true)) {
        const f = fichaDe(p);
        p.ganho = ganhoDe(p);
        f.reacao = Math.min(100, Number(f.reacao || 0) + p.ganho);
        p.usadas = 0;
        contarRodada(p);
    }
    luta.ordem = [...frente(true), ...inimigos].sort((a, b) => b.ini - a.ini).map((p) => p.id);
}

// XP = rodadas em que participou × CD médio (metade para quem fugiu)
const cdMedio = () => Math.ceil(lado(false).reduce((t, p) => t + p.cd, 0) / lado(false).length);
const contarRodada = (p) => { if (p.contada !== luta.rodada) { p.contada = luta.rodada; p.rodadas = (p.rodadas || 0) + 1; } };
const xpDe = (rodadas, fugiu) => { const total = Math.max(0, Math.trunc(Number(rodadas)) || 0) * cdMedio(); return fugiu ? Math.floor(total / 2) : total; };

function passar() {
    do luta.vez++; while (luta.vez < luta.ordem.length && hp(luta.todos[luta.ordem[luta.vez]]) <= 0);
    if (luta.vez >= luta.ordem.length) novaRodada();
}

const ataquesDe = (p) => (p.ataques?.length ? p.ataques : [{ nome: 'Ataque', chance: 100, dano: p.dano || '1d4', efeito: '' }]);

// Faz um ataque de personagem. "manual" traz o dano rolado na mesa
function golpear(p, alvo, g, mira, manual, rotulo = '') {
    const f = fichaDe(p), marca = rotulo ? `, ${rotulo}` : '';
    if (!alvo) return alert('Escolha o alvo.');
    let critico, final, res, nome = g?.nome || 'golpe';
    if (manual) {
        if (manual.dano === '') return alert('Digite o dano rolado (0 se errou).');
        const n = Math.max(0, Number(manual.dano));
        final = mira === 'Membros' ? Math.floor(n / 2) : n;
        critico = n > 0 && (mira === 'Cabeça' || manual.nat20);
        res = n ? `${critico ? 'CRÍTICO, ' : ''}${final} de dano` : 'errou';
    } else {
        if (!g || rolarDano(g.dano, false) === null) return alert('Escolha um golpe com dado de dano (ex.: 1d8) na ficha.');
        const c = calcular(f), bonus = (g.atributo ? c.attr[g.atributo].mod : 0) + c.prof;
        const d = [dado(20), dado(20)];
        rolagens = (mira === 'Tronco' ? d.slice(0, 1) : d).map((v) => [20, v]);
        const d20 = mira === 'Membros' ? Math.max(...d) : mira === 'Cabeça' ? Math.min(...d) : d[0];
        const natural = d20 === 20 || (d20 === 19 && f.vertente === 'Campeão');
        const acertou = natural || (d20 > 1 && d20 + bonus >= alvo.ca);
        res = `d20 ${mira === 'Tronco' ? d20 : `${d.join('/')} → ${d20}`} ${sinal(bonus)} = ${d20 + bonus} contra CA ${alvo.ca}: `;
        critico = acertou && (natural || mira === 'Cabeça');
        if (acertou) {
            const dano = rolarDano(g.dano, critico);
            final = mira === 'Membros' ? Math.floor(dano.total / 2) : dano.total;
            rolagens.push(...dano.dados);
            res += `${critico ? 'CRÍTICO' : 'acertou'}, ${dano.texto} = ${final} de dano`;
        } else res += 'errou';
    }
    if (final) mudarHp(alvo, -final);
    if (critico) luta.gatilho = { id: p.id, tipo: 'critico', texto: `${p.nome} acertou um crítico!` };
    registrar(`${p.nome} → ${alvo.nome} (${nome}, ${mira}${marca}): ${res}`);
    return true;
}
