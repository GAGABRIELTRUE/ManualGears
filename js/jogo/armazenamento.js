// Salvar no navegador, exportar e importar
const CHAVE = 'eterngears-fichas';

function novaFicha() {
    return { id: Date.now().toString(36), nome: '', jogador: '', raca: '', classe: '', vertente: '', nivel: 1, xp: 0, conceito: '',
        base: { forca: 10, destreza: 10, constituicao: 10, inteligencia: 10, sabedoria: 10, carisma: 10 },
        bonusRacial: '', versatil: false, talentoHumano: '', pericia: '', aumentos: {}, hpRolado: {}, hpAtual: '', dvAtual: '', reacao: 0,
        ataques: [], habilidades: [], itens: [], dinheiro: 0, recurso: '',
        personalidade: '', ideais: '', vinculos: '', defeitos: '', historia: '' };
}

function carregar() {
    try { return (JSON.parse(localStorage.getItem(CHAVE)) || []).map((f) => ({ ...novaFicha(), ...f })); }
    catch { return []; }
}

function salvar(fichas) {
    try { localStorage.setItem(CHAVE, JSON.stringify(fichas)); }
    catch { alert('Não consegui salvar. Exporte a ficha para não perder.'); }
}

const carregarMonstros = () => { try { return JSON.parse(localStorage.getItem('eterngears-monstros')) || []; } catch { return []; } };

function exportar(f) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(f, null, 2)], { type: 'application/json' }));
    link.download = `ficha-${f.nome || 'sem-nome'}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
}
