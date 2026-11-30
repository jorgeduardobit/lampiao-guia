
import { useEffect, useState } from 'react';
import EditorAvaliacao from './EditorAvaliacao';

import './ListaAvaliacoes.css';

function ListaAvaliacoes({ servicoId, usuario, onAlterada }) {

    const [avaliacoes, setAvaliacoes] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [excluindoId, setExcluindoId] = useState(null);
    const [erroExclusao, setErroExclusao] = useState('');
    const [editandoId, setEditandoId] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        setCarregando(true);
        setErro('');

        const headers = usuario?.token
            ? { Authorization: `Bearer ${usuario.token}` }
            : {};

        fetch(
            `http://localhost:8080/servicos/${servicoId}/avaliacoes`,
            {
                signal: controller.signal,
                headers
            }
        )
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Erro ao carregar avaliações');
                }

                return resposta.json();
            })
            .then((dados) => {
                setAvaliacoes(dados);
            })
            .catch((falha) => {
                if (falha.name !== 'AbortError') {
                    setErro('Não foi possível carregar os relatos.');
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            });

        return () => controller.abort();

    }, [servicoId, usuario?.token]);

    async function excluirAvaliacao(avaliacaoId) {

        const confirmou = window.confirm(
            'Tem certeza de que deseja excluir sua avaliação?'
        );

        if (!confirmou) return;

        setErroExclusao('');
        setExcluindoId(avaliacaoId);

        try {
            const resposta = await fetch(
                `http://localhost:8080/avaliacoes/${avaliacaoId}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${usuario.token}`
                    }
                }
            );

            if (resposta.status === 401) {
                setErroExclusao(
                    'Sua sessão expirou. Entre novamente.'
                );
                return;
            }

            if (resposta.status === 403) {
                setErroExclusao(
                    'Você não pode excluir esta avaliação.'
                );
                return;
            }

            if (!resposta.ok) {
                throw new Error('Erro ao excluir avaliação');
            }

            setAvaliacoes((anteriores) =>
                anteriores.filter(
                    (avaliacao) => avaliacao.id !== avaliacaoId
                )
            );

            onAlterada?.();

        } catch {
            setErroExclusao(
                'Não foi possível excluir a avaliação.'
            );
        } finally {
            setExcluindoId(null);
        }
    }

    function calcularMedia(avaliacao) {
        const notas = [
            avaliacao.notaIdentidadeGenero,
            avaliacao.notaNaoDiscriminacao,
            avaliacao.notaInclusao,
            avaliacao.notaAcolhimento,
            avaliacao.notaAtencaoResolucao
        ];

        return notas.reduce(
            (total, nota) => total + nota,
            0
        ) / notas.length;
    }

    return (
        <section className="lista-avaliacoes">
            <h2>Relatos da comunidade</h2>

            {erroExclusao && (
                <p role="alert">{erroExclusao}</p>
            )}

            {carregando && (
                <p>Carregando relatos...</p>
            )}

            {erro && (
                <p role="alert">{erro}</p>
            )}

            {!carregando && !erro && avaliacoes.length === 0 && (
                <p>Ainda não há relatos publicados.</p>
            )}

            {!carregando && !erro && avaliacoes.map((avaliacao) => {

                const media = calcularMedia(avaliacao);
                const estrelas = Math.round(media);

                const ehAutor =
                    Boolean(usuario?.token) &&
                    avaliacao.minhaAvaliacao === true;

                return (
                    <article
                        className="lista-avaliacoes-item"
                        key={avaliacao.id}
                    >
                        <div className="lista-avaliacoes-cabecalho">
                            <strong>
                                {avaliacao.nomeAutor}
                                {ehAutor && (
                                    <span className="avaliacao-indicador-propria">
                                        {' '}(sua avaliação)
                                    </span>
                                )}
                            </strong>

                            {avaliacao.dataAvaliacao && (
                                <time dateTime={avaliacao.dataAvaliacao}>
                                    {new Date(
                                        avaliacao.dataAvaliacao
                                    ).toLocaleDateString('pt-BR')}
                                </time>
                            )}
                        </div>

                        <div className="lista-avaliacoes-nota">
                            <span aria-hidden="true">
                                {'★'.repeat(estrelas)}
                                {'☆'.repeat(5 - estrelas)}
                            </span>

                            <strong>
                                {media.toFixed(1).replace('.', ',')}/5
                            </strong>
                        </div>

                        {avaliacao.comentario?.trim() && (
                            <p>{avaliacao.comentario}</p>
                        )}

                        {ehAutor && editandoId !== avaliacao.id && (
                            <button
                                type="button"
                                className="lista-avaliacoes-editar"
                                onClick={() =>
                                    setEditandoId(avaliacao.id)
                                }
                            >
                                Editar avaliação
                            </button>
                        )}

                        {ehAutor && editandoId === avaliacao.id && (
                            <EditorAvaliacao
                                avaliacao={avaliacao}
                                token={usuario.token}
                                onCancelar={() =>
                                    setEditandoId(null)
                                }
                                onSalva={() => {
                                    setEditandoId(null);
                                    onAlterada?.();
                                }}
                            />
                        )}

                        {ehAutor && (
                            <button
                                type="button"
                                className="lista-avaliacoes-excluir"
                                onClick={() =>
                                    excluirAvaliacao(avaliacao.id)
                                }
                                disabled={excluindoId === avaliacao.id}
                            >
                                {excluindoId === avaliacao.id
                                    ? 'Excluindo...'
                                    : 'Excluir avaliação'}
                            </button>
                        )}
                    </article>
                );
            })}
        </section>
    );
}

export default ListaAvaliacoes;
