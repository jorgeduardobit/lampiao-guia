import { API_BASE_URL } from '../config/api';

import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import BarraBusca from '../components/BarraBusca';
import ServicoCard from '../components/ServicoCard';

import './Home.css';

const API = API_BASE_URL;

const MINIMO_AVALIACOES = 2;
const LIMITE_DESTAQUES = 3;

function formatarNota(nota) {
    return Number(nota).toLocaleString('pt-BR', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1
    });
}

function Home() {
    const [buscaAplicada, setBuscaAplicada] = useState('');

    const [destaques, setDestaques] = useState([]);
    const [carregandoDestaques, setCarregandoDestaques] =
        useState(true);
    const [erroDestaques, setErroDestaques] = useState('');

    const [resultadosBusca, setResultadosBusca] = useState([]);
    const [carregandoBusca, setCarregandoBusca] = useState(false);
    const [erroBusca, setErroBusca] = useState('');

    // Consulta os estabelecimentos e suas médias reais.
    useEffect(() => {
        const controller = new AbortController();

        async function carregarDestaques() {
            setCarregandoDestaques(true);
            setErroDestaques('');

            try {
                const resposta = await fetch(
                    `${API}/servicos`,
                    { signal: controller.signal }
                );

                if (!resposta.ok) {
                    throw new Error(
                        'Não foi possível consultar os estabelecimentos.'
                    );
                }

                const servicos = await resposta.json();

                // Para o MVP, consultamos a média de cada serviço.
                const consultas = await Promise.allSettled(
                    servicos.map(async (servico) => {
                        const respostaMedia = await fetch(
                            `${API}/servicos/${servico.id}/avaliacoes/media`,
                            { signal: controller.signal }
                        );

                        if (!respostaMedia.ok) {
                            throw new Error(
                                'Não foi possível consultar a média.'
                            );
                        }

                        const media = await respostaMedia.json();

                        return {
                            ...servico,
                            totalAvaliacoes: media.totalAvaliacoes,
                            mediaGeral: media.mediaGeral
                        };
                    })
                );

                if (controller.signal.aborted) return;

                const avaliados = consultas
                    .filter(
                        (resultado) =>
                            resultado.status === 'fulfilled'
                    )
                    .map((resultado) => resultado.value);

                const ranking = avaliados
                    .filter(
                        (servico) =>
                            servico.totalAvaliacoes >=
                                MINIMO_AVALIACOES &&
                            servico.mediaGeral != null &&
                            Number.isFinite(
                                Number(servico.mediaGeral)
                            )
                    )
                    .sort((a, b) => {
                        const diferencaMedia =
                            b.mediaGeral - a.mediaGeral;

                        if (diferencaMedia !== 0) {
                            return diferencaMedia;
                        }

                        const diferencaQuantidade =
                            b.totalAvaliacoes -
                            a.totalAvaliacoes;

                        if (diferencaQuantidade !== 0) {
                            return diferencaQuantidade;
                        }

                        return a.nome.localeCompare(
                            b.nome,
                            'pt-BR'
                        );
                    })
                    .slice(0, LIMITE_DESTAQUES);

                setDestaques(ranking);

                const houveFalhas = consultas.some(
                    (resultado) =>
                        resultado.status === 'rejected'
                );

                if (houveFalhas) {
                    setErroDestaques(
                        'Algumas avaliações não puderam ser ' +
                        'consultadas. Os destaques podem estar ' +
                        'incompletos.'
                    );
                }

            } catch (falha) {
                if (falha.name !== 'AbortError') {
                    setErroDestaques(
                        'Não foi possível carregar os ' +
                        'destaques da comunidade.'
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCarregandoDestaques(false);
                }
            }
        }

        carregarDestaques();

        return () => controller.abort();
    }, []);

    // Pesquisa por nome somente quando houver busca aplicada.
    useEffect(() => {
        if (!buscaAplicada) {
            setResultadosBusca([]);
            setCarregandoBusca(false);
            setErroBusca('');
            return;
        }

        const controller = new AbortController();

        async function pesquisarServicos() {
            setCarregandoBusca(true);
            setErroBusca('');
            setResultadosBusca([]);

            try {
                const parametros = new URLSearchParams({
                    nome: buscaAplicada
                });

                const resposta = await fetch(
                    `${API}/servicos?${parametros.toString()}`,
                    { signal: controller.signal }
                );

                if (!resposta.ok) {
                    throw new Error('Erro ao pesquisar.');
                }

                const dados = await resposta.json();

                if (!controller.signal.aborted) {
                    setResultadosBusca(dados);
                }

            } catch (falha) {
                if (falha.name !== 'AbortError') {
                    setErroBusca(
                        'Não foi possível realizar a pesquisa.'
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCarregandoBusca(false);
                }
            }
        }

        pesquisarServicos();

        return () => controller.abort();
    }, [buscaAplicada]);

    function buscar(termo) {
        setBuscaAplicada(termo.trim());
    }

    function limparBusca() {
        setBuscaAplicada('');
    }

    return (
        <main className="home">

            {/* HERO ORIGINAL */}

            <section className="home-hero">
                <div className="home-coluna-texto">

                    <img
                        className="home-logo-imagem"
                        src="/images/logo-lampiao-guia.png"
                        alt="Lampião Guia"
                    />

                    <p className="home-slogan">
                        Informação, respeito e comunidade.
                    </p>

                    <p className="home-descricao">
                        Portal colaborativo de avaliações de
                        estabelecimentos e serviços pela
                        comunidade LGBTQIA+.
                    </p>

                    <BarraBusca
                        onBuscar={buscar}
                        termoInicial={buscaAplicada}
                    />

                    <div className="home-hero-acoes">
                        <Link
                            to="/servicos"
                            className="home-botao-principal"
                        >
                            Explorar estabelecimentos
                            <span aria-hidden="true"> ↗</span>
                        </Link>

                        <Link
                            to="/sugerir"
                            className="home-botao-secundario"
                        >
                            Sugerir um lugar
                        </Link>
                    </div>

                </div>

                <div className="home-coluna-ilustracao">
                    <img
                        className="home-lampiao"
                        src="/images/lampiao-ilustracao.png"
                        alt=""
                        aria-hidden="true"
                    />
                </div>

                <svg
                    className="home-faixas"
                    viewBox="0 0 1440 220"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    fill="none"
                    strokeWidth="22"
                >
                    <defs>
                        <path
                            id="curva-faixa"
                            d="M -40 70 C 180 20, 420 170, 720 120 S 1120 40, 1480 110"
                        />
                    </defs>

                    <use
                        href="#curva-faixa"
                        stroke="#E84B3A"
                        transform="translate(0,-44)"
                    />
                    <use
                        href="#curva-faixa"
                        stroke="#F47A20"
                        transform="translate(0,-22)"
                    />
                    <use
                        href="#curva-faixa"
                        stroke="#F5C443"
                        transform="translate(0,0)"
                    />
                    <use
                        href="#curva-faixa"
                        stroke="#3D8A56"
                        transform="translate(0,22)"
                    />
                    <use
                        href="#curva-faixa"
                        stroke="#2E80C6"
                        transform="translate(0,44)"
                    />
                    <use
                        href="#curva-faixa"
                        stroke="#7D2B8C"
                        transform="translate(0,66)"
                    />

                    <path
                        d="M -40 146 C 180 96, 420 246, 720 196 S 1120 116, 1480 186 L 1480 260 L -40 260 Z"
                        fill="#F3E9D2"
                    />
                </svg>
            </section>

            {/* RESULTADOS DA BUSCA OU DESTAQUES */}

            <section className="home-destaques">

                {buscaAplicada ? (
                    <>
                        <div className="home-secao-cabecalho">
                            <div>
                                <span className="home-secao-etiqueta">
                                    PESQUISA NO GUIA
                                </span>

                                <h2>Resultados da busca</h2>

                                <p>
                                    Estabelecimentos encontrados para
                                    {' '}“{buscaAplicada}”.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="home-limpar-busca"
                                onClick={limparBusca}
                            >
                                Limpar busca
                            </button>
                        </div>

                        {carregandoBusca && (
                            <p className="home-mensagem">
                                Pesquisando estabelecimentos...
                            </p>
                        )}

                        {erroBusca && (
                            <p
                                className="home-mensagem home-erro"
                                role="alert"
                            >
                                {erroBusca}
                            </p>
                        )}

                        {!carregandoBusca &&
                            !erroBusca &&
                            resultadosBusca.length === 0 && (

                            <div className="home-estado-vazio">
                                <span aria-hidden="true">✳</span>

                                <div>
                                    <h3>Nenhum resultado encontrado</h3>

                                    <p>
                                        Experimente outro nome ou
                                        explore o catálogo completo.
                                    </p>

                                    <Link to="/servicos">
                                        Explorar estabelecimentos ↗
                                    </Link>
                                </div>
                            </div>
                        )}

                        {!carregandoBusca &&
                            !erroBusca &&
                            resultadosBusca.length > 0 && (

                            <div className="home-resultados-lista">
                                {resultadosBusca.map((servico) => (
                                    <ServicoCard
                                        key={servico.id}
                                        servico={servico}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                ) : (
                    <>
                        <div className="home-secao-cabecalho">
                            <div>
                                <span className="home-secao-etiqueta">
                                    01 / DESTAQUES DO GUIA
                                </span>

                                <h2>Mais bem avaliados</h2>

                                <p>
                                    Conheça os estabelecimentos
                                    com as melhores médias nas
                                    avaliações da comunidade.
                                </p>
                            </div>

                            <Link
                                to="/servicos"
                                className="home-link-catalogo"
                            >
                                Ver catálogo completo ↗
                            </Link>
                        </div>

                        {carregandoDestaques && (
                            <p className="home-mensagem">
                                Consultando avaliações da
                                comunidade...
                            </p>
                        )}

                        {erroDestaques && (
                            <p
                                className="home-mensagem home-erro"
                                role="status"
                            >
                                {erroDestaques}
                            </p>
                        )}

                        {!carregandoDestaques &&
                            destaques.length === 0 && (

                            <div className="home-estado-vazio">
                                <span aria-hidden="true">✳</span>

                                <div>
                                    <h3>
                                        Os destaques estão sendo
                                        construídos
                                    </h3>

                                    <p>
                                        Para aparecer nesta seção,
                                        um estabelecimento precisa
                                        ter pelo menos duas avaliações.
                                    </p>

                                    <Link to="/servicos">
                                        Explorar estabelecimentos ↗
                                    </Link>
                                </div>
                            </div>
                        )}

                        {!carregandoDestaques &&
                            destaques.length > 0 && (

                            <div className="home-destaques-grid">
                                {destaques.map((servico, indice) => (
                                    <Link
                                        to={`/servicos/${servico.id}`}
                                        className="home-destaque-card"
                                        key={servico.id}
                                    >
                                        <div className="home-destaque-topo">
                                            <span className="home-destaque-numero">
                                                {String(indice + 1)
                                                    .padStart(2, '0')}
                                            </span>

                                            <span
                                                className="home-destaque-ornamento"
                                                aria-hidden="true"
                                            >
                                                ✳
                                            </span>
                                        </div>

                                        <h3>{servico.nome}</h3>

                                        <p className="home-destaque-local">
                                            {servico.categoria}
                                            {' · '}
                                            {servico.cidade},
                                            {' '}
                                            {servico.estado}
                                        </p>

                                        <div className="home-destaque-nota">
                                            <strong>
                                                {formatarNota(
                                                    servico.mediaGeral
                                                )}
                                            </strong>

                                            <div>
                                                <span
                                                    className="home-destaque-estrelas"
                                                    aria-hidden="true"
                                                >
                                                    ★
                                                </span>

                                                <span>
                                                    Média de 5
                                                </span>
                                            </div>
                                        </div>

                                        <div className="home-destaque-rodape">
                                            <span>
                                                {servico.totalAvaliacoes}
                                                {' '}
                                                {servico.totalAvaliacoes === 1
                                                    ? 'avaliação'
                                                    : 'avaliações'}
                                            </span>

                                            <span aria-hidden="true">
                                                ↗
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}

                        <p className="home-criterio-ranking">
                            Destaques ordenados pela média geral,
                            considerando estabelecimentos com
                            pelo menos duas avaliações.
                            Em caso de empate, a quantidade de
                            avaliações é utilizada como critério.
                        </p>
                    </>
                )}

            </section>

            {/* CONVITE PARA PARTICIPAÇÃO */}

            <section className="home-participe">
                <div className="home-participe-conteudo">
                    <div>
                        <span className="home-secao-etiqueta">
                            02 / PARTICIPE DO GUIA
                        </span>

                        <h2>
                            Conhece um lugar que deveria estar
                            aqui?
                        </h2>

                        <p>
                            Sugira um estabelecimento para
                            que outras pessoas possam conhecê-lo
                            e compartilhar suas experiências.
                        </p>

                        <Link
                            to="/sugerir"
                            className="home-botao-principal"
                        >
                            Sugerir um estabelecimento ↗
                        </Link>
                    </div>

                    <span
                        className="home-participe-ornamento"
                        aria-hidden="true"
                    >
                        ✳
                    </span>
                </div>
            </section>

            {/* CONVITE PARA EXPLORAR */}

            <section className="home-explorar">
                <div>
                    <span className="home-secao-etiqueta">
                        03 / DESCUBRA MAIS
                    </span>

                    <h2>O guia tem muito mais para explorar.</h2>

                    <p>
                        Pesquise estabelecimentos por nome ou
                        categoria e conheça as experiências
                        compartilhadas pela comunidade.
                    </p>
                </div>

                <Link
                    to="/servicos"
                    className="home-link-explorar"
                >
                    Explorar o catálogo
                    <span aria-hidden="true"> ↗</span>
                </Link>
            </section>

        </main>
    );
}

export default Home;
