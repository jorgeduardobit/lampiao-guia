import { API_BASE_URL } from '../config/api';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import './MinhasAvaliacoes.css';

const rotulosDeStatus = {
    pendente: 'Aguardando moderação',
    aprovado: 'Aprovada',
    rejeitado: 'Rejeitada',
    arquivado: 'Arquivada'
};

export default function MinhasSugestoes({ token, ilustracao }) {
    const [sugestoes, setSugestoes] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    useEffect(() => {
        if (!token) {
            setErro('Faça login para consultar suas sugestões.');
            setCarregando(false);
            return;
        }

        const controller = new AbortController();

        async function carregarSugestoes() {
            setCarregando(true);
            setErro('');

            try {
                const resposta = await fetch(
                    `${API_BASE_URL}/servicos/minhas-sugestoes`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                        signal: controller.signal
                    }
                );

                if (resposta.status === 401) {
                    setErro('Sua sessão expirou. Faça login novamente.');
                    return;
                }

                if (!resposta.ok) {
                    throw new Error('Falha ao consultar sugestões');
                }

                const dados = await resposta.json();
                if (!controller.signal.aborted) {
                    setSugestoes(dados);
                }
            } catch {
                if (!controller.signal.aborted) {
                    setErro('Não foi possível carregar suas sugestões.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            }
        }

        carregarSugestoes();
        return () => controller.abort();
    }, [token]);

    const quantidade = sugestoes.length;

    return (
        <>
            <article className="perfil-contribuicao-card">
                <div className="perfil-contribuicao-ilustracao">
                    {ilustracao}
                </div>

                <div className="perfil-contribuicao-texto">
                    <h3>Minhas sugestões</h3>

                    {carregando && <p>Consultando suas sugestões...</p>}
                    {erro && <p role="alert">{erro}</p>}

                    {!carregando && !erro && (
                        <>
                            <div className="minhas-avaliacoes-contador">
                                <strong>{quantidade}</strong>
                                <span>
                                    {quantidade === 1
                                        ? 'sugestão enviada'
                                        : 'sugestões enviadas'}
                                </span>
                            </div>

                            <a
                                href="#historico-sugestoes"
                                className="minhas-avaliacoes-atalho"
                            >
                                Ver meu histórico ↗
                            </a>
                        </>
                    )}
                </div>
            </article>

            {!carregando && !erro && (
                <section
                    id="historico-sugestoes"
                    className="minhas-avaliacoes-historico"
                    aria-labelledby="titulo-historico-sugestoes"
                >
                    <div className="minhas-avaliacoes-cabecalho">
                        <h3 id="titulo-historico-sugestoes">
                            Histórico de sugestões
                        </h3>
                    </div>

                    {quantidade === 0 ? (
                        <div className="minhas-avaliacoes-vazio">
                            <div>
                                <p>Você ainda não enviou nenhuma sugestão.</p>
                                <Link to="/sugerir">Sugerir um estabelecimento ↗</Link>
                            </div>
                        </div>
                    ) : (
                        <div className="minhas-avaliacoes-lista">
                            {sugestoes.map((sugestao) => (
                                <article
                                    className="minhas-avaliacoes-item"
                                    key={sugestao.id}
                                >
                                    <div className="minhas-avaliacoes-item-topo">
                                        <div>
                                            <span className="minhas-avaliacoes-categoria">
                                                {sugestao.categoria}
                                            </span>
                                            <h4>{sugestao.nome}</h4>
                                        </div>

                                        {sugestao.dataCriacao && (
                                            <time dateTime={sugestao.dataCriacao}>
                                                {new Date(sugestao.dataCriacao)
                                                    .toLocaleDateString('pt-BR')}
                                            </time>
                                        )}
                                    </div>

                                    <p>{[sugestao.cidade, sugestao.estado]
                                        .filter(Boolean).join(' – ')}</p>

                                    <div>
                                        <span className="minhas-avaliacoes-anonimato">
                                            {rotulosDeStatus[sugestao.status]
                                                ?? 'Status indisponível'}
                                        </span>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            )}
        </>
    );
}