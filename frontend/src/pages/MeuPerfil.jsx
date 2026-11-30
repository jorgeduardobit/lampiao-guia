
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';

import EditarPerfil from '../components/EditarPerfil';

import './MeuPerfil.css';

function IconeAvaliacao() {
    return (
        <svg
            viewBox="0 0 160 160"
            fill="none"
            aria-hidden="true"
            className="perfil-ilustracao-svg"
        >
            <circle cx="80" cy="83" r="64" fill="#F2A11B" />
            <path
                d="M48 35 H112 L120 130 H40 Z"
                fill="#FFF2D7"
                stroke="#3B2A1E"
                strokeWidth="5"
                strokeLinejoin="round"
            />
            <rect
                x="60"
                y="24"
                width="40"
                height="22"
                rx="6"
                fill="#C48032"
                stroke="#3B2A1E"
                strokeWidth="5"
            />
            <circle
                cx="80"
                cy="26"
                r="6"
                fill="#FFF2D7"
                stroke="#3B2A1E"
                strokeWidth="4"
            />
            <g fill="#A33B2A">
                <path d="M55 69 L59 77 L68 78 L61 84 L63 93 L55 88 L47 93 L49 84 L42 78 L51 77 Z" />
                <path d="M80 69 L84 77 L93 78 L86 84 L88 93 L80 88 L72 93 L74 84 L67 78 L76 77 Z" />
                <path d="M105 69 L109 77 L118 78 L111 84 L113 93 L105 88 L97 93 L99 84 L92 78 L101 77 Z" />
            </g>
            <path
                d="M55 107 H105 M55 118 H95"
                stroke="#3B2A1E"
                strokeWidth="4"
                strokeLinecap="round"
            />
        </svg>
    );
}

function IconeSugestao() {
    return (
        <svg
            viewBox="0 0 160 160"
            fill="none"
            aria-hidden="true"
            className="perfil-ilustracao-svg"
        >
            <circle cx="78" cy="84" r="64" fill="#F2A11B" />
            <path
                d="M31 80 L97 51 L97 111 L31 90 Z"
                fill="#FFF2D7"
                stroke="#3B2A1E"
                strokeWidth="6"
                strokeLinejoin="round"
            />
            <path
                d="M97 47 Q126 81 97 115 Z"
                fill="#A33B2A"
                stroke="#3B2A1E"
                strokeWidth="6"
                strokeLinejoin="round"
            />
            <rect
                x="23"
                y="75"
                width="19"
                height="22"
                rx="5"
                fill="#C48032"
                stroke="#3B2A1E"
                strokeWidth="5"
            />
            <path
                d="M53 98 L68 136 H85 L73 103"
                fill="#FFF2D7"
                stroke="#3B2A1E"
                strokeWidth="5"
                strokeLinejoin="round"
            />
            <path
                d="M118 46 L128 30 M128 68 L150 63 M121 101 L139 111"
                stroke="#D98E04"
                strokeWidth="7"
                strokeLinecap="round"
            />
        </svg>
    );
}

function MeuPerfil({
    usuario,
    onAtualizarUsuario,
    onExcluirConta
}) {
    const navigate = useNavigate();

    const [dadosPerfil, setDadosPerfil] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [editando, setEditando] = useState(false);
    const [mensagem, setMensagem] = useState('');

    const [confirmandoExclusao, setConfirmandoExclusao] =
        useState(false);
    const [confirmacao, setConfirmacao] = useState('');
    const [excluindo, setExcluindo] = useState(false);
    const [erroExclusao, setErroExclusao] = useState('');

    useEffect(() => {
        if (!usuario?.id) {
            setCarregando(false);
            setDadosPerfil(null);
            return;
        }

        const controller = new AbortController();

        setCarregando(true);
        setErro('');
        setDadosPerfil(null);

        fetch(`http://localhost:8080/usuarios/${usuario.id}`, {
            signal: controller.signal
        })
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Erro ao consultar perfil');
                }

                return resposta.json();
            })
            .then((dados) => {
                if (!controller.signal.aborted) {
                    setDadosPerfil(dados);
                }
            })
            .catch((falha) => {
                if (falha.name !== 'AbortError') {
                    setErro(
                        'Não foi possível carregar suas informações.'
                    );
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            });

        return () => controller.abort();
    }, [usuario?.id]);

    function cancelarExclusao() {
        setConfirmandoExclusao(false);
        setConfirmacao('');
        setErroExclusao('');
    }

    async function excluirConta(evento) {
        evento.preventDefault();

        if (
            confirmacao !== 'EXCLUIR' ||
            !usuario?.id ||
            excluindo
        ) {
            return;
        }

        setExcluindo(true);
        setErroExclusao('');

        try {
            const resposta = await fetch(
                `http://localhost:8080/usuarios/${usuario.id}`,
                { method: 'DELETE' }
            );

            if (!resposta.ok) {
                throw new Error('Erro ao excluir conta');
            }

            onExcluirConta();
            navigate('/');

        } catch {
            setErroExclusao(
                'Não foi possível excluir sua conta. Tente novamente.'
            );
        } finally {
            setExcluindo(false);
        }
    }

    function salvarPerfil(perfilAtualizado) {
        setDadosPerfil(perfilAtualizado);

        // Preserva o token JWT da sessão.
        onAtualizarUsuario({
            ...usuario,
            id: perfilAtualizado.id,
            nome: perfilAtualizado.nome,
            perfil: perfilAtualizado.perfil
        });

        setEditando(false);
        setMensagem('Informações atualizadas com sucesso!');
    }

    if (!usuario) {
        return (
            <main className="perfil-pagina">
                <section className="perfil-visitante">
                    <span className="perfil-etiqueta">
                        SEU ESPAÇO NO GUIA
                    </span>

                    <h1>Meu Espaço</h1>

                    <p>
                        Entre na sua conta para acompanhar
                        suas contribuições e gerenciar
                        suas informações.
                    </p>

                    <Link to="/login" className="perfil-link">
                        Entrar na minha conta ↗
                    </Link>
                </section>
            </main>
        );
    }

    const nomeExibicao = dadosPerfil?.nome || usuario.nome;

    const inicial = nomeExibicao?.trim()
        .charAt(0)
        .toUpperCase() || 'L';

    return (
        <main className="perfil-pagina">

            {/* HERO COM IDENTIDADE LAMPIÃO GUIA */}

            <header className="perfil-hero">
                <div className="perfil-hero-conteudo">
                    <div className="perfil-hero-texto">
                        <span className="perfil-hero-etiqueta">
                            SEU ESPAÇO NO GUIA
                        </span>

                        <h1>Olá, {nomeExibicao}!</h1>

                        <p>
                            Suas contribuições e informações
                            em um só lugar.
                        </p>
                    </div>

                    <img
                        className="perfil-hero-raio"
                        src="/images/raio-lampiao-guia.png"
                        alt=""
                        aria-hidden="true"
                    />
                </div>

                <svg
                    className="perfil-hero-faixas"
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

            <div className="perfil-container">

                {mensagem && (
                    <p role="status" className="perfil-mensagem">
                        {mensagem}
                    </p>
                )}

                {carregando && (
                    <p className="perfil-mensagem">
                        Carregando suas informações...
                    </p>
                )}

                {erro && (
                    <p role="alert" className="perfil-erro">
                        {erro}
                    </p>
                )}

                {!carregando && !erro && dadosPerfil && (
                    <>
                        {/* CONTRIBUIÇÕES */}

                        <section className="perfil-contribuicoes">
                            <div className="perfil-secao-cabecalho">
                                <span className="perfil-etiqueta">
                                    01 / SUA PARTICIPAÇÃO
                                </span>

                                <h2>Minhas contribuições</h2>

                                <p>
                                    Acompanhe suas avaliações
                                    e os estabelecimentos sugeridos
                                    por você.
                                </p>
                            </div>

                            <div className="perfil-contribuicoes-grid">

                                <article className="perfil-contribuicao-card">
                                    <div className="perfil-contribuicao-ilustracao">
                                        <IconeAvaliacao />
                                    </div>

                                    <div className="perfil-contribuicao-texto">
                                        <h3>Minhas avaliações</h3>

                                        <p>
                                            Consulte suas experiências
                                            publicadas e acompanhe
                                            seus relatos no guia.
                                        </p>

                                        <span className="perfil-em-breve">
                                            Histórico em desenvolvimento
                                        </span>
                                    </div>
                                </article>

                                <article className="perfil-contribuicao-card">
                                    <div className="perfil-contribuicao-ilustracao">
                                        <IconeSugestao />
                                    </div>

                                    <div className="perfil-contribuicao-texto">
                                        <h3>Minhas sugestões</h3>

                                        <p>
                                            Acompanhe os estabelecimentos
                                            que você indicou para
                                            a comunidade.
                                        </p>

                                        <span className="perfil-em-breve">
                                            Acompanhamento em desenvolvimento
                                        </span>
                                    </div>
                                </article>

                            </div>

                            {/* AÇÕES RÁPIDAS */}

                            <nav
                                className="perfil-acoes-rapidas"
                                aria-label="Ações do Meu Espaço"
                            >
                                <div className="perfil-acoes-apresentacao">
                                    <span className="perfil-acoes-simbolo">
                                        ✦
                                    </span>

                                    <div>
                                        <strong>Continue participando</strong>
                                        <span>
                                            Explore e compartilhe experiências
                                        </span>
                                    </div>
                                </div>

                                <div className="perfil-acoes-links">
                                    <a
                                        href="#minha-conta"
                                        className="perfil-acao-conta"
                                        onClick={() => {
                                            setMensagem('');
                                            setEditando(true);
                                        }}
                                    >
                                        Editar perfil
                                    </a>

                                    <Link
                                        to="/servicos"
                                        className="perfil-acao-explorar"
                                    >
                                        Explorar estabelecimentos ↗
                                    </Link>

                                    <Link
                                        to="/sugerir"
                                        className="perfil-acao-sugerir"
                                    >
                                        + Sugerir um lugar
                                    </Link>
                                </div>
                            </nav>
                        </section>

                        {/* DADOS PESSOAIS */}

                        <section
                            className="perfil-conta"
                            id="minha-conta"
                        >
                            <div className="perfil-secao-cabecalho">
                                <span className="perfil-etiqueta">
                                    02 / INFORMAÇÕES PESSOAIS
                                </span>

                                <h2>Minha conta</h2>

                                <p>
                                    Consulte e atualize suas informações
                                    no Lampião Guia.
                                </p>
                            </div>

                            <div className="perfil-conta-cartao">

                                <div className="perfil-identidade">
                                    <div
                                        className="perfil-avatar"
                                        aria-hidden="true"
                                    >
                                        {inicial}
                                    </div>

                                    <div>
                                        <h3>{dadosPerfil.nome}</h3>

                                        <span>
                                            {dadosPerfil.perfil === 'admin'
                                                ? 'Conta de administrador'
                                                : 'Conta da comunidade'}
                                        </span>
                                    </div>
                                </div>

                                {!editando && (
                                    <>
                                        <div className="perfil-informacoes">
                                            <div className="perfil-campo">
                                                <strong>Nome</strong>
                                                <p>{dadosPerfil.nome}</p>
                                            </div>

                                            <div className="perfil-campo">
                                                <strong>E-mail</strong>
                                                <p>{dadosPerfil.email}</p>
                                            </div>

                                            {dadosPerfil.perfil === 'admin' && (
                                                <div className="perfil-campo">
                                                    <strong>Tipo de conta</strong>
                                                    <p>Administrador</p>
                                                </div>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            className="perfil-botao"
                                            onClick={() => {
                                                setMensagem('');
                                                setEditando(true);
                                            }}
                                        >
                                            Editar informações ↗
                                        </button>
                                    </>
                                )}

                                {editando && (
                                    <EditarPerfil
                                        perfil={dadosPerfil}
                                        onCancelar={() =>
                                            setEditando(false)
                                        }
                                        onSalvo={salvarPerfil}
                                    />
                                )}

                            </div>
                        </section>

                        {/* GERENCIAMENTO DE CONTA */}

                        <section className="perfil-exclusao">
                            <span className="perfil-etiqueta">
                                03 / GERENCIAMENTO
                            </span>

                            <h2>Gerenciar minha conta</h2>

                            <p>
                                Se não desejar mais participar
                                do Lampião Guia, você pode solicitar
                                a exclusão permanente da sua conta.
                            </p>

                            {!confirmandoExclusao && (
                                <button
                                    type="button"
                                    className="perfil-botao-excluir"
                                    onClick={() => {
                                        setMensagem('');
                                        setErroExclusao('');
                                        setConfirmandoExclusao(true);
                                    }}
                                >
                                    Excluir minha conta
                                </button>
                            )}

                            {confirmandoExclusao && (
                                <form
                                    className="perfil-confirmacao"
                                    onSubmit={excluirConta}
                                >
                                    <p>
                                        <strong>Atenção:</strong> esta
                                        operação é permanente e não
                                        poderá ser desfeita.
                                    </p>

                                    <p>
                                        Suas avaliações serão mantidas
                                        de forma desvinculada
                                        da sua conta.
                                    </p>

                                    <label htmlFor="confirmar-exclusao">
                                        Digite <strong>EXCLUIR</strong> para
                                        confirmar:
                                    </label>

                                    <input
                                        id="confirmar-exclusao"
                                        type="text"
                                        value={confirmacao}
                                        onChange={(evento) =>
                                            setConfirmacao(
                                                evento.target.value
                                            )
                                        }
                                        autoComplete="off"
                                        disabled={excluindo}
                                        required
                                    />

                                    {erroExclusao && (
                                        <p role="alert">
                                            {erroExclusao}
                                        </p>
                                    )}

                                    <div className="perfil-exclusao-acoes">
                                        <button
                                            type="submit"
                                            className="perfil-confirmar-exclusao"
                                            disabled={
                                                confirmacao !== 'EXCLUIR' ||
                                                excluindo
                                            }
                                        >
                                            {excluindo
                                                ? 'Excluindo...'
                                                : 'Confirmar exclusão'}
                                        </button>

                                        <button
                                            type="button"
                                            className="perfil-cancelar-exclusao"
                                            onClick={cancelarExclusao}
                                            disabled={excluindo}
                                        >
                                            Cancelar
                                        </button>
                                    </div>
                                </form>
                            )}
                        </section>
                    </>
                )}
            </div>
        </main>
    );
}

export default MeuPerfil;
