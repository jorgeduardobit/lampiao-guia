import { API_BASE_URL } from '../config/api';

import { useState } from 'react';
import { Link, useLocation } from 'react-router';

import './Login.css';

function Login({ usuario, onLogin, onLogout }) {
    const location = useLocation();

    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [enviando, setEnviando] = useState(false);

    const cadastroConcluido =
        location.state?.cadastroConcluido === true;

    async function entrar(evento) {
        evento.preventDefault();

        setErro('');
        setEnviando(true);

        try {
            const resposta = await fetch(
                `${API_BASE_URL}/auth/login`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        email: email.trim(),
                        senha
                    })
                }
            );

            if (resposta.status === 401) {
                setErro('E-mail ou senha inválidos.');
                return;
            }

            if (!resposta.ok) {
                throw new Error('Erro ao realizar login.');
            }

            const dados = await resposta.json();

            const usuarioLogado = {
                id: dados.id,
                nome: dados.nome,
                perfil: dados.perfil,
                token: dados.token
            };

            onLogin(usuarioLogado);
            setSenha('');

        } catch {
            setErro(
                'Não foi possível realizar o login. Tente novamente.'
            );
        } finally {
            setEnviando(false);
        }
    }

    function sair() {
        onLogout();
        setEmail('');
        setSenha('');
        setErro('');
    }

    return (
        <main className="login-pagina">

            <div className="login-layout">

                {/* PAINEL EDITORIAL */}

                <aside className="login-painel">
                    <div className="login-painel-conteudo">

                        <span className="login-painel-etiqueta">
                            ✳ O GUIA DA COMUNIDADE
                        </span>

                        <h2>
                            Um lugar para compartilhar
                            experiências.
                        </h2>

                        <p>
                            Um guia feito pela comunidade,
                            para a comunidade.
                        </p>

                        <img
                            className="login-painel-ilustracao"
                            src="/images/lampiao-ilustracao.png"
                            alt=""
                            aria-hidden="true"
                        />

                    </div>

                    <div
                        className="login-painel-faixa"
                        aria-hidden="true"
                    />
                </aside>

                {/* ÁREA DO LOGIN */}

                <section className="login-area">

                    <div className="login-container">

                        <span className="login-etiqueta">
                            SUA CONTA NO LAMPIÃO GUIA
                        </span>

                        {usuario ? (
                            <>
                                <div
                                    className="login-simbolo"
                                    aria-hidden="true"
                                >
                                    ✳
                                </div>

                                <h1>
                                    Olá, {usuario.nome}!
                                </h1>

                                <p className="login-descricao">
                                    Você já está conectado ao
                                    Lampião Guia. Continue
                                    explorando estabelecimentos
                                    e experiências da comunidade.
                                </p>

                                <div className="login-acoes">

                                    <Link
                                        to="/servicos"
                                        className="login-link-explorar"
                                    >
                                        Explorar estabelecimentos ↗
                                    </Link>

                                    <button
                                        type="button"
                                        className="login-botao-sair"
                                        onClick={sair}
                                    >
                                        Sair da conta
                                    </button>

                                </div>
                            </>
                        ) : (
                            <>
                                <h1>Boas-vindas de volta!</h1>

                                <p className="login-descricao">
                                    Entre na sua conta para
                                    compartilhar suas experiências
                                    e participar do guia.
                                </p>

                                {cadastroConcluido && (
                                    <p
                                        role="status"
                                        className="login-sucesso"
                                    >
                                        Conta criada com sucesso!
                                        Entre para continuar.
                                    </p>
                                )}

                                <form onSubmit={entrar}>

                                    <div className="login-campo">
                                        <label htmlFor="login-email">
                                            E-mail
                                        </label>

                                        <input
                                            id="login-email"
                                            type="email"
                                            placeholder="seuemail@exemplo.com"
                                            value={email}
                                            onChange={(evento) =>
                                                setEmail(
                                                    evento.target.value
                                                )
                                            }
                                            autoComplete="email"
                                            required
                                        />
                                    </div>

                                    <div className="login-campo">
                                        <label htmlFor="login-senha">
                                            Senha
                                        </label>

                                        <input
                                            id="login-senha"
                                            type="password"
                                            placeholder="Digite sua senha"
                                            value={senha}
                                            onChange={(evento) =>
                                                setSenha(
                                                    evento.target.value
                                                )
                                            }
                                            autoComplete="current-password"
                                            required
                                        />
                                    </div>

                                    {erro && (
                                        <p
                                            role="alert"
                                            className="login-erro"
                                        >
                                            {erro}
                                        </p>
                                    )}

                                    <button
                                        type="submit"
                                        className="login-botao-entrar"
                                        disabled={enviando}
                                    >
                                        {enviando
                                            ? 'Entrando...'
                                            : 'Entrar na minha conta'}
                                    </button>

                                </form>

                                <div className="login-cadastro-convite">
                                    <p>Ainda não tem uma conta?</p>

                                    <Link to="/cadastro">
                                        Faça parte do Lampião Guia ↗
                                    </Link>
                                </div>
                            </>
                        )}

                    </div>

                </section>

            </div>

        </main>
    );
}

export default Login;
