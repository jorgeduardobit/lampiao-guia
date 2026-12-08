import { API_BASE_URL } from '../config/api';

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
            `${API_BASE_URL}/servicos/${servicoId}/avaliacoes`,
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
                if (!controller.signal.aborted) {
                    setAvaliacoes(dados);
                }
            })
            .catch((falha) => {
                if (falha.name !== 'AbortError') {
                    setErro(
                        'Não conseguimos carregar os relatos agora.'
                    );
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
                `${API_BASE_URL}/avaliacoes/${avaliacaoId}`,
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

        const soma = notas.reduce(
            (total, nota) => total + nota,
            0
        );

        return soma / notas.length;
    }

    return (
        <section className="lista-avaliacoes">
            <div className="lista-avaliacoes-titulo">
                <h2>Relatos da comunidade</h2>

                <p>
                    Experiências compartilhadas por quem
                    conhece este estabelecimento.
                </p>
            </div>

            {erroExclusao && (
                <p
                    role="alert"
                    className="lista-avaliacoes-erro"
                >
                    {erroExclusao}
                </p>
            )}

            {carregando && (
                <p className="lista-avaliacoes-mensagem">
                    Carregando relatos...
                </p>
            )}

            {erro && (
                <div
                    className="lista-avaliacoes-estado"
                    role="alert"
                >
                    <span
                        className="lista-avaliacoes-estado-simbolo"
                        aria-hidden="true"
                    >
                        ✳
                    </span>

                    <div>
                        <h3>Não foi possível carregar os relatos</h3>
                        <p>
                            Tente atualizar a página em instantes.
                        </p>
                    </div>
                </div>
            )}

            {!carregando && !erro && avaliacoes.length === 0 && (
                <div className="lista-avaliacoes-estado">
                    <span
                        className="lista-avaliacoes-estado-simbolo"
                        aria-hidden="true"
                    >
                        ✳
                    </span>

                    <div>
                        <h3>Nenhum relato publicado até agora</h3>

                        <p>
                            Quando alguém compartilhar sua experiência,
                            ela aparecerá aqui.
                        </p>
                    </div>
                </div>
            )}

            {!carregando && !erro && avaliacoes.length > 0 && (
                <div className="lista-avaliacoes-cartoes">
                    {avaliacoes.map((avaliacao) => {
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

                                    <div className="lista-avaliacoes-autor">
                                        <span
                                            className="lista-avaliacoes-avatar"
                                            aria-hidden="true"
                                        >
                                            {avaliacao.anonima
                                                ? '✳'
                                                : '✦'}
                                        </span>

                                        <div className="lista-avaliacoes-identificacao">
                                            <strong>
                                                {avaliacao.nomeAutor ||
                                                    'Pessoa anônima'}
                                            </strong>

                                            {ehAutor && (
                                                <span className="avaliacao-indicador-propria">
                                                    Sua avaliação
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {avaliacao.dataAvaliacao && (
                                        <time
                                            dateTime={avaliacao.dataAvaliacao}
                                        >
                                            {new Date(
                                                avaliacao.dataAvaliacao
                                            ).toLocaleDateString('pt-BR')}
                                        </time>
                                    )}

                                </div>

                                <div className="lista-avaliacoes-nota">
                                    <span
                                        className="lista-avaliacoes-estrelas"
                                        aria-hidden="true"
                                    >
                                        {'★'.repeat(estrelas)}
                                        {'☆'.repeat(5 - estrelas)}
                                    </span>

                                    <strong>
                                        {media.toFixed(1).replace('.', ',')}
                                        <small> / 5</small>
                                    </strong>
                                </div>

                                {avaliacao.comentario?.trim() && (
                                    <p className="lista-avaliacoes-comentario">
                                        {avaliacao.comentario}
                                    </p>
                                )}

                                {ehAutor && (
                                    <div className="lista-avaliacoes-acoes">

                                        {editandoId !== avaliacao.id && (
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

                                        <button
                                            type="button"
                                            className="lista-avaliacoes-excluir"
                                            onClick={() =>
                                                excluirAvaliacao(avaliacao.id)
                                            }
                                            disabled={
                                                excluindoId === avaliacao.id
                                            }
                                        >
                                            {excluindoId === avaliacao.id
                                                ? 'Excluindo...'
                                                : 'Excluir avaliação'}
                                        </button>

                                    </div>
                                )}

                                {ehAutor &&
                                    editandoId === avaliacao.id && (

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

                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default ListaAvaliacoes;
