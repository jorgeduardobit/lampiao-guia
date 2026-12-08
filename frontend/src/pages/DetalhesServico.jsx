import { API_BASE_URL } from '../config/api';

import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import FormularioAvaliacao from '../components/FormularioAvaliacao';
import ResumoAvaliacoes from '../components/ResumoAvaliacoes';
import ListaAvaliacoes from '../components/ListaAvaliacoes';
import EditarServico from '../components/EditarServico';

import './DetalhesServico.css';

function DetalhesServico({ usuario }) {
    const { id } = useParams();
    const navigate = useNavigate();

    const [servico, setServico] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    const [versaoAvaliacoes, setVersaoAvaliacoes] = useState(0);

    const [editando, setEditando] = useState(false);
    const [mensagem, setMensagem] = useState('');

    const [arquivando, setArquivando] = useState(false);
    const [erroArquivamento, setErroArquivamento] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        setCarregando(true);
        setErro('');
        setServico(null);

        fetch(`${API_BASE_URL}/servicos/${id}`, {
            signal: controller.signal
        })
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Estabelecimento não encontrado.');
                }

                return resposta.json();
            })
            .then((dados) => {
                setServico(dados);
            })
            .catch((falha) => {
                if (falha.name !== 'AbortError') {
                    setErro(
                        'Não foi possível carregar o estabelecimento.'
                    );
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            });

        return () => controller.abort();
    }, [id]);

    async function arquivarServico() {
        const confirmou = window.confirm(
            `Tem certeza de que deseja arquivar "${servico.nome}"?`
        );

        if (!confirmou) return;

        setArquivando(true);
        setErroArquivamento('');

        try {
            const resposta = await fetch(
                `${API_BASE_URL}/servicos/${id}/arquivar?adminId=${usuario.id}`,
                {
                    method: 'PATCH'
                }
            );

            if (!resposta.ok) {
                throw new Error('Erro ao arquivar estabelecimento.');
            }

            navigate('/servicos');

        } catch {
            setErroArquivamento(
                'Não foi possível arquivar o estabelecimento.'
            );
        } finally {
            setArquivando(false);
        }
    }

    function atualizarAvaliacoes() {
        setVersaoAvaliacoes((anterior) => anterior + 1);
    }

    return (
        <main className="detalhes-pagina">

            {carregando && (
                <div className="detalhes-container detalhes-estado">
                    <p>Carregando estabelecimento...</p>
                </div>
            )}

            {erro && (
                <div className="detalhes-container detalhes-estado">
                    <p role="alert">{erro}</p>

                    <Link to="/servicos">
                        Voltar aos estabelecimentos
                    </Link>
                </div>
            )}

            {!carregando && !erro && servico && (
                <>
                    {/* HERO EDITORIAL */}

                    <header className="detalhes-hero">

                        <div className="detalhes-container detalhes-hero-conteudo">

                            <div className="detalhes-hero-texto">

                                <Link
                                    to="/servicos"
                                    className="detalhes-voltar"
                                >
                                    ← Voltar aos serviços
                                </Link>

                                <span className="detalhes-etiqueta">
                                    ESTABELECIMENTO NO GUIA
                                </span>

                                <h1>{servico.nome}</h1>

                                <p className="detalhes-hero-local">
                                    {servico.categoria}
                                    <span aria-hidden="true"> • </span>
                                    {servico.cidade}, {servico.estado}
                                </p>

                                <a
                                    href="#avaliar-estabelecimento"
                                    className="detalhes-hero-acao"
                                >
                                    Compartilhar minha experiência
                                    <span aria-hidden="true"> ↘</span>
                                </a>

                            </div>

                            <div
                                className="detalhes-hero-ilustracao"
                                aria-hidden="true"
                            >
                                <img
                                    src="/images/lampiao-ilustracao.png"
                                    alt=""
                                />
                            </div>

                        </div>

                        {/* Faixas onduladas inspiradas na Home */}

                        <svg
                            className="detalhes-hero-faixas"
                            viewBox="0 0 1440 150"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                        >
                            <path
                                d="M-40 57 C250 12 460 110 730 72 S1190 27 1480 67"
                                stroke="#E84B3A"
                                strokeWidth="12"
                                fill="none"
                            />

                            <path
                                d="M-40 69 C250 24 460 122 730 84 S1190 39 1480 79"
                                stroke="#F47A20"
                                strokeWidth="12"
                                fill="none"
                            />

                            <path
                                d="M-40 81 C250 36 460 134 730 96 S1190 51 1480 91"
                                stroke="#F5C443"
                                strokeWidth="12"
                                fill="none"
                            />

                            <path
                                d="M-40 93 C250 48 460 146 730 108 S1190 63 1480 103"
                                stroke="#3D8A56"
                                strokeWidth="12"
                                fill="none"
                            />

                            <path
                                d="M-40 105 C250 60 460 158 730 120 S1190 75 1480 115"
                                stroke="#2E80C6"
                                strokeWidth="12"
                                fill="none"
                            />

                            <path
                                d="M-40 117 C250 72 460 170 730 132 S1190 87 1480 127"
                                stroke="#7D2B8C"
                                strokeWidth="12"
                                fill="none"
                            />

                            <path
                                d="M-40 123 C250 78 460 176 730 138 S1190 93 1480 133 L1480 160 L-40 160 Z"
                                fill="#F3E9D2"
                            />
                        </svg>

                    </header>

                    {/* CONTROLES ADMINISTRATIVOS */}

                    {usuario?.perfil === 'admin' && (
                        <div className="detalhes-container">

                            <section className="detalhes-admin">

                                <div className="detalhes-admin-texto">
                                    <span className="detalhes-admin-etiqueta">
                                        ÁREA ADMINISTRATIVA
                                    </span>

                                    <p>
                                        Gerencie as informações deste
                                        estabelecimento.
                                    </p>
                                </div>

                                <div className="detalhes-admin-acoes">
                                    <button
                                        type="button"
                                        className="detalhes-botao-editar"
                                        onClick={() => {
                                            setMensagem('');
                                            setEditando(true);
                                        }}
                                    >
                                        Editar estabelecimento
                                    </button>

                                    {servico.status === 'aprovado' && (
                                        <button
                                            type="button"
                                            className="detalhes-botao-arquivar"
                                            onClick={arquivarServico}
                                            disabled={arquivando}
                                        >
                                            {arquivando
                                                ? 'Arquivando...'
                                                : 'Arquivar estabelecimento'}
                                        </button>
                                    )}
                                </div>

                            </section>

                            {erroArquivamento && (
                                <p role="alert">
                                    {erroArquivamento}
                                </p>
                            )}

                            {mensagem && (
                                <p role="status">{mensagem}</p>
                            )}

                            {editando && (
                                <EditarServico
                                    servico={servico}
                                    onCancelar={() =>
                                        setEditando(false)
                                    }
                                    onSalvo={(atualizado) => {
                                        setServico(atualizado);
                                        setEditando(false);
                                        setMensagem(
                                            'Estabelecimento atualizado com sucesso!'
                                        );
                                    }}
                                />
                            )}

                        </div>
                    )}

                    {/* CONTEÚDO PRINCIPAL */}

                    <div className="detalhes-container detalhes-grid">

                        <div className="detalhes-principal">

                            {/* Sobre o estabelecimento */}

                            <section className="detalhes-secao detalhes-sobre">

                                <span className="detalhes-secao-numero">
                                    01 / O ESTABELECIMENTO
                                </span>

                                <h2>Conheça o lugar</h2>

                                {servico.descricao?.trim() ? (
                                    <p>{servico.descricao}</p>
                                ) : (
                                    <div className="detalhes-sem-descricao">
                                        <span aria-hidden="true">
                                            ✳
                                        </span>

                                        <p>
                                            Ainda não há uma descrição
                                            cadastrada para este
                                            estabelecimento.
                                        </p>
                                    </div>
                                )}

                            </section>

                            {/* Avaliações da comunidade */}

                            <div className="detalhes-experiencias">

                                <span className="detalhes-secao-numero">
                                    02 / EXPERIÊNCIAS DA COMUNIDADE
                                </span>

                                <ResumoAvaliacoes
                                    key={versaoAvaliacoes}
                                    servicoId={id}
                                />

                                <ListaAvaliacoes
                                    key={`lista-${versaoAvaliacoes}`}
                                    servicoId={id}
                                    usuario={usuario}
                                    onAlterada={atualizarAvaliacoes}
                                />

                            </div>

                            {/* Formulário */}

                            <section
                                id="avaliar-estabelecimento"
                                className="detalhes-avaliar"
                            >

                                <span className="detalhes-secao-numero">
                                    03 / SUA EXPERIÊNCIA
                                </span>

                                <FormularioAvaliacao
                                    key={`formulario-${id}-${versaoAvaliacoes}-${usuario?.id ?? 'visitante'}`}
                                    servicoId={id}
                                    usuario={usuario}
                                    onPublicada={atualizarAvaliacoes}
                                />

                            </section>

                        </div>

                        {/* INFORMAÇÕES PRÁTICAS */}

                        <aside className="detalhes-lateral">

                            <div className="detalhes-lateral-cabecalho">
                                <span
                                    className="detalhes-lateral-estrela"
                                    aria-hidden="true"
                                >
                                    ✳
                                </span>

                                <h2>Informações práticas</h2>
                            </div>

                            <div className="detalhes-info-item">

                                <span
                                    className="detalhes-info-simbolo"
                                    aria-hidden="true"
                                >
                                    ◈
                                </span>

                                <div>
                                    <strong>Categoria</strong>
                                    <p>{servico.categoria}</p>
                                </div>

                            </div>

                            <div className="detalhes-info-item">

                                <span
                                    className="detalhes-info-simbolo"
                                    aria-hidden="true"
                                >
                                    ⌖
                                </span>

                                <div>
                                    <strong>Localização</strong>

                                    <p>
                                        {servico.cidade},
                                        {' '}{servico.estado}
                                    </p>
                                </div>

                            </div>

                            {servico.endereco && (
                                <div className="detalhes-info-item">

                                    <span
                                        className="detalhes-info-simbolo"
                                        aria-hidden="true"
                                    >
                                        ↗
                                    </span>

                                    <div>
                                        <strong>Endereço</strong>
                                        <p>{servico.endereco}</p>
                                    </div>

                                </div>
                            )}

                            <div className="detalhes-lateral-rodape">
                                <Link to="/seus-direitos">
                                    Conheça seus direitos ↗
                                </Link>
                            </div>

                            <img
                                className="detalhes-lateral-marca"
                                src="/images/lampiao-ilustracao.png"
                                alt=""
                                aria-hidden="true"
                            />

                        </aside>

                    </div>
                </>
            )}

        </main>
    );
}

export default DetalhesServico;
