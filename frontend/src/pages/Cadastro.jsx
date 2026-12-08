import { API_BASE_URL } from '../config/api';

import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import './Cadastro.css';

function Cadastro() {
    const navigate = useNavigate();

    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');

    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState('');

    async function cadastrarUsuario(evento) {
        evento.preventDefault();

        if (enviando) return;

        setErro('');
        setEnviando(true);

        try {
            const resposta = await fetch(
                `${API_BASE_URL}/usuarios`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        nome: nome.trim(),
                        email: email.trim(),
                        senha
                    })
                }
            );

            if (resposta.status === 409) {
                setErro('Já existe uma conta com este e-mail.');
                return;
            }

            if (!resposta.ok) {
                throw new Error('Falha ao cadastrar usuário.');
            }

            navigate('/login', {
                replace: true,
                state: {
                    cadastroConcluido: true
                }
            });

        } catch {
            setErro(
                'Não foi possível realizar o cadastro. ' +
                'Tente novamente.'
            );
        } finally {
            setEnviando(false);
        }
    }

    return (
        <main className="cadastro-pagina">

            <div className="cadastro-layout">

                {/* PAINEL EDITORIAL */}

                <aside className="cadastro-painel">
                    <div className="cadastro-painel-conteudo">

                        <span className="cadastro-painel-etiqueta">
                            ✳ FAÇA PARTE DO GUIA
                        </span>

                        <h2>
                            Sua experiência também faz
                            parte dessa história.
                        </h2>

                        <p>
                            Um guia feito pela comunidade,
                            para a comunidade.
                        </p>

                        <img
                            className="cadastro-painel-ilustracao"
                            src="/images/lampiao-ilustracao.png"
                            alt=""
                            aria-hidden="true"
                        />

                    </div>

                    <div
                        className="cadastro-painel-faixa"
                        aria-hidden="true"
                    />
                </aside>

                {/* ÁREA DE CADASTRO */}

                <section className="cadastro-area">

                    <div className="cadastro-container">

                        <span className="cadastro-etiqueta">
                            SUA CONTA NO LAMPIÃO GUIA
                        </span>

                        <h1>Faça parte do Lampião Guia</h1>

                        <p className="cadastro-descricao">
                            Crie sua conta para compartilhar
                            experiências, avaliar estabelecimentos
                            e contribuir com a comunidade.
                        </p>

                        <form onSubmit={cadastrarUsuario}>

                            <div className="cadastro-campo">
                                <label htmlFor="cadastro-nome">
                                    Nome
                                </label>

                                <input
                                    id="cadastro-nome"
                                    type="text"
                                    placeholder="Como deseja ser chamado?"
                                    value={nome}
                                    onChange={(evento) =>
                                        setNome(evento.target.value)
                                    }
                                    maxLength={100}
                                    autoComplete="name"
                                    required
                                />
                            </div>

                            <div className="cadastro-campo">
                                <label htmlFor="cadastro-email">
                                    E-mail
                                </label>

                                <input
                                    id="cadastro-email"
                                    type="email"
                                    placeholder="seuemail@exemplo.com"
                                    value={email}
                                    onChange={(evento) =>
                                        setEmail(evento.target.value)
                                    }
                                    maxLength={150}
                                    autoComplete="email"
                                    required
                                />
                            </div>

                            <div className="cadastro-campo">
                                <label htmlFor="cadastro-senha">
                                    Senha
                                </label>

                                <input
                                    id="cadastro-senha"
                                    type="password"
                                    placeholder="Crie uma senha"
                                    value={senha}
                                    onChange={(evento) =>
                                        setSenha(evento.target.value)
                                    }
                                    minLength={8}
                                    autoComplete="new-password"
                                    aria-describedby="cadastro-senha-ajuda"
                                    required
                                />

                                <span
                                    id="cadastro-senha-ajuda"
                                    className="cadastro-campo-ajuda"
                                >
                                    Use pelo menos 8 caracteres.
                                </span>
                            </div>

                            {erro && (
                                <p
                                    role="alert"
                                    className="cadastro-erro"
                                >
                                    {erro}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="cadastro-botao"
                                disabled={enviando}
                            >
                                {enviando
                                    ? 'Criando conta...'
                                    : 'Criar minha conta'}
                            </button>

                        </form>

                        <div className="cadastro-login-convite">
                            <p>Já faz parte do Lampião Guia?</p>

                            <Link to="/login">
                                Entre na sua conta ↗
                            </Link>
                        </div>

                    </div>

                </section>

            </div>

        </main>
    );
}

export default Cadastro;
