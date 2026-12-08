import { API_BASE_URL } from '../config/api';

import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import './MinhasAvaliacoes.css';

function formatarData(data) {
    if (!data) return '';

    const apenasData = data.substring(0, 10);
    const [ano, mes, dia] = apenasData.split('-');

    return `${dia}/${mes}/${ano}`;
}

function MinhasAvaliacoes({ token, ilustracao }) {
    const [avaliacoes, setAvaliacoes] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    useEffect(() => {
        if (!token) {
            setAvaliacoes([]);
            setCarregando(false);
            setErro('Faça login para consultar suas avaliações.');
            return;
        }

        const controller = new AbortController();

        async function carregarAvaliacoes() {
            setCarregando(true);
            setErro('');

            try {
                const resposta = await fetch(
                    `${API_BASE_URL}/avaliacoes/minhas`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        },
                        signal: controller.signal
                    }
                );

                if (!resposta.ok) {
                    throw new Error('Erro ao consultar avaliações');
                }

                const dados = await resposta.json();

                if (!controller.signal.aborted) {
                    setAvaliacoes(dados);
                }
            } catch (falha) {
                if (
                    falha.name !== 'AbortError' &&
                    !controller.signal.aborted
                ) {
                    setErro(
                        'Não foi possível carregar suas avaliações.'
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            }
        }

        carregarAvaliacoes();

        return () => controller.abort();
    }, [token]);

    const quantidade = avaliacoes.length;

    return (
        <>
            {/* CARTÃO RESUMIDO */}

            <article className="perfil-contribuicao-card">
                <div className="perfil-contribuicao-ilustracao">
                    {ilustracao}
                </div>

                <div className="perfil-contribuicao-texto">
                    <h3>Minhas avaliações</h3>

                    {carregando && (
                        <p>Consultando suas avaliações...</p>
                    )}

                    {!carregando && erro && (
                        <p role="alert">{erro}</p>
                    )}

                    {!carregando && !erro && (
                        <>
                            <div className="minhas-avaliacoes-contador">
                                <strong>{quantidade}</strong>

                                <span>
                                    {quantidade === 1
                                        ? 'avaliação publicada'
                                        : 'avaliações publicadas'}
                                </span>
                            </div>

                            <a
                                href="#historico-avaliacoes"
                                className="minhas-avaliacoes-atalho"
                            >
                                {quantidade > 0
                                    ? 'Ver minhas avaliações ↗'
                                    : 'Consultar histórico ↗'}
                            </a>
                        </>
                    )}
                </div>
            </article>

            {/* HISTÓRICO — OCUPA A LARGURA DO GRID */}

            <section
                className="minhas-avaliacoes-historico"
                id="historico-avaliacoes"
                aria-labelledby="titulo-historico-avaliacoes"
            >
                <div className="minhas-avaliacoes-cabecalho">
                    <div>
                        <span className="perfil-etiqueta">
                            SEUS RELATOS NO GUIA
                        </span>

                        <h3 id="titulo-historico-avaliacoes">
                            Histórico de avaliações
                        </h3>
                    </div>

                    {!carregando && !erro && quantidade > 0 && (
                        <span className="minhas-avaliacoes-total">
                            {quantidade} {quantidade === 1
                                ? 'relato'
                                : 'relatos'}
                        </span>
                    )}
                </div>

                {carregando && (
                    <p className="minhas-avaliacoes-mensagem">
                        Carregando histórico...
                    </p>
                )}

                {!carregando && erro && (
                    <p
                        role="alert"
                        className="minhas-avaliacoes-mensagem"
                    >
                        {erro}
                    </p>
                )}

                {!carregando && !erro && quantidade === 0 && (
                    <div className="minhas-avaliacoes-vazio">
                        <span aria-hidden="true">✦</span>

                        <div>
                            <h4>Seu histórico começa aqui</h4>

                            <p>
                                Você ainda não publicou nenhuma avaliação.
                                Explore os estabelecimentos e compartilhe
                                suas experiências com a comunidade.
                            </p>

                            <Link to="/servicos">
                                Explorar estabelecimentos ↗
                            </Link>
                        </div>
                    </div>
                )}

                {!carregando && !erro && quantidade > 0 && (
                    <div className="minhas-avaliacoes-lista">
                        {avaliacoes.map((avaliacao) => {
                            const nota = Number(
                                avaliacao.mediaGeral ?? 0
                            );

                            const estrelas = Math.max(
                                0,
                                Math.min(5, Math.round(nota))
                            );

                            return (
                                <article
                                    className="minhas-avaliacoes-item"
                                    key={avaliacao.id}
                                >
                                    <div className="minhas-avaliacoes-item-topo">
                                        <div>
                                            <span className="minhas-avaliacoes-categoria">
                                                ESTABELECIMENTO AVALIADO
                                            </span>

                                            <h4>
                                                {avaliacao.nomeServico}
                                            </h4>
                                        </div>

                                        {avaliacao.dataAvaliacao && (
                                            <time
                                                dateTime={
                                                    avaliacao.dataAvaliacao
                                                }
                                            >
                                                {formatarData(
                                                    avaliacao.dataAvaliacao
                                                )}
                                            </time>
                                        )}
                                    </div>

                                    <div className="minhas-avaliacoes-nota">
                                        <span
                                            className="minhas-avaliacoes-estrelas"
                                            aria-hidden="true"
                                        >
                                            {'★'.repeat(estrelas)}
                                            {'☆'.repeat(5 - estrelas)}
                                        </span>

                                        <strong>
                                            {nota.toFixed(1)
                                                .replace('.', ',')}
                                            <small> / 5</small>
                                        </strong>

                                        <span className="minhas-avaliacoes-anonimato">
                                            {avaliacao.anonima
                                                ? 'Publicada anonimamente'
                                                : 'Publicada com seu nome'}
                                        </span>
                                    </div>

                                    {avaliacao.comentario?.trim() && (
                                        <p className="minhas-avaliacoes-comentario">
                                            {avaliacao.comentario}
                                        </p>
                                    )}

                                    <Link
                                        to={`/servicos/${avaliacao.servicoId}`}
                                        className="minhas-avaliacoes-link"
                                    >
                                        Ver / editar avaliação ↗
                                    </Link>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </>
    );
}

export default MinhasAvaliacoes;
