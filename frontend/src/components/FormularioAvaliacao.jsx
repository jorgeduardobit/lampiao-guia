import { API_BASE_URL } from '../config/api';

import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import './FormularioAvaliacao.css';

const criterios = [
    {
        campo: 'notaIdentidadeGenero',
        nome: 'Respeito à identidade de gênero'
    },
    {
        campo: 'notaNaoDiscriminacao',
        nome: 'Ausência de discriminação'
    },
    {
        campo: 'notaInclusao',
        nome: 'Inclusão e diversidade'
    },
    {
        campo: 'notaAcolhimento',
        nome: 'Acolhimento'
    },
    {
        campo: 'notaAtencaoResolucao',
        nome: 'Atenção e resolução'
    }
];

const notasIniciais = {
    notaIdentidadeGenero: '',
    notaNaoDiscriminacao: '',
    notaInclusao: '',
    notaAcolhimento: '',
    notaAtencaoResolucao: ''
};

function FormularioAvaliacao({ servicoId, usuario, onPublicada }) {
    const [notas, setNotas] = useState(notasIniciais);
    const [comentario, setComentario] = useState('');
    const [anonima, setAnonima] = useState(true);

    const [verificando, setVerificando] = useState(true);
    const [jaAvaliou, setJaAvaliou] = useState(false);
    const [erroVerificacao, setErroVerificacao] = useState('');

    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState('');

    // Verifica se o usuário já avaliou este estabelecimento.
    useEffect(() => {
        if (!usuario?.token) {
            return;
        }

        const controller = new AbortController();

        fetch(
            `${API_BASE_URL}/servicos/${servicoId}/avaliacoes`,
            {
                signal: controller.signal,
                headers: {
                    Authorization: `Bearer ${usuario.token}`
                }
            }
        )
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error(
                        'Não foi possível consultar as avaliações.'
                    );
                }

                return resposta.json();
            })
            .then((avaliacoes) => {
                if (controller.signal.aborted) return;

                const minhaAvaliacao = avaliacoes.some(
                    (avaliacao) =>
                        avaliacao.minhaAvaliacao === true
                );

                setJaAvaliou(minhaAvaliacao);
                setErroVerificacao('');
            })
            .catch((falha) => {
                if (falha.name !== 'AbortError') {
                    setErroVerificacao(
                        'Não foi possível verificar suas avaliações. ' +
                        'Atualize a página ou entre novamente.'
                    );
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setVerificando(false);
                }
            });

        return () => controller.abort();
    }, [servicoId, usuario?.token]);

    function alterarNota(campo, valor) {
        setNotas((anteriores) => ({
            ...anteriores,
            [campo]: Number(valor)
        }));
    }

    async function publicar(evento) {
        evento.preventDefault();

        if (!usuario?.token || jaAvaliou || enviando) {
            return;
        }

        setErro('');
        setEnviando(true);

        try {
            const resposta = await fetch(
                `${API_BASE_URL}/servicos/${servicoId}/avaliacoes`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${usuario.token}`
                    },
                    body: JSON.stringify({
                        ...notas,
                        comentario: comentario.trim(),
                        anonima
                    })
                }
            );

            if (resposta.status === 401) {
                setErro(
                    'Sua sessão expirou. Entre novamente.'
                );
                return;
            }

            if (resposta.status === 409) {
                setJaAvaliou(true);
                return;
            }

            if (!resposta.ok) {
                throw new Error('Erro ao publicar avaliação.');
            }

            setJaAvaliou(true);
            setNotas(notasIniciais);
            setComentario('');
            setAnonima(true);

            onPublicada?.();

        } catch {
            setErro(
                'Não foi possível publicar sua avaliação.'
            );
        } finally {
            setEnviando(false);
        }
    }

    // Visitante sem login
    if (!usuario) {
        return (
            <section className="formulario-avaliacao formulario-avaliacao-convite">
                <span className="formulario-avaliacao-etiqueta">
                    SUA EXPERIÊNCIA IMPORTA
                </span>

                <h2>Compartilhe sua experiência</h2>

                <p>
                    Entre na sua conta para avaliar este
                    estabelecimento e compartilhar sua experiência.
                </p>

                <Link
                    to="/login"
                    className="formulario-avaliacao-entrar"
                >
                    Entrar para avaliar
                </Link>
            </section>
        );
    }

    // Aguarda a verificação de autoria.
    if (verificando) {
        return (
            <section className="formulario-avaliacao formulario-avaliacao-estado">
                <p role="status">
                    Verificando suas avaliações...
                </p>
            </section>
        );
    }

    // Evita mostrar o formulário quando não foi possível verificar.
    if (erroVerificacao) {
        return (
            <section className="formulario-avaliacao formulario-avaliacao-estado">
                <p role="alert">{erroVerificacao}</p>
            </section>
        );
    }

    // Quem já avaliou não precisa ver o formulário de novo.
    if (jaAvaliou) {
        return (
            <section className="formulario-avaliacao formulario-avaliacao-concluida">
                <div className="formulario-avaliacao-concluida-icone">
                    <span aria-hidden="true">✓</span>
                </div>

                <div>
                    <h2>Você já avaliou este lugar.</h2>

                    <p>
                        Sua experiência já está publicada.
                        Para atualizar suas notas, comentário
                        ou preferência de anonimato, utilize
                        a opção “Editar avaliação” no seu
                        relato acima.
                    </p>
                </div>
            </section>
        );
    }

    return (
        <section className="formulario-avaliacao">
            <div className="formulario-avaliacao-introducao">
                <span className="formulario-avaliacao-etiqueta">
                    COMPARTILHE SUA EXPERIÊNCIA
                </span>

                <h2>Deixe sua avaliação</h2>

                <p>
                    Como foi sua experiência com este
                    estabelecimento? Avalie os cinco critérios
                    e, se desejar, conte como foi sua visita.
                </p>
            </div>

            <form onSubmit={publicar}>

                <div className="formulario-avaliacao-criterios">
                    {criterios.map((criterio, indice) => (
                        <fieldset
                            className="formulario-avaliacao-campo formulario-avaliacao-criterio"
                            key={criterio.campo}
                        >
                            <legend>
                                <span className="formulario-avaliacao-numero">
                                    {String(indice + 1).padStart(2, '0')}
                                </span>

                                {criterio.nome}
                            </legend>

                            <div className="formulario-avaliacao-estrelas">
                                {[1, 2, 3, 4, 5].map((nota) => (
                                    <label
                                        key={nota}
                                        className={`avaliacao-estrela ${
                                            nota <= notas[criterio.campo]
                                                ? 'ativa'
                                                : ''
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name={criterio.campo}
                                            value={nota}
                                            checked={
                                                notas[criterio.campo] === nota
                                            }
                                            onChange={() =>
                                                alterarNota(
                                                    criterio.campo,
                                                    nota
                                                )
                                            }
                                            aria-label={`${nota} de 5 estrelas`}
                                            required
                                        />

                                        <span aria-hidden="true">★</span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    ))}
                </div>

                <div className="formulario-avaliacao-campo">
                    <label htmlFor="comentario-avaliacao">
                        Conte sua experiência (opcional)
                    </label>

                    <textarea
                        id="comentario-avaliacao"
                        rows={5}
                        value={comentario}
                        onChange={(evento) =>
                            setComentario(evento.target.value)
                        }
                        placeholder="Como você se sentiu durante a experiência?"
                    />
                </div>

                <fieldset className="formulario-anonimato">
                    <legend>Como deseja publicar?</legend>

                    <div className="formulario-anonimato-opcoes">
                        <label>
                            <input
                                type="radio"
                                name="anonimato"
                                checked={anonima}
                                onChange={() => setAnonima(true)}
                            />
                            Publicar anonimamente
                        </label>

                        <label>
                            <input
                                type="radio"
                                name="anonimato"
                                checked={!anonima}
                                onChange={() => setAnonima(false)}
                            />
                            Mostrar meu nome
                        </label>

                        <p>
                            {anonima
                                ? 'Seu nome não será exibido junto à avaliação.'
                                : `Sua avaliação aparecerá com o nome ${usuario.nome}.`}
                        </p>

                        <small>
                            A avaliação continuará vinculada à sua
                            conta para permitir edições e exclusões.
                        </small>
                    </div>
                </fieldset>

                <div className="formulario-avaliacao-direitos">
                    <p>
                        Sofreu ou presenciou discriminação?
                        Conheça os canais oficiais de ajuda.
                    </p>

                    <Link
                        to="/seus-direitos"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Saiba onde buscar ajuda ↗
                    </Link>
                </div>

                {erro && <p role="alert">{erro}</p>}

                <button type="submit" disabled={enviando}>
                    {enviando
                        ? 'Publicando...'
                        : 'Publicar avaliação'}
                </button>
            </form>
        </section>
    );
}

export default FormularioAvaliacao;
