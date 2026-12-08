import { API_BASE_URL } from '../config/api';

import { useEffect, useState } from 'react';

import './ResumoAvaliacoes.css';

const criterios = [
    {
        campo: 'mediaIdentidadeGenero',
        nome: 'Respeito à identidade de gênero'
    },
    {
        campo: 'mediaNaoDiscriminacao',
        nome: 'Ausência de discriminação'
    },
    {
        campo: 'mediaInclusao',
        nome: 'Inclusão e diversidade'
    },
    {
        campo: 'mediaAcolhimento',
        nome: 'Acolhimento'
    },
    {
        campo: 'mediaAtencaoResolucao',
        nome: 'Atenção e resolução'
    }
];

function formatarNota(nota) {
    if (nota == null) {
        return '—';
    }

    return Number(nota).toLocaleString('pt-BR', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1
    });
}

function ResumoAvaliacoes({ servicoId }) {
    const [resumo, setResumo] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        setCarregando(true);
        setErro('');
        setResumo(null);

        fetch(
            `${API_BASE_URL}/servicos/${servicoId}/avaliacoes/media`,
            { signal: controller.signal }
        )
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Erro ao consultar avaliações');
                }

                return resposta.json();
            })
            .then((dados) => {
                setResumo(dados);
            })
            .catch((falha) => {
                if (falha.name !== 'AbortError') {
                    setErro(
                        'Não foi possível carregar as avaliações.'
                    );
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            });

        return () => controller.abort();
    }, [servicoId]);

    const temAvaliacoes =
        resumo != null && resumo.totalAvaliacoes > 0;

    const mediaGeral = temAvaliacoes
        ? resumo.mediaGeral
        : null;

    const estrelasPreenchidas = mediaGeral == null
        ? 0
        : Math.min(5, Math.max(0, Math.round(mediaGeral)));

    return (
        <section className="resumo-avaliacoes">

            <h2>Avaliações da comunidade</h2>

            {carregando && (
                <p className="resumo-avaliacoes-mensagem">
                    Carregando avaliações...
                </p>
            )}

            {erro && (
                <p role="alert" className="resumo-avaliacoes-erro">
                    {erro}
                </p>
            )}

            {!carregando &&
                !erro &&
                resumo?.totalAvaliacoes === 0 && (

                <div className="resumo-avaliacoes-vazio">
                    <span
                        className="resumo-avaliacoes-vazio-simbolo"
                        aria-hidden="true"
                    >
                        ✳
                    </span>

                    <div>
                        <h3>Ainda não há avaliações</h3>

                        <p>
                            Este estabelecimento ainda não
                            recebeu avaliações. Compartilhe sua
                            experiência se você já o conhece.
                        </p>
                    </div>
                </div>
            )}

            {!carregando && !erro && temAvaliacoes && (
                <div className="resumo-avaliacoes-cartao">

                    <div className="resumo-avaliacoes-destaque">

                        <div className="resumo-avaliacoes-selo">
                            <span className="resumo-avaliacoes-selo-legenda">
                                NOTA
                            </span>

                            <strong>
                                {formatarNota(mediaGeral)}
                            </strong>

                            <span className="resumo-avaliacoes-selo-escala">
                                DE 5
                            </span>
                        </div>

                        <div className="resumo-avaliacoes-destaque-texto">

                            <span className="resumo-avaliacoes-etiqueta">
                                MÉDIA DA COMUNIDADE
                            </span>

                            <div
                                className="resumo-avaliacoes-estrelas"
                                aria-label={`Média geral: ${formatarNota(mediaGeral)} de 5`}
                            >
                                <span aria-hidden="true">
                                    {'★'.repeat(estrelasPreenchidas)}
                                    {'☆'.repeat(5 - estrelasPreenchidas)}
                                </span>
                            </div>

                            <p>
                                {resumo.totalAvaliacoes}
                                {resumo.totalAvaliacoes === 1
                                    ? ' avaliação publicada'
                                    : ' avaliações publicadas'}
                            </p>

                        </div>
                    </div>

                    <div className="resumo-avaliacoes-divisor">
                        <span>NOTAS POR CRITÉRIO</span>
                    </div>

                    <div className="resumo-avaliacoes-criterios">

                        {criterios.map((criterio) => {
                            const nota = resumo[criterio.campo];

                            const porcentagem = nota == null
                                ? 0
                                : Math.min(
                                    100,
                                    Math.max(0, Number(nota) * 20)
                                );

                            return (
                                <div
                                    className="resumo-avaliacoes-criterio"
                                    key={criterio.campo}
                                >
                                    <div className="resumo-avaliacoes-criterio-topo">

                                        <span>
                                            {criterio.nome}
                                        </span>

                                        <strong>
                                            {formatarNota(nota)}
                                            <small> / 5</small>
                                        </strong>

                                    </div>

                                    <div
                                        className="resumo-avaliacoes-barra"
                                        role="progressbar"
                                        aria-label={criterio.nome}
                                        aria-valuemin={0}
                                        aria-valuemax={5}
                                        aria-valuenow={
                                            nota == null
                                                ? undefined
                                                : Number(nota)
                                        }
                                        aria-valuetext={
                                            nota == null
                                                ? 'Sem nota'
                                                : `${formatarNota(nota)} de 5`
                                        }
                                    >
                                        <div
                                            className="resumo-avaliacoes-barra-preenchimento"
                                            style={{
                                                width: `${porcentagem}%`
                                            }}
                                        />
                                    </div>

                                </div>
                            );
                        })}

                    </div>

                    <p className="resumo-avaliacoes-rodape">
                        Médias calculadas a partir das avaliações
                        publicadas pela comunidade.
                    </p>

                </div>
            )}

        </section>
    );
}

export default ResumoAvaliacoes;
