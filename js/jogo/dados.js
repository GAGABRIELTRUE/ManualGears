// Regras de Etern Gears. Quando o RPG mudar, edite aqui.
const DADOS = {
    "racas": {
        "Anão": {
            "bonus": {
                "constituicao": 2,
                "sabedoria": 1
            },
            "tracos": [
                "Deslocamento 9 m. Sua velocidade não é reduzida pelo uso de armadura pesada.",
                "Visão no Escuro: vê na penumbra a até 18 m como se fosse luz plena, e na escuridão como se fosse penumbra.",
                "Resiliência Anã: Vantagem em Testes de Resistência contra veneno e resistência a dano de veneno.",
                "Ferramentas de Clã: proficiência com um conjunto de ferramentas de artesão à escolha (Ferreiro, Cervejeiro ou Pedreiro)."
            ],
            "idiomas": "Comum e Anão"
        },
        "Descendente Celestial (Anjo)": {
            "bonus": {
                "carisma": 2,
                "constituicao": 1
            },
            "tracos": [
                "Deslocamento 9 m.",
                "Alma Curadora: como Ação Bônus, toque uma criatura e cure um número de pontos de vida igual ao seu nível. Recarrega com um Descanso Longo.",
                "Resistência Celestial: resistência a dano necrótico e radiante.",
                "Voo Angelical: como Ação Bônus, manifesta asas de luz espectral. Por 1 minuto, deslocamento de voo de 9 m. Recarrega com um Descanso Longo."
            ],
            "idiomas": "Comum e Celestial"
        },
        "Nascido do Inferno (Demônio)": {
            "bonus": {
                "carisma": 2,
                "inteligencia": 1
            },
            "tracos": [
                "Deslocamento 9 m.",
                "Visão no Escuro: 18 m (penumbra como luz plena, escuridão como penumbra).",
                "Resistência Infernal: resistência a dano de fogo.",
                "Legado Infernal: conhece o truque Taumaturgia. No 3º nível, pode conjurar Repreensão Infernal uma vez. No 5º nível, também pode conjurar Escuridão uma vez. Recupera os usos com um Descanso Longo. Carisma é o atributo de conjuração."
            ],
            "idiomas": "Comum e Infernal"
        },
        "Elfo": {
            "bonus": {
                "destreza": 2,
                "sabedoria": 1
            },
            "tracos": [
                "Deslocamento 9 m.",
                "Visão no Escuro: 18 m (penumbra como luz plena, escuridão como penumbra).",
                "Ancestral Feérico: Vantagem em Testes de Resistência para não ser enfeitiçado, e a magia não pode colocá-lo para dormir.",
                "Sentidos Aguçados: proficiência na perícia Percepção."
            ],
            "idiomas": "Comum e Élfico"
        },
        "Humano": {
            "bonus": {
                "forca": 1,
                "destreza": 1,
                "constituicao": 1,
                "inteligencia": 1,
                "sabedoria": 1,
                "carisma": 1
            },
            "tracos": [
                "Deslocamento 9 m.",
                "Versatilidade Humana (opcional, no lugar do +1 em tudo): uma proficiência em perícia à escolha e um Talento (Feat) à escolha no 1º nível. Converse com o Mestre sobre usar esta opção."
            ],
            "idiomas": "Comum e um idioma adicional à escolha"
        },
        "Meio-Orc": {
            "bonus": {
                "forca": 2,
                "constituicao": 1
            },
            "tracos": [
                "Deslocamento 9 m.",
                "Visão no Escuro: 18 m (penumbra como luz plena, escuridão como penumbra).",
                "Ameaçador: proficiência na perícia Intimidação.",
                "Resistência Implacável: ao ser reduzido a 0 PV sem morrer instantaneamente, cai para 1 PV. Recarrega com um Descanso Longo.",
                "Ataques Selvagens: em um acerto crítico com arma corpo a corpo, role um dos dados de dano da arma mais uma vez e some ao dano extra do crítico."
            ],
            "idiomas": "Comum e Órquico"
        },
        "Construto (Robô)": {
            "bonus": {
                "constituicao": 2,
                "inteligencia": 1
            },
            "tracos": [
                "Deslocamento 9 m.",
                "Resiliência do Construto: Vantagem em TR contra veneno, resistência a dano de veneno, imune a doenças. Não precisa comer, beber, respirar ou dormir, e a magia não pode colocá-lo para dormir.",
                "Vigilância Integrada: precisa de 4 horas de inatividade para os benefícios de um Descanso Longo, permanecendo consciente.",
                "Proteção Integrada: CA base 13 + modificador de Destreza. Pode usar escudo e ainda receber este benefício."
            ],
            "idiomas": "Comum e um idioma à escolha"
        },
        "Reerguido (Zumbi / Esqueleto)": {
            "bonus": {
                "constituicao": 2,
                "forca": 1
            },
            "tracos": [
                "Deslocamento 9 m.",
                "Visão no Escuro: 18 m (penumbra como luz plena, escuridão como penumbra).",
                "Natureza Morto-Viva: resistência a dano de veneno e imune à condição Envenenado. Não precisa comer, beber ou respirar.",
                "Determinação Implacável: ao sofrer dano, use sua Reação para rolar um d12, some seu mod. de Constituição e reduza o dano sofrido por esse total. Recarrega com um Descanso Curto ou Longo."
            ],
            "idiomas": "Comum e um idioma que conhecia em vida"
        },
        "Espectro (Fantasma)": {
            "bonus": {
                "destreza": 2,
                "sabedoria": 1
            },
            "tracos": [
                "Deslocamento 9 m.",
                "Visão no Escuro: 18 m (penumbra como luz plena, escuridão como penumbra).",
                "Resistência Espectral: resistência a dano necrótico.",
                "Travessia Espectral: como Ação Bônus, torna-se incorpóreo até o fim do turno. O movimento não provoca ataques de oportunidade e atravessa criaturas e objetos como terreno difícil. Se terminar o turno dentro de um objeto, sofre 1d10 de dano de força e é ejetado para o espaço livre mais próximo. Recarrega com um Descanso Curto ou Longo.",
                "Sussurros dos Inquietos: conhece o truque Ilusão Menor."
            ],
            "idiomas": "Comum e um idioma à escolha"
        }
    },
    "classes": {
        "Atirador": {
            "dv": 8,
            "tr": [
                "destreza",
                "inteligencia"
            ],
            "prof": "Armaduras Leves, Armas Simples, Armas de Fogo, Bestas, Ferramentas de Ferreiro ou de Cartógrafo.",
            "conj": "—",
            "vertentes": {
                "Franco-Atirador": "Tiro Fatal\nAo atacar à distância um alvo que não notou você, o ataque tem Vantagem e causa +1 dado da arma de dano. Usos: Prof por descanso longo.",
                "Pistoleiro Arcano": "Bala Encantada\nInfunde magenation numa bala: o ataque causa +1 dado da arma de dano de fogo, gelo ou raio (à escolha) e empurra o alvo 3m. Usos: Prof por descanso longo."
            }
        },
        "Bárbaro": {
            "dv": 12,
            "tr": [
                "forca",
                "constituicao"
            ],
            "prof": "Armaduras Leves e Médias, Escudos, Armas Simples e Marciais.",
            "conj": "—",
            "vertentes": {
                "Caminho do Colosso": "Pele de Colosso\nAção Bônus, por 1 minuto: +2 de CA, metade do dano físico recebido e Vantagem em testes de Força. Usos: Prof por descanso longo.",
                "Caminho do Caos Primevo": "Surto Primevo\nAção Bônus, por 1 minuto. No início de cada turno, role 1d4: 1 = +1 dado da arma de dano; 2 = +2 de CA; 3 = +3m de deslocamento; 4 = Vantagem em Testes de Resistência. Usos: Prof por descanso longo."
            }
        },
        "Bardo": {
            "dv": 8,
            "tr": [
                "destreza",
                "carisma"
            ],
            "prof": "Armaduras Leves, Espadas Curtas, Espadas Longas, Bestas de Mão e 3 Instrumentos Musicais à escolha.",
            "conj": "Carisma",
            "vertentes": {
                "Colégio do Caos (O Comediante)": "Gargalhada Caótica\nAção: criaturas em 9m fazem TR de Sabedoria (CD de efeitos) ou ficam Confusas por 1 turno. Usos: Prof por descanso longo.",
                "Colégio das Memórias": "Memória Compartilhada\nReação: um aliado em 18m refaz um ataque ou TR e fica com o melhor resultado. Usos: Prof por descanso longo."
            }
        },
        "Bruxo": {
            "dv": 8,
            "tr": [
                "sabedoria",
                "carisma"
            ],
            "prof": "Armaduras Leves, Armas Simples.",
            "conj": "Carisma (Magia de Pacto)",
            "vertentes": {
                "Patrono do Mal (Entidade Maligna)": "Bênção Sombria\nAo reduzir um inimigo a 0 HP, você recebe HP temporário igual ao nível + mod. de Carisma. Usos: 1 vez por turno.",
                "Patrono do Bem (Entidade Benigna)": "Escudo do Patrono\nReação: um aliado em 9m recebe +2 de CA contra um ataque, ou resistência ao dano de um golpe. Usos: Prof por descanso longo.",
                "Patrono Estilhaçado (Entidade Personalizada)": "Fragmento Personalizado\nVocê e o Mestre criam a entidade e escolhem 1 efeito como Marca: resistência a um tipo de dano, +1 truque de qualquer lista ou +1 espaço de habilidade. Sem limite de usos."
            }
        },
        "Clérigo": {
            "dv": 8,
            "tr": [
                "sabedoria",
                "carisma"
            ],
            "prof": "Armaduras Leves, Médias e Pesadas, Escudos, Armas Simples.",
            "conj": "Sabedoria",
            "vertentes": {
                "Vertente de Vitas (Vida)": "Chama da Vida\nAção: toque que cura 2d4 + mod. de Sabedoria (como uma Poção de Cura de nível 1). Usos: Prof por descanso longo.",
                "Vertente de Pyroth (Fogo)": "Chama de Pyroth\nUm ataque ou magia causa +1 dado da arma de dano de fogo e inflama o alvo (•1d2 de fogo por turno). Usos: Prof por descanso longo.",
                "Vertente de Cronos (Tempo)": "Dobra Temporal\nReação: desfaz o dano que um aliado em 9m sofreu neste turno, curando até 2d4. Usos: Prof por descanso longo.",
                "Vertente de Tempestus (Clima)": "Tempestade Contida\nAção: raio em linha de 9m. 2d4 de dano elétrico (TR de Destreza reduz à metade). Usos: Prof por descanso longo.",
                "Vertente de Nix (Escuridão)": "Véu de Escuridão\nAção Bônus: escuridão de 3m por 1 minuto. Aliados dentro têm +2 de CA e Vantagem em Furtividade; inimigos têm desvantagem em ataques à distância. Usos: Prof por descanso longo."
            }
        },
        "Druida": {
            "dv": 8,
            "tr": [
                "inteligencia",
                "sabedoria"
            ],
            "prof": "Armaduras Leves e Médias (não metálicas), Escudos (não metálicos), Clavas, Adagas, Lanças, Maças, Cajados.",
            "conj": "Sabedoria",
            "vertentes": {
                "Círculo da Lua": "Forma Selvagem\nAção Bônus: assume a forma de um animal da região (CD máximo igual a metade do seu nível, arredondado para cima) por 1 hora, usando o HP e os ataques dele. Usos: Prof por descanso longo.",
                "Círculo do Esporo": "Halo de Esporos\nAura de 3m por 1 minuto: criaturas hostis que terminarem o turno nela sofrem 1d4 de dano de veneno. Usos: Prof por descanso longo."
            }
        },
        "Feiticeiro": {
            "dv": 6,
            "tr": [
                "constituicao",
                "carisma"
            ],
            "prof": "Adagas, Dardos, Fundas, Cajados.",
            "conj": "Carisma",
            "vertentes": {
                "Linhagem Dracônica": "Escamas Dracônicas\nSem armadura, CA = 12 + mod. de Destreza. Escolha um elemento: resistência a esse dano e +1 dado nos truques desse elemento. Sem limite de usos.",
                "Magia Selvagem": "Surto Caótico\nAo conjurar, você pode rolar na Tabela de Surtos Caóticos (ver Regras de Magia) para ganhar um efeito extra. Usos: Prof por descanso longo."
            }
        },
        "Guerreiro": {
            "dv": 10,
            "tr": [
                "forca",
                "constituicao"
            ],
            "prof": "Todas as Armaduras, Escudos, Armas Simples e Marciais.",
            "conj": "—",
            "vertentes": {
                "Mestre de Batalha": "Manobra\nAo acertar um ataque, soma +1 dado da arma de dano e derruba, desarma ou empurra o alvo 3m. Usos: Prof por descanso curto.",
                "Campeão": "Golpe Decisivo\nSeus ataques são críticos com 19 ou 20 naturais. Sem limite de usos."
            }
        },
        "Inventor": {
            "dv": 8,
            "tr": [
                "constituicao",
                "inteligencia"
            ],
            "prof": "Armaduras Leves e Médias, Armas Simples, Armas de Fogo, Ferramentas de Ladrão, de Ferreiro e de Funileiro.",
            "conj": "Inteligência (meio-conjurador)",
            "vertentes": {
                "Artífice de Batalha": "Canhão de Vapor\nConstrói por 1 hora um canhão pequeno que dispara 1 vez por turno (Ação Bônus) um dado da arma de dano de fogo, em 18m. Usos: Prof por descanso longo.",
                "Alquimista": "Elixir Experimental\nApós um descanso longo, cria elixires em número igual a Prof. Cada um dá o efeito de um Buff aleatório (role na tabela de Buffs). Usos: Prof por descanso longo."
            }
        },
        "Ladino": {
            "dv": 8,
            "tr": [
                "destreza",
                "inteligencia"
            ],
            "prof": "Armaduras Leves, Armas Simples, Espadas Curtas, Espadas Longas, Rapieiras, Bestas de Mão, Ferramentas de Ladrão.",
            "conj": "—",
            "vertentes": {
                "Lâmina Súbita": "Golpe Súbito\nUma vez por turno, ao acertar um alvo distraído (com um aliado a 1,5m ou que ainda não agiu), soma +1 dado da arma de dano. Usos: 1 vez por turno.",
                "Assassino": "Golpe Mortal\nAcertos em criaturas que ainda não agiram no combate são críticos. Usos: Prof por descanso longo."
            }
        },
        "Mago": {
            "dv": 6,
            "tr": [
                "inteligencia",
                "sabedoria"
            ],
            "prof": "Adagas, Dardos, Fundas, Cajados.",
            "conj": "Inteligência",
            "vertentes": {
                "Escola da Evocação": "Moldar Magias\nSuas magias de área poupam aliados à sua escolha (até 1 + mod. de Inteligência). Sem limite de usos.",
                "Escola da Abjuração": "Proteção Arcana\nAo conjurar uma magia de abjuração, cria uma barreira com HP temporário igual ao nível + mod. de Inteligência. Usos: recarrega no descanso longo."
            }
        },
        "Monge": {
            "dv": 8,
            "tr": [
                "forca",
                "destreza"
            ],
            "prof": "Armas Simples, Espadas Curtas, um tipo de ferramenta de artesão ou instrumento musical.",
            "conj": "—",
            "vertentes": {
                "Caminho da Mão Aberta": "Palma Estilhaçada\nAo acertar um ataque desarmado, empurra o alvo 3m, derruba-o ou impede suas reações até o fim do próximo turno dele. Usos: Prof por descanso longo.",
                "Caminho da Sombra": "Passo na Sombra\nAção Bônus: teletransporta-se até 9m entre duas áreas escuras ou de penumbra. Usos: Prof por descanso longo."
            }
        },
        "Paladino": {
            "dv": 10,
            "tr": [
                "sabedoria",
                "carisma"
            ],
            "prof": "Todas as Armaduras, Escudos, Armas Simples e Marciais.",
            "conj": "Carisma (meio-conjurador)",
            "vertentes": {
                "Juramento da Vingança": "Voto de Inimizade\nAção Bônus: Vantagem nos ataques contra uma criatura por 1 minuto. Usos: Prof por descanso longo.",
                "Juramento da Devoção": "Aura da Devoção\nVocê e os aliados a 3m somam o mod. de Carisma (mínimo +1) nos Testes de Resistência. Sem limite de usos."
            }
        }
    },
    "talentos": {
        "Alerta": "talento 🎖️ ALERTA\n\n📌 Pré-requisito: Nenhum\n\n✨ Benefício\n+5 de bônus na Iniciativa. Você não pode ser surpreendido enquanto estiver consciente, e criaturas escondidas não ganham Vantagem contra você por estarem ocultas.",
        "Durão": "talento 🎖️ DURÃO\n\n📌 Pré-requisito: Nenhum\n\n✨ Benefício\nSeus pontos de vida máximos aumentam em 2 por nível (retroativo e a cada nível seguinte).",
        "Resistente": "talento 🎖️ RESISTENTE\n\n📌 Pré-requisito: Nenhum\n\n✨ Benefício\nEscolha um atributo: ele aumenta em 1 (máximo 20) e você ganha proficiência em Testes de Resistência desse atributo.",
        "Sortudo": "talento 🎖️ SORTUDO\n\n📌 Pré-requisito: Nenhum\n\n✨ Benefício\nDuas vezes por Descanso Longo, você pode rolar de novo um d20 de um ataque, teste ou Teste de Resistência seu, ou de um ataque contra você, e usar o novo resultado.",
        "Sentinela": "talento 🎖️ SENTINELA\n\n📌 Pré-requisito: Nenhum\n\n✨ Benefício\nSeu Ataque de Oportunidade custa 2 pontos de Reação em vez de 5. Uma criatura atingida por ele fica com deslocamento 0 até o fim do turno dela. Criaturas provocam o ataque mesmo se usarem Desengajar.",
        "Mestre da Mira": "talento 🎖️ MESTRE DA MIRA\n\n📌 Pré-requisito: Destreza 13\n\n✨ Benefício\nSeus ataques à distância e com armas de fogo ignoram cobertura parcial. Uma vez por Descanso Curto, um ataque à Cabeça seu não sofre a Desvantagem.",
        "Golpe Devastador": "talento 🎖️ GOLPE DEVASTADOR\n\n📌 Pré-requisito: Força 13\n\n✨ Benefício\nQuando você causa um acerto crítico ou reduz uma criatura a 0 PV com uma arma corpo a corpo, pode fazer um ataque corpo a corpo adicional como Ação Bônus.",
        "Mobilidade": "talento 🎖️ MOBILIDADE\n\n📌 Pré-requisito: Nenhum\n\n✨ Benefício\nSeu deslocamento aumenta em 3 metros. A ação Disparar ignora terreno difícil. Criaturas que você atacou corpo a corpo neste turno não podem fazer Ataque de Oportunidade contra você.",
        "Mestre do Escudo": "talento 🎖️ MESTRE DO ESCUDO\n\n📌 Pré-requisito: Proficiência com escudos\n\n✨ Benefício\nComo Ação Bônus, você empurra uma criatura a 1,5 m com o escudo (Teste de Resistência de Força do alvo; se falhar, é empurrada 1,5 m ou cai). Você soma o bônus de CA do escudo aos Testes de Resistência de Destreza contra efeitos que só afetem você.",
        "Duelista Defensivo": "talento 🎖️ DUELISTA DEFENSIVO\n\n📌 Pré-requisito: Destreza 13\n\n✨ Benefício\nComo Reação, gastando 10 pontos de Reação, você soma seu Bônus de Proficiência à CA contra um ataque corpo a corpo que o atingiria, empunhando uma arma.",
        "Conjurador de Guerra": "talento 🎖️ CONJURADOR DE GUERRA\n\n📌 Pré-requisito: Conseguir conjurar ao menos uma magia\n\n✨ Benefício\nVocê tem Vantagem em Testes de Resistência de Constituição para manter Concentração. Pode conjurar magias com componente somático com as mãos ocupadas. Quando provocar um Ataque de Oportunidade, pode gastar a Reação para lançar um truque em vez de atacar.",
        "Iniciado em Magia": "talento 🎖️ INICIADO EM MAGIA\n\n📌 Pré-requisito: Nenhum\n\n✨ Benefício\nEscolha uma classe conjuradora. Você aprende 2 truques e uma magia de 1º nível dessa lista, e conjura a magia de 1º nível uma vez por Descanso Longo, usando o atributo de conjuração dessa classe.",
        "Engenhoqueiro": "talento 🎖️ ENGENHOQUEIRO\n\n📌 Pré-requisito: Inteligência 13\n\n✨ Benefício\nVocê ganha proficiência com Ferramentas de Funileiro. Uma vez por Descanso Longo, monta em 1 hora uma engenhoca de sucata: uma luz (9 m, 8 horas), um alarme sonoro ou uma isca que atrai atenção por 1 hora.",
        "Mestre das Poções": "talento 🎖️ MESTRE DAS POÇÕES\n\n📌 Pré-requisito: Inteligência 13\n\n✨ Benefício\nPoções de cura que você aplica em outras criaturas curam mais pontos de vida iguais ao seu Bônus de Proficiência. Uma vez por Descanso Longo, você prepara uma Poção de Cura nível 1 com materiais comuns.",
        "Líder Inspirador": "talento 🎖️ LÍDER INSPIRADOR\n\n📌 Pré-requisito: Carisma 13\n\n✨ Benefício\nAo fim de um Descanso Curto, até 6 aliados que o ouviram por 10 minutos ganham Pontos de Vida Temporários iguais ao seu nível + mod. de Carisma.",
        "Observador": "talento 🎖️ OBSERVADOR\n\n📌 Pré-requisito: Nenhum\n\n✨ Benefício\nAumente Inteligência ou Sabedoria em 1 (máximo 20). Você tem +5 em Percepção e Investigação passivas e consegue ler lábios.",
        "Reflexos Afiados": "talento 🎖️ REFLEXOS AFIADOS\n\n📌 Pré-requisito: Nenhum\n\n✨ Benefício\nVocê ganha 2 pontos de Reação adicionais no início de cada rodada de combate.",
        "Repertório Ampliado": "talento 🎖️ REPERTÓRIO AMPLIADO\n\n📌 Pré-requisito: Nível 4\n\n✨ Benefício\nVocê ganha +1 Espaço de Ataque ou +1 Espaço de Habilidade, à sua escolha. Pode escolher este talento de novo a partir do nível 12.",
        "Alma Teimosa": "talento 🎖️ ALMA TEIMOSA\n\n📌 Pré-requisito: Não ter Resistência Implacável\n\n✨ Benefício\nUma vez por Descanso Longo, quando é reduzido a 0 PV sem morrer instantaneamente, você cai para 1 PV em vez disso."
    }
};
