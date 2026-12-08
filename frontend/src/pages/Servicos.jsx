import { API_BASE_URL } from '../config/api';

import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import BarraBusca from '../components/BarraBusca';
import ServicoCard from '../components/ServicoCard';
import { CATEGORIAS_SERVICO } from '../constants/categorias';

import './Servicos.css';

const categoriasDestaque = [
    'Beleza e estética',
    'Alimentação e bebidas',
    'Serviços jurídicos e cartoriais',
    'Lazer e entretenimento',
    'Educação e cursos'
];

function Servicos() {
    const [servicos, setServicos] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    const [buscaAplicada, setBuscaAplicada] = useState('');
    const [categoria, setCategoria] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        setCarregando(true);
        setErro('');

        const parametros = new URLSearchParams();

        if (buscaAplicada) {
            parametros.set('nome', buscaAplicada);
        }

        if (categoria) {
            parametros.set('categoria', categoria);
        }

        const consulta = parametros.toString();

        const url = consulta
            ? `${API_BASE_URL}/servicos?${consulta}`
            : `${API_BASE_URL}/servicos`;

        fetch(url, { signal: controller.signal })
            .then((resposta) => {
                if (!resposta.ok) {
                    throw new Error('Erro ao buscar estabelecimentos.');
                }

                return resposta.json();
            })
            .then((dados) => {
                if (!controller.signal.aborted) {
                    setServicos(dados);
                }
            })
            .catch((falha) => {
                if (falha.name !== 'AbortError') {
                    setErro(
                        'Não foi possível carregar os estabelecimentos.'
                    );
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            });

        return () => controller.abort();
    }, [buscaAplicada, categoria]);

    function limparFiltros() {
        setBuscaAplicada('');
        setCategoria('');
    }

    const possuiFiltros = Boolean(buscaAplicada || categoria);

    return (
        <main className="servicos-pagina">

            {/* HERO DO CATÁLOGO */}

            <header className="servicos-cabecalho">

                <div className="servicos-cabecalho-conteudo">

                    <div className="servicos-cabecalho-texto">
                        <span className="servicos-etiqueta">
                            ✳ O GUIA DA COMUNIDADE
                        </span>

                        <h1>Explore os serviços</h1>

                        <p>
                            Encontre estabelecimentos e conheça
                            experiências compartilhadas pela
                            comunidade LGBTQIA+.
                        </p>
                    </div>

                    <div
                        className="servicos-cabecalho-ilustracao"
                        aria-hidden="true"
                    >
                        <img
                            src="/images/lampiao-ilustracao.png"
                            alt=""
                        />
                    </div>
                </div>

                <svg
                    className="servicos-cabecalho-faixas"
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

            {/* CATÁLOGO */}

            <div className="servicos-container">

                {/* BUSCA E FILTROS */}

                <section
                    className="servicos-busca"
                    aria-label="Pesquisar estabelecimentos"
                >
                    <div className="servicos-busca-linha">

                        <div className="servicos-busca-nome">
                            <span className="servicos-campo-titulo">
                                BUSCAR ESTABELECIMENTO
                            </span>

                            <BarraBusca
                                onBuscar={setBuscaAplicada}
                                termoInicial={buscaAplicada}
                            />
                        </div>

                        <div className="servicos-filtro-categoria">
                            <label htmlFor="filtro-categoria">
                                CATEGORIA
                            </label>

                            <select
                                id="filtro-categoria"
                                value={categoria}
                                onChange={(evento) =>
                                    setCategoria(evento.target.value)
                                }
                            >
                                <option value="">
                                    Todas as categorias
                                </option>

                                {CATEGORIAS_SERVICO.map((opcao) => (
                                    <option key={opcao} value={opcao}>
                                        {opcao}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <Link
                            to="/sugerir"
                            className="servicos-sugerir"
                        >
                            <span aria-hidden="true">＋</span>
                            Sugerir um lugar
                        </Link>

                    </div>

                    {/* CATEGORIAS RÁPIDAS */}

                    <div className="servicos-categorias-rapidas">

                        <span className="servicos-categorias-legenda">
                            CATEGORIAS
                            <br />
                            EM DESTAQUE
                        </span>

                        <div className="servicos-categorias-opcoes">
                            <button
                                type="button"
                                className={`servicos-categoria-chip ${
                                    categoria === '' ? 'ativo' : ''
                                }`}
                                onClick={() => setCategoria('')}
                                aria-pressed={categoria === ''}
                            >
                                Todas
                            </button>

                            {categoriasDestaque.map((opcao) => (
                                <button
                                    type="button"
                                    key={opcao}
                                    className={`servicos-categoria-chip ${
                                        categoria === opcao ? 'ativo' : ''
                                    }`}
                                    onClick={() => setCategoria(opcao)}
                                    aria-pressed={categoria === opcao}
                                >
                                    {opcao}
                                </button>
                            ))}
                        </div>
                    </div>

                    {possuiFiltros && (
                        <div className="servicos-filtros-ativos">

                            <span>
                                {buscaAplicada && (
                                    <>
                                        Busca: <strong>{buscaAplicada}</strong>
                                    </>
                                )}

                                {buscaAplicada && categoria && ' · '}

                                {categoria && (
                                    <>
                                        Categoria: <strong>{categoria}</strong>
                                    </>
                                )}
                            </span>

                            <button
                                type="button"
                                className="servicos-limpar"
                                onClick={limparFiltros}
                            >
                                Limpar filtros ×
                            </button>
                        </div>
                    )}

                </section>

                {/* RESULTADOS */}

                <section className="servicos-resultados">

                    <div className="servicos-resultados-cabecalho">
                        <div className="servicos-resultados-titulo">

                            <span
                                className="servicos-resultados-ornamento"
                                aria-hidden="true"
                            >
                                ✳
                            </span>

                            <div>
                                <span className="servicos-resultados-etiqueta">
                                    CATÁLOGO DE ESTABELECIMENTOS
                                </span>

                                <h2>Estabelecimentos</h2>

                                {!carregando && !erro && (
                                    <p>
                                        {servicos.length === 1
                                            ? '1 estabelecimento encontrado'
                                            : `${servicos.length} estabelecimentos encontrados`}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {carregando && (
                        <p className="servicos-mensagem">
                            Carregando estabelecimentos...
                        </p>
                    )}

                    {erro && (
                        <p
                            className="servicos-mensagem servicos-erro"
                            role="alert"
                        >
                            {erro}
                        </p>
                    )}

                    {!carregando && !erro && servicos.length === 0 && (
                        <div className="servicos-vazio">
                            <span aria-hidden="true">✳</span>

                            <div>
                                <h3>Nenhum estabelecimento encontrado</h3>

                                <p>
                                    {possuiFiltros
                                        ? 'Experimente buscar outro nome ou selecionar uma categoria diferente.'
                                        : 'Ainda não há estabelecimentos aprovados no guia.'}
                                </p>

                                {possuiFiltros && (
                                    <button
                                        type="button"
                                        onClick={limparFiltros}
                                    >
                                        Ver todos os estabelecimentos
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {!carregando && !erro && servicos.length > 0 && (
                        <div className="servicos-lista">
                            {servicos.map((servico) => (
                                <ServicoCard
                                    key={servico.id}
                                    servico={servico}
                                />
                            ))}
                        </div>
                    )}

                </section>

            </div>
        </main>
    );
}

export default Servicos;
