// Só cálculos: recebe as escolhas e devolve os números
const ATRIBUTOS = { forca: 'Força', destreza: 'Destreza', constituicao: 'Constituição', inteligencia: 'Inteligência', sabedoria: 'Sabedoria', carisma: 'Carisma' };
const ALVOS = { ...ATRIBUTOS, ca: 'CA', hp: 'HP máximo', iniciativa: 'Iniciativa', deslocamento: 'Deslocamento' };
const NIVEIS_AUMENTO = [4, 8, 12, 16, 19, 22, 24];
const XP_TOTAL = [0,100,250,450,700,1000,1400,1900,2500,3200,4000,5000,6200,7600,9200,11000,13200,15800,18800,22200,26000,30600,36000,42200,49200];
const mod = (v) => Math.floor((v - 10) / 2);
const sinal = (v) => (v >= 0 ? '+' : '') + v;

function calcular(f) {
    const raca = DADOS.racas[f.raca], classe = DADOS.classes[f.classe], nivel = f.nivel;
    const efeitos = [...f.itens.filter((i) => i.equipado), ...f.habilidades.filter((h) => h.equipado)]
        .flatMap((x) => x.efeitos.map((e) => ({ ...e, de: x.nome || 'sem nome' })));
    const soma = (alvo) => efeitos.filter((e) => e.alvo === alvo).reduce((t, e) => t + Number(e.valor || 0), 0);
    const origem = (alvo) => efeitos.filter((e) => e.alvo === alvo).map((e) => `${sinal(Number(e.valor))} (${e.de})`).join(' ');

    // Humano mantém o bônus em tudo; as outras raças escolhem UM dos bônus
    let bonus = {};
    if (f.raca === 'Humano') bonus = f.versatil ? {} : raca.bonus;
    else if (raca && f.bonusRacial in raca.bonus) bonus = { [f.bonusRacial]: raca.bonus[f.bonusRacial] };

    const attr = {};
    for (const k in ATRIBUTOS) {
        let v = Number(f.base[k]) + (bonus[k] || 0);
        for (const n of NIVEIS_AUMENTO.filter((n) => n <= nivel)) {
            const a = f.aumentos[n];
            if (a && a.tipo !== 'talento') for (const escolha of [a.a, a.b]) if (escolha === k && v < 20) v++;
        }
        v += soma(k);
        attr[k] = { valor: v, mod: mod(v) };
    }

    const prof = Math.floor((nivel - 1) / 4) + 2;
    let hp = null;
    if (classe) {
        const con = attr.constituicao.mod;
        hp = Math.max(1, classe.dv + con);
        for (let n = 2; n <= nivel; n++) if (f.hpRolado[n]) hp += Math.max(1, Number(f.hpRolado[n]) + con);
        hp += soma('hp');
    }
    const reacao = nivel <= 4 ? ['Instintiva (1-4)', 10, 25, 50, 100] : nivel <= 10 ? ['Tática (5-10)', 8, 20, 40, 90]
        : nivel <= 16 ? ['Preditiva (11-16)', 6, 15, 30, 80] : ['Sobrenatural (17-25)', 4, 10, 20, 60];
    const caBase = f.raca === 'Construto (Robô)' ? 13 : 10;

    return {
        raca, classe, attr, prof, hp, reacao,
        ca: caBase + attr.destreza.mod + soma('ca'),
        caOrigem: `${caBase} ${sinal(attr.destreza.mod)} (Destreza) ${origem('ca')}`,
        iniciativa: attr.destreza.mod + soma('iniciativa'),
        deslocamento: 9 + soma('deslocamento'),
        espacosAtaque: prof + 1, espacosHabilidade: prof - 1,
    };
}

// Mantém os valores digitados dentro dos limites (campo vazio continua vazio)
function limitar(f) {
    const entre = (v, min, max) => (v === '' || v === undefined ? v : Math.min(max, Math.max(min, Math.trunc(Number(v)) || 0)));
    const dv = DADOS.classes[f.classe]?.dv;
    if (dv) for (const n in f.hpRolado) f.hpRolado[n] = entre(f.hpRolado[n], 1, dv);
    f.reacao = entre(f.reacao, 0, 100);
    f.dvAtual = entre(f.dvAtual, 0, f.nivel);
    f.xp = entre(f.xp, 0, Infinity);
    f.dinheiro = entre(f.dinheiro, 0, Infinity);
    for (const k in f.base) f.base[k] = entre(f.base[k], 1, 20);
    const { hp } = calcular(f);
    if (hp !== null) f.hpAtual = entre(f.hpAtual, 0, hp);
}
