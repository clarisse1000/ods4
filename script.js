/* =========================================================
   ODS 4 - EDUCAÇÃO DE QUALIDADE
   script.js - toda a interatividade do site, em JavaScript puro.

   Blocos: utilidades, menu, acessibilidade, propostas, quiz,
   plano, mural e certificado. Cada bloco confere se o seu
   elemento existe na página antes de rodar: se uma parte falhar,
   as outras continuam funcionando.
   ========================================================= */
(function () {
    'use strict';

    /* =========================================================
       UTILIDADES
       Funções pequenas usadas por todos os blocos.
       ========================================================= */

    // Mensagem falada pelo leitor de tela (região aria-live).
    function anunciar(texto) {
        var avisos = document.getElementById('avisos');
        if (!avisos) return;
        avisos.textContent = texto;
    }

    // Tira espaços extras das pontas e de dentro do texto.
    function limparTexto(texto) {
        return String(texto || '').replace(/\s+/g, ' ').trim();
    }

    // O sistema do usuário pediu menos movimento? Então sem animações extras.
    function prefereMenosMovimento() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    /* ---------- Salvamento no navegador (localStorage) ----------
       Cada leitura e gravação fica protegida: se o navegador
       bloquear (modo privado, por exemplo) ou o dado estiver
       corrompido, o site continua funcionando, só não lembra. */
    var salvar = {
        ler: function (chave, padrao) {
            try {
                var bruto = window.localStorage.getItem(chave);
                if (bruto === null) return padrao;
                return JSON.parse(bruto);
            } catch (erro) {
                // Dado corrompido: descarta sem quebrar a página.
                return padrao;
            }
        },
        gravar: function (chave, valor) {
            try {
                window.localStorage.setItem(chave, JSON.stringify(valor));
            } catch (erro) {
                // Navegador bloqueou o salvamento: segue sem lembrar.
            }
        },
        apagar: function (chave) {
            try {
                window.localStorage.removeItem(chave);
            } catch (erro) { /* sem salvamento, nada a fazer */ }
        }
    };

    // Cria um elemento já com texto puro (nunca HTML vindo do usuário).
    function criarEl(tag, classe, texto) {
        var el = document.createElement(tag);
        if (classe) el.className = classe;
        if (texto !== undefined) el.textContent = texto;
        return el;
    }

    /* =========================================================
       MENU (botão ☰ do celular)
       Abre/fecha, avisa o leitor de tela, fecha com Esc e ao
       clicar num link.
       ========================================================= */
    (function menu() {
        var botao = document.getElementById('menuToggle');
        var menu = document.getElementById('menuPrincipal');
        if (!botao || !menu) return;

        function fechar() {
            menu.classList.remove('aberto');
            botao.setAttribute('aria-expanded', 'false');
            botao.querySelector('.sr-only').textContent = 'Abrir menu';
            anunciar('Menu fechado.');
        }

        function abrir() {
            menu.classList.add('aberto');
            botao.setAttribute('aria-expanded', 'true');
            botao.querySelector('.sr-only').textContent = 'Fechar menu';
            anunciar('Menu aberto.');
        }

        botao.addEventListener('click', function () {
            if (menu.classList.contains('aberto')) fechar(); else abrir();
        });

        // Fecha com Esc e devolve o foco ao botão.
        document.addEventListener('keydown', function (evento) {
            if (evento.key === 'Escape' && menu.classList.contains('aberto')) {
                fechar();
                botao.focus();
            }
        });

        // Fecha ao clicar num link do menu.
        menu.addEventListener('click', function (evento) {
            if (evento.target.closest('a')) fechar();
        });

        // Se a tela alargar (virou desktop), o menu aberto volta ao normal.
        window.addEventListener('resize', function () {
            if (window.innerWidth > 900) fechar();
        });
    })();

    /* =========================================================
       ACESSIBILIDADE (barra de ajustes rápidos)
       Tema escuro, alto contraste, A+ e A− (0,85x a 1,4x),
       fonte para dislexia, restaurar e ouvir a página.
       Alto contraste tem prioridade sobre o tema escuro.
       ========================================================= */
    (function acessibilidade() {
        var CHAVE = 'ods4-acessibilidade';
        var ESCALA_MIN = 0.85;
        var ESCALA_MAX = 1.4;
        var PASSO = 0.05;

        var padrao = { escala: 1, contraste: false, temaEscuro: false, dislexia: false };
        var salvo = salvar.ler(CHAVE, padrao);
        // Confere o formato do dado salvo; se estiver estranho, volta ao padrão.
        var estado = {
            escala: typeof salvo.escala === 'number' ? Math.min(Math.max(salvo.escala, ESCALA_MIN), ESCALA_MAX) : 1,
            contraste: salvo.contraste === true,
            temaEscuro: salvo.temaEscuro === true,
            dislexia: salvo.dislexia === true
        };

        var contrasteBtn = document.getElementById('contrasteButton');
        var temaBtn = document.getElementById('temaButton');
        var dislexiaBtn = document.getElementById('dislexiaButton');
        var fonteMais = document.getElementById('fonteMais');
        var fonteMenos = document.getElementById('fonteMenos');
        var fonteValor = document.getElementById('fonteValor');
        var restaurarBtn = document.getElementById('restaurarButton');

        function aplicar() {
            document.documentElement.style.setProperty('--escala', estado.escala);
            // Alto contraste tem prioridade: desliga o tema escuro visualmente.
            document.body.classList.toggle('alto-contraste', estado.contraste);
            document.body.classList.toggle('tema-escuro', estado.temaEscuro && !estado.contraste);
            document.body.classList.toggle('fonte-dislexia', estado.dislexia);

            if (contrasteBtn) contrasteBtn.setAttribute('aria-pressed', String(estado.contraste));
            if (temaBtn) temaBtn.setAttribute('aria-pressed', String(estado.temaEscuro && !estado.contraste));
            if (dislexiaBtn) dislexiaBtn.setAttribute('aria-pressed', String(estado.dislexia));
            if (fonteValor) fonteValor.textContent = Math.round(estado.escala * 100) + '%';

            salvar.gravar(CHAVE, estado);
        }

        if (contrasteBtn) {
            contrasteBtn.addEventListener('click', function () {
                estado.contraste = !estado.contraste;
                aplicar();
                anunciar(estado.contraste ? 'Alto contraste ligado.' : 'Alto contraste desligado.');
            });
        }
        if (temaBtn) {
            temaBtn.addEventListener('click', function () {
                estado.temaEscuro = !estado.temaEscuro;
                aplicar();
                anunciar(estado.temaEscuro && !estado.contraste ? 'Tema escuro ligado.' : 'Tema escuro desligado.');
            });
        }
        if (dislexiaBtn) {
            dislexiaBtn.addEventListener('click', function () {
                estado.dislexia = !estado.dislexia;
                aplicar();
                anunciar(estado.dislexia ? 'Fonte de leitura fácil ligada.' : 'Fonte de leitura fácil desligada.');
            });
        }
        if (fonteMais) {
            fonteMais.addEventListener('click', function () {
                if (estado.escala >= ESCALA_MAX) {
                    anunciar('Tamanho máximo da fonte: ' + Math.round(ESCALA_MAX * 100) + '%.');
                    return;
                }
                estado.escala = Math.min(ESCALA_MAX, estado.escala + PASSO);
                aplicar();
                anunciar('Fonte aumentada para ' + Math.round(estado.escala * 100) + '%.');
            });
        }
        if (fonteMenos) {
            fonteMenos.addEventListener('click', function () {
                if (estado.escala <= ESCALA_MIN) {
                    anunciar('Tamanho mínimo da fonte: ' + Math.round(ESCALA_MIN * 100) + '%.');
                    return;
                }
                estado.escala = Math.max(ESCALA_MIN, estado.escala - PASSO);
                aplicar();
                anunciar('Fonte reduzida para ' + Math.round(estado.escala * 100) + '%.');
            });
        }
        if (restaurarBtn) {
            restaurarBtn.addEventListener('click', function () {
                estado = { escala: 1, contraste: false, temaEscuro: false, dislexia: false };
                salvar.apagar(CHAVE);
                aplicar();
                anunciar('Ajustes de acessibilidade restaurados.');
            });
        }

        /* Ouvir a página: lê em voz alta os textos principais.
           Usa a voz do próprio navegador (speechSynthesis). */
        var ouvirBtn = document.getElementById('ouvirButton');
        var ouvirHero = document.getElementById('ouvirHero');
        var falando = false;

        function pararFala() {
            falando = false;
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
            if (ouvirBtn) ouvirBtn.setAttribute('aria-pressed', 'false');
            if (ouvirHero) ouvirHero.setAttribute('aria-pressed', 'false');
        }

        function ouvirPagina() {
            if (!('speechSynthesis' in window)) {
                anunciar('Seu navegador não tem leitura em voz alta.');
                return;
            }
            if (falando) {
                pararFala();
                anunciar('Leitura em voz alta interrompida.');
                return;
            }
            var partes = [];
            var titulo = document.getElementById('tituloPrincipal');
            var texto = document.querySelector('.hero-texto');
            var citacao = document.querySelector('.citacao p');
            if (titulo) partes.push(titulo.textContent);
            if (texto) partes.push(texto.textContent);
            if (citacao) partes.push(citacao.textContent);
            partes.push('Use o botão Tab para navegar pelo site. O quiz, o plano de ação e o mural estão logo abaixo.');

            var fala = new SpeechSynthesisUtterance(partes.join('. '));
            fala.lang = 'pt-BR';
            fala.rate = prefereMenosMovimento() ? 1.15 : 1;
            fala.onend = pararFala;
            fala.onerror = pararFala;
            falando = true;
            window.speechSynthesis.speak(fala);
            if (ouvirBtn) ouvirBtn.setAttribute('aria-pressed', 'true');
            if (ouvirHero) ouvirHero.setAttribute('aria-pressed', 'true');
            anunciar('Lendo a página em voz alta.');
        }

        if (ouvirBtn) ouvirBtn.addEventListener('click', ouvirPagina);
        if (ouvirHero) ouvirHero.addEventListener('click', ouvirPagina);

        aplicar();
    })();

    /* =========================================================
       PROPOSTAS (cards da seção 02)
       Os 4 cards são montados aqui e também viram as opções
       clicáveis do plano de ação (mesma fonte de dados).
       ========================================================= */
    var ACOES = [
        {
            id: 'rampas',
            icone: '♿',
            titulo: 'Acesso sem barreiras',
            texto: 'Rampas, sinalização e mobiliário ajustado para cada corpo chegar e permanecer.',
            passos: ['Mapear as barreiras físicas da escola', 'Priorizar o conserto da entrada principal', 'Revisar a sinalização em braile e alto contraste'],
            parceiros: 'direção, grêmio estudantil e famílias'
        },
        {
            id: 'materiais',
            icone: '📚',
            titulo: 'Materiais acessíveis',
            texto: 'Textos em fonte ampliada, audiolivros e legendas para todo conteúdo em vídeo.',
            passos: ['Listar os materiais usados este bimestre', 'Produzir versão em áudio do primeiro capítulo', 'Legendar o vídeo mais assistido da turma'],
            parceiros: 'professores, biblioteca e sala de recursos'
        },
        {
            id: 'escuta',
            icone: '🗣',
            titulo: 'Escuta ativa',
            texto: 'Rodas de conversa com estudantes e famílias para decidir as prioridades da escola.',
            passos: ['Convidar turmas diferentes para uma roda de conversa', 'Anotar as 3 barreiras mais citadas', 'Devolver à turma o que foi decidido'],
            parceiros: 'grêmio, coordenação pedagógica e famílias'
        },
        {
            id: 'formacao',
            icone: '🎓',
            titulo: 'Formação de educadores',
            texto: 'Encontros de estudo sobre inclusão, libras e tecnologias assistivas para a equipe.',
            passos: ['Levantar os temas que a equipe quer estudar', 'Marcar o primeiro encontro de formação', 'Compartilhar um resumo com toda a escola'],
            parceiros: 'direção, secretaria de educação e universidades'
        }
    ];

    (function propostas() {
        var grid = document.getElementById('propostasGrid');
        if (!grid) return;

        ACOES.forEach(function (acao) {
            var artigo = criarEl('article', 'proposta');
            var icone = criarEl('span', 'proposta-icone', acao.icone);
            icone.setAttribute('aria-hidden', 'true');
            artigo.appendChild(icone);
            artigo.appendChild(criarEl('h3', '', acao.titulo));
            var lista = criarEl('ul');
            acao.passos.forEach(function (passo) {
                var item = criarEl('li', '', passo);
                lista.appendChild(item);
            });
            artigo.appendChild(lista);
            grid.appendChild(artigo);
        });
    })();

    /* =========================================================
       QUIZ (seção 03)
       Uma pergunta por vez, barra de progresso, letras A/B/C,
       explicação falada pelo leitor de tela e 3 selos no final.
       Gabarito: Q1 B, Q2 C, Q3 B, Q4 A, Q5 A, Q6 B.
       ========================================================= */
    var QUIZ = [
        {
            tema: 'Inclusão',
            pergunta: 'O que a ODS 4 quer garantir até 2030?',
            opcoes: [
                'Escolas particulares para todos os bairros',
                'Ensino fundamental e médio completo, gratuito e de qualidade para todas as pessoas',
                'Computadores novos em todas as salas de aula'
            ],
            correta: 1, // B
            explicacao: 'A ODS 4 busca que meninas e meninos completem o ensino fundamental e médio, de forma equitativa, gratuita e de qualidade.'
        },
        {
            tema: 'Inclusão',
            pergunta: 'Incluir na escola significa…',
            opcoes: [
                'Separar as turmas por nível de aprendizado',
                'Deixar cada estudante resolver suas dificuldades sozinho',
                'Remover barreiras para que todas as pessoas participem e aprendam juntas'
            ],
            correta: 2, // C
            explicacao: 'Inclusão é remover barreiras físicas, de comunicação e de atitude para que ninguém fique de fora.'
        },
        {
            tema: 'Equidade',
            pergunta: 'Qual é a diferença entre igualdade e equidade?',
            opcoes: [
                'Igualdade é tratar todo mundo do mesmo jeito; equidade é dar a cada pessoa o apoio de que ela precisa',
                'Não existe diferença, são sinônimos',
                'Equidade é dar o mesmo material para todas as turmas'
            ],
            correta: 1, // B
            explicacao: 'Equidade significa apoios diferentes para necessidades diferentes, até que todas as pessoas cheguem ao mesmo lugar.'
        },
        {
            tema: 'Equidade',
            pergunta: 'Quais disparidades a ODS 4 quer eliminar na educação?',
            opcoes: [
                'De gênero, etnia e vulnerabilidade, incluindo povos indígenas e pessoas com deficiência',
                'Apenas as diferenças de notas entre as turmas',
                'Somente a falta de merenda escolar'
            ],
            correta: 0, // A
            explicacao: 'A meta é eliminar as disparidades de gênero, etnia e vulnerabilidade, garantindo acesso a quem mais enfrenta barreiras.'
        },
        {
            tema: 'Aprendizagem',
            pergunta: 'Além de construir escolas, do que a educação de qualidade depende?',
            opcoes: [
                'De professores qualificados, bolsas de estudo e cooperação entre os países',
                'Somente de prédios novos e modernos',
                'Apenas de provas mais difíceis'
            ],
            correta: 0, // A
            explicacao: 'Formação de educadores, bolsas de estudo e cooperação internacional são metas da própria ODS 4.'
        },
        {
            tema: 'Aprendizagem',
            pergunta: 'O que a educação de qualidade precisa ensinar para o futuro do planeta?',
            opcoes: [
                'Apenas conteúdos de exames e vestibulares',
                'Conhecimentos e habilidades para estilos de vida sustentáveis',
                'Somente matérias técnicas e profissionais'
            ],
            correta: 1, // B
            explicacao: 'Sem educação para a sustentabilidade, não estaremos preparados para atingir as metas da Agenda 2030.'
        }
    ];

    // Resultado do quiz fica salvo para o certificado (nome + nota).
    var CHAVE_QUIZ = 'ods4-quiz';

    (function quiz() {
        var container = document.getElementById('quizContainer');
        if (!container) return;

        var indice = 0;       // pergunta atual
        var acertos = 0;      // quantas acertou até agora
        var respondida = false; // trava o clique duplo na resposta

        function renderizarPergunta() {
            respondida = false;
            var item = QUIZ[indice];
            container.textContent = ''; // limpa a tela anterior

            // Topo: número da pergunta + barra de progresso.
            var topo = criarEl('div', 'quiz-topo');
            topo.appendChild(criarEl('span', '', 'Pergunta ' + (indice + 1) + ' de ' + QUIZ.length));
            var trilha = criarEl('div', 'progresso');
            trilha.setAttribute('role', 'progressbar');
            trilha.setAttribute('aria-valuemin', '0');
            trilha.setAttribute('aria-valuemax', String(QUIZ.length));
            trilha.setAttribute('aria-valuenow', String(indice));
            trilha.setAttribute('aria-label', 'Progresso do quiz');
            var preenchimento = document.createElement('span');
            preenchimento.style.width = (indice / QUIZ.length) * 100 + '%';
            trilha.appendChild(preenchimento);
            topo.appendChild(trilha);
            container.appendChild(topo);

            // Corpo: pergunta à esquerda, opções à direita.
            var corpo = criarEl('div', 'quiz-corpo');
            var blocoPergunta = criarEl('div', 'quiz-pergunta');
            blocoPergunta.appendChild(criarEl('span', 'tema-pergunta', item.tema));
            var titulo = criarEl('h3', '', item.pergunta);
            titulo.id = 'perguntaAtual';
            blocoPergunta.appendChild(titulo);
            corpo.appendChild(blocoPergunta);

            var opcoes = criarEl('div', 'opcoes');
            opcoes.setAttribute('role', 'group');
            opcoes.setAttribute('aria-labelledby', 'perguntaAtual');
            var letras = ['A', 'B', 'C'];
            item.opcoes.forEach(function (textoOpcao, posicao) {
                var botao = criarEl('button', 'opcao');
                botao.type = 'button';
                botao.appendChild(criarEl('span', 'letra-opcao', letras[posicao]));
                botao.appendChild(criarEl('span', '', textoOpcao));
                botao.addEventListener('click', function () {
                    responder(posicao);
                });
                opcoes.appendChild(botao);
            });
            corpo.appendChild(opcoes);
            container.appendChild(corpo);

            // Rodapé: explicação + botão Próxima (só ativa depois de responder).
            var rodape = criarEl('div', 'quiz-rodape');
            var feedback = criarEl('p', 'feedback');
            feedback.id = 'quizFeedback';
            rodape.appendChild(feedback);
            var proxima = criarEl('button', 'botao botao-vermelho', indice === QUIZ.length - 1 ? 'Ver resultado' : 'Próxima →');
            proxima.type = 'button';
            proxima.disabled = true;
            proxima.id = 'quizProxima';
            proxima.addEventListener('click', function () {
                indice++;
                if (indice < QUIZ.length) renderizarPergunta(); else renderizarResultado();
            });
            rodape.appendChild(proxima);
            container.appendChild(rodape);

            anunciar('Pergunta ' + (indice + 1) + ' de ' + QUIZ.length + '. Tema: ' + item.tema + '. ' + item.pergunta);
        }

        function responder(escolhida) {
            if (respondida) return; // clique duplo: registra só uma vez
            respondida = true;

            var item = QUIZ[indice];
            var botoes = container.querySelectorAll('.opcao');
            var acertou = escolhida === item.correta;
            if (acertou) acertos++;

            botoes.forEach(function (botao, posicao) {
                botao.disabled = true; // trava as opções
                if (posicao === item.correta) botao.classList.add('correta');
                else if (posicao === escolhida) botao.classList.add('errada');
            });

            var feedback = document.getElementById('quizFeedback');
            if (feedback) {
                feedback.textContent = '';
                feedback.appendChild(criarEl('strong', '', acertou ? 'Resposta certa!' : 'Resposta errada.'));
                feedback.appendChild(document.createTextNode(item.explicacao));
            }
            var proxima = document.getElementById('quizProxima');
            if (proxima) {
                proxima.disabled = false; // "Próxima" só ativa depois de responder
                proxima.focus();
            }

            anunciar((acertou ? 'Resposta certa. ' : 'Resposta errada. ') + item.explicacao);
        }

        function renderizarResultado() {
            container.textContent = '';

            var resultado = criarEl('div', 'resultado');
            resultado.appendChild(criarEl('span', 'tema-pergunta', 'Desafio concluído'));
            resultado.appendChild(criarEl('h3', '', 'Você terminou o quiz!'));

            var pontuacao = criarEl('p', 'pontuacao');
            var forte = criarEl('strong', '', acertos + '/' + QUIZ.length);
            pontuacao.appendChild(forte);
            pontuacao.appendChild(document.createTextNode(' acertos'));
            resultado.appendChild(pontuacao);

            var mensagem = acertos === QUIZ.length
                ? 'Incrível! Você gabaritou e conquistou os 3 selos.'
                : acertos >= 4
                    ? 'Muito bem! Você conquistou os selos Inclusão e Equidade.'
                    : 'Você participou e ganhou o selo Inclusão. Que tal refazer e buscar os outros selos?';
            resultado.appendChild(criarEl('p', '', mensagem));

            // Selos: participou, acertou 4+ e gabaritou.
            var selos = [
                { icone: '🤝', nome: 'Inclusão', condicao: true, detalhe: 'participou do quiz' },
                { icone: '⚖', nome: 'Equidade', condicao: acertos >= 4, detalhe: '4 ou mais acertos' },
                { icone: '🏅', nome: 'Aprendizagem', condicao: acertos === QUIZ.length, detalhe: '6 de 6 acertos' }
            ];
            var lista = criarEl('ul', 'selos');
            selos.forEach(function (selo) {
                var item = criarEl('li', 'selo' + (selo.condicao ? ' conquistado' : ''));
                var icone = criarEl('span', 'selo-icone');
                icone.setAttribute('aria-hidden', 'true');
                icone.style.fontSize = '3.8rem';
                icone.textContent = selo.icone;
                item.appendChild(icone);
                item.appendChild(criarEl('strong', '', selo.nome));
                item.appendChild(criarEl('span', '', selo.condicao ? 'conquistado · ' + selo.detalhe : 'não conquistado · ' + selo.detalhe));
                lista.appendChild(item);
            });
            resultado.appendChild(lista);

            var acoes = criarEl('div', 'resultado-acoes');
            var refazer = criarEl('button', 'botao botao-vermelho', '↺ Refazer o quiz');
            refazer.type = 'button';
            refazer.addEventListener('click', function () {
                indice = 0;
                acertos = 0;
                renderizarPergunta();
            });
            acoes.appendChild(refazer);
            var irPlano = criarEl('a', 'botao botao-amarelo', '✎ Criar meu plano');
            irPlano.href = '#plano';
            acoes.appendChild(irPlano);
            resultado.appendChild(acoes);

            container.appendChild(resultado);

            // Salva a nota para o certificado e atualiza o status do PDF.
            salvar.gravar(CHAVE_QUIZ, { acertos: acertos, total: QUIZ.length });
            atualizarStatusPdf();
            anunciar('Quiz concluído. Você acertou ' + acertos + ' de ' + QUIZ.length + ' perguntas. ' + mensagem);
            var refazerBtn = container.querySelector('button');
            if (refazerBtn) refazerBtn.focus();
        }

        renderizarPergunta();
    })();

    /* =========================================================
       PLANO DE AÇÃO (seção 04)
       Cards clicáveis (radio), validação com foco no campo que
       falta, resumo ao lado, botões Editar e Limpar, e plano
       salvo no navegador.
       ========================================================= */
    var CHAVE_PLANO = 'ods4-plano';

    // Atualiza a linha de status da seção PDF com quiz + plano.
    function atualizarStatusPdf() {
        var status = document.getElementById('statusPdf');
        if (!status) return;
        var resultado = salvar.ler(CHAVE_QUIZ, null);
        var plano = salvar.ler(CHAVE_PLANO, null);
        var partes = [];
        if (resultado && typeof resultado.acertos === 'number') {
            partes.push('Quiz respondido: ' + resultado.acertos + ' de 6 acertos');
        } else {
            partes.push('Quiz ainda não respondido');
        }
        var titulo = null;
        if (plano && typeof plano.acaoId === 'string') {
            for (var i = 0; i < ACOES.length; i++) {
                if (ACOES[i].id === plano.acaoId) { titulo = ACOES[i].titulo; break; }
            }
        }
        partes.push(titulo ? 'plano: ' + titulo : 'plano de ação ainda não criado');
        status.textContent = partes.join(' · ') + '.';
    }

    (function plano() {
        var form = document.getElementById('planoForm');
        var grid = document.getElementById('acoesGrid');
        var resumo = document.getElementById('planoResumo');
        var erro = document.getElementById('planoErro');
        if (!form || !grid || !resumo) return;

        // Monta os 4 cards clicáveis a partir das mesmas ações das propostas.
        ACOES.forEach(function (acao, posicao) {
            var caixa = criarEl('div', 'acao-opcao');
            var entrada = document.createElement('input');
            entrada.type = 'radio';
            entrada.name = 'acao';
            entrada.value = acao.id;
            entrada.id = 'acao-' + acao.id;
            if (posicao === 0) entrada.required = true;
            var rotulo = document.createElement('label');
            rotulo.htmlFor = entrada.id;
            var icone = criarEl('span', '', acao.icone);
            icone.setAttribute('aria-hidden', 'true');
            rotulo.appendChild(icone);
            rotulo.appendChild(criarEl('strong', '', acao.titulo));
            rotulo.appendChild(criarEl('span', '', acao.texto));
            caixa.appendChild(entrada);
            caixa.appendChild(rotulo);
            grid.appendChild(caixa);
        });

        function acaoEscolhida() {
            var marcado = form.querySelector('input[name="acao"]:checked');
            if (!marcado) return null;
            for (var i = 0; i < ACOES.length; i++) {
                if (ACOES[i].id === marcado.value) return ACOES[i];
            }
            return null;
        }

        function mostrarResumo(acao, escola, prazo, parceiros) {
            resumo.textContent = '';
            resumo.appendChild(criarEl('span', 'numero-secao', 'Seu plano de ação'));
            resumo.appendChild(criarEl('h3', '', acao.titulo));

            var lista = criarEl('dl');
            function item(rotulo, valor) {
                lista.appendChild(criarEl('dt', '', rotulo));
                lista.appendChild(criarEl('dd', '', valor));
            }
            item('Quem', escola || 'Sua escola ou comunidade');
            item('Prazo', prazo);
            item('Com quem fazer', parceiros || acao.parceiros);
            var passos = criarEl('dd');
            var ol = document.createElement('ol');
            ol.style.margin = '0';
            ol.style.paddingLeft = '1.2rem';
            acao.passos.forEach(function (passo) {
                ol.appendChild(criarEl('li', '', passo));
            });
            passos.appendChild(ol);
            lista.appendChild(criarEl('dt', '', 'Próximos passos'));
            lista.appendChild(passos);
            resumo.appendChild(lista);

            var acoes = criarEl('div', 'resultado-acoes');
            var editar = criarEl('button', 'botao botao-amarelo', '✎ Editar');
            editar.type = 'button';
            editar.addEventListener('click', function () {
                var primeiro = form.querySelector('input[name="acao"]:checked') || form.querySelector('input[name="acao"]');
                if (primeiro) primeiro.focus();
            });
            acoes.appendChild(editar);
            atualizarStatusPdf();
            var limpar = criarEl('button', 'botao-link', 'Limpar plano');
            limpar.type = 'button';
            limpar.addEventListener('click', function () {
                form.reset();
                salvar.apagar(CHAVE_PLANO);
                atualizarStatusPdf();
                resumo.textContent = '';
                resumo.appendChild(criarEl('p', 'plano-vazio', 'Seu resumo vai aparecer aqui depois que você escolher uma ação.'));
                anunciar('Plano apagado.');
            });
            acoes.appendChild(limpar);
            resumo.appendChild(acoes);
        }

        form.addEventListener('submit', function (evento) {
            evento.preventDefault();
            if (erro) erro.textContent = '';

            var acao = acaoEscolhida();
            if (!acao) {
                if (erro) erro.textContent = 'Escolha uma ação para começar o seu plano.';
                var primeiro = form.querySelector('input[name="acao"]');
                if (primeiro) primeiro.focus();
                anunciar('Escolha uma ação para começar o seu plano.');
                return;
            }

            var campoEscola = document.getElementById('escolaNome');
            var campoPrazo = document.getElementById('prazo');
            var campoParceiros = document.getElementById('parceiros');
            var escola = campoEscola ? limparTexto(campoEscola.value) : '';
            var prazo = campoPrazo ? campoPrazo.value : '';
            var parceiros = campoParceiros ? limparTexto(campoParceiros.value) : '';

            if (!prazo) {
                if (erro) erro.textContent = 'Escolha um prazo para o primeiro passo.';
                if (campoPrazo) campoPrazo.focus();
                return;
            }

            mostrarResumo(acao, escola, prazo, parceiros);
            salvar.gravar(CHAVE_PLANO, { acaoId: acao.id, escola: escola, prazo: prazo, parceiros: parceiros });
            atualizarStatusPdf();
            anunciar('Plano de ação criado: ' + acao.titulo + '.');
            resumo.focus();
        });

        // Restaura o plano salvo, se existir.
        var salvo = salvar.ler(CHAVE_PLANO, null);
        if (salvo && typeof salvo.acaoId === 'string') {
            var entrada = form.querySelector('input[name="acao"][value="' + salvo.acaoId + '"]');
            if (entrada) {
                entrada.checked = true;
                var campoEscola = document.getElementById('escolaNome');
                var campoPrazo = document.getElementById('prazo');
                var campoParceiros = document.getElementById('parceiros');
                if (campoEscola && typeof salvo.escola === 'string') campoEscola.value = salvo.escola;
                if (campoPrazo && typeof salvo.prazo === 'string') campoPrazo.value = salvo.prazo;
                if (campoParceiros && typeof salvo.parceiros === 'string') campoParceiros.value = salvo.parceiros;
                var acao = acaoEscolhida();
                if (acao && campoPrazo) {
                    mostrarResumo(acao, limparTexto(campoEscola ? campoEscola.value : ''), campoPrazo.value, limparTexto(campoParceiros ? campoParceiros.value : ''));
                }
            }
        }
    })();

    /* =========================================================
       MURAL (seção 05)
       Notas com cor por tema, salvas no navegador, com botão
       apagar. As 4 notas fixas continuam sempre no quadro.
       O texto do usuário entra sempre como texto puro.
       ========================================================= */
    var CHAVE_MURAL = 'ods4-mural';
    var TEMAS = {
        acesso: 'Acesso',
        equidade: 'Equidade',
        participacao: 'Participação',
        aprendizagem: 'Aprendizagem'
    };

    (function mural() {
        var form = document.getElementById('muralForm');
        var quadro = document.getElementById('muralQuadro');
        if (!form || !quadro) return;

        var campoNome = document.getElementById('muralNome');
        var campoTema = document.getElementById('muralTema');
        var campoMsg = document.getElementById('muralMsg');
        var contador = document.getElementById('muralContador');
        var erro = document.getElementById('muralErro');

        // Contador de caracteres da mensagem.
        if (campoMsg && contador) {
            campoMsg.addEventListener('input', function () {
                contador.textContent = campoMsg.value.length + ' de 140 caracteres';
            });
        }

        // Monta uma nota. O texto entra como texto puro, nunca HTML.
        function montarNota(nota, indice) {
            var artigo = criarEl('article', 'nota nota-' + nota.tema);
            artigo.appendChild(criarEl('strong', '', (nota.nome || 'Anônimo') + ' · ' + (TEMAS[nota.tema] || nota.tema)));
            artigo.appendChild(criarEl('p', '', nota.msg));
            var apagar = criarEl('button', 'nota-apagar', '✕ Apagar');
            apagar.type = 'button';
            apagar.setAttribute('aria-label', 'Apagar a nota de ' + (nota.nome || 'Anônimo'));
            apagar.addEventListener('click', function () {
                var notas = salvar.ler(CHAVE_MURAL, []);
                if (!Array.isArray(notas)) notas = [];
                notas.splice(indice, 1);
                salvar.gravar(CHAVE_MURAL, notas);
                artigo.remove();
                anunciar('Nota apagada do mural.');
            });
            artigo.appendChild(apagar);
            return artigo;
        }

        // Desenha as notas salvas depois das 4 fixas (que ficam no HTML).
        function renderizarNotas() {
            quadro.querySelectorAll('.nota:not([data-fixa])').forEach(function (nota) {
                nota.remove();
            });
            var notas = salvar.ler(CHAVE_MURAL, []);
            if (!Array.isArray(notas)) {
                // Dado salvo corrompido: descarta sem quebrar a página.
                salvar.apagar(CHAVE_MURAL);
                return;
            }
            notas.forEach(function (nota, indice) {
                if (nota && typeof nota.msg === 'string' && typeof nota.tema === 'string' && TEMAS[nota.tema]) {
                    quadro.appendChild(montarNota(nota, indice));
                }
            });
        }

        form.addEventListener('submit', function (evento) {
            evento.preventDefault();
            if (erro) erro.textContent = '';

            var nome = campoNome ? limparTexto(campoNome.value) : '';
            var tema = campoTema ? campoTema.value : 'acesso';
            var msg = campoMsg ? limparTexto(campoMsg.value) : '';

            // Mensagem vazia não entra no mural.
            if (!msg) {
                if (erro) erro.textContent = 'Escreva uma mensagem para colar no mural.';
                if (campoMsg) campoMsg.focus();
                anunciar('Escreva uma mensagem para colar no mural.');
                return;
            }
            if (!TEMAS[tema]) tema = 'acesso';

            var notas = salvar.ler(CHAVE_MURAL, []);
            if (!Array.isArray(notas)) notas = [];
            notas.push({ nome: nome, tema: tema, msg: msg.slice(0, 140) });
            salvar.gravar(CHAVE_MURAL, notas);

            renderizarNotas();
            form.reset();
            if (contador) contador.textContent = '0 de 140 caracteres';
            anunciar('Nota colada no mural.');
        });

        renderizarNotas();
    })();

    /* =========================================================
       CERTIFICADO / PDF (seção final)
       Monta o texto do certificado com nome, nota do quiz e
       ação do plano, e abre a janela de impressão.
       ========================================================= */
    (function certificado() {
        var botao = document.getElementById('pdfButton');
        var saida = document.getElementById('certificadoImpressao');
        var campoNome = document.getElementById('nomePessoa');
        if (!botao || !saida) return;

        function montarTexto() {
            var nome = campoNome ? limparTexto(campoNome.value) : '';
            var quiz = salvar.ler(CHAVE_QUIZ, null);
            var plano = salvar.ler(CHAVE_PLANO, null);

            var partes = ['Certificado · ' + (nome || 'Participante') + ' participou das atividades da ODS 4 - Educação de Qualidade'];
            if (quiz && typeof quiz.acertos === 'number') {
                partes.push('com ' + quiz.acertos + ' de 6 acertos no quiz');
            } else {
                partes.push('com quiz ainda não respondido');
            }
            var titulo = null;
            if (plano && typeof plano.acaoId === 'string') {
                for (var i = 0; i < ACOES.length; i++) {
                    if (ACOES[i].id === plano.acaoId) { titulo = ACOES[i].titulo; break; }
                }
            }
            partes.push(titulo ? 'e plano de ação: ' + titulo : 'e plano de ação ainda não criado');
            saida.textContent = partes.join(', ') + '.';
        }

        botao.addEventListener('click', function () {
            montarTexto();
            anunciar('Certificado pronto. Abrindo a janela de impressão.');
            window.print();
        });

        // Garante o texto do certificado também se a pessoa imprimir direto.
        window.addEventListener('beforeprint', function () {
            if (!saida.textContent) montarTexto();
        });
    })();
})();