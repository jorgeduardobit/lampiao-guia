
import { Link } from 'react-router';
import './SeusDireitos.css';

function SeusDireitos() {
    return (
        <main className="direitos-pagina">
            <header className="direitos-hero">
                <div className="direitos-container">
                    <span className="direitos-etiqueta">
                        CONHEÇA SEUS DIREITOS
                    </span>

                    <h1>Seus direitos importam.</h1>

                    <p>
                        O respeito é um direito de todas as pessoas.
                        Saiba onde buscar ajuda e como denunciar
                        situações de discriminação e violência.
                    </p>
                </div>
            </header>

            <div className="direitos-container direitos-conteudo">
                <section className="direitos-introducao">
                    <span className="direitos-numero">
                        01 / CONHEÇA SEUS DIREITOS
                    </span>

                    <h2>Discriminação não é opinião.</h2>

                    <p>
                        No Brasil, a homofobia e a transfobia
                        são enquadradas nos crimes previstos
                        na Lei nº 7.716/1989, conforme decisão
                        do Supremo Tribunal Federal de 2019.
                    </p>

                    <p>
                        Se você sofreu ou presenciou uma situação
                        de violência ou discriminação, existem
                        canais oficiais para buscar ajuda.
                    </p>

                    <a
                        href="https://portal.stf.jus.br/textos/verTexto.asp?pagina=casos_notorios_2019&servico=jurisprudenciaPesquisaGeral"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="direitos-link"
                    >
                        Consulte a decisão do STF ↗
                    </a>
                </section>

                <section className="direitos-canais">
                    <span className="direitos-numero">
                        02 / ONDE BUSCAR AJUDA
                    </span>

                    <h2>Onde buscar ajuda e denunciar.</h2>

                    <div className="direitos-grade">
                        <article className="direitos-cartao">
                            <span className="direitos-cartao-etiqueta">
                                EMERGÊNCIA
                            </span>

                            <h3>190</h3>

                            <strong>Polícia Militar</strong>

                            <p>
                                Em caso de agressão, ameaça ou
                                perigo imediato, acione a polícia.
                            </p>

                            <a href="tel:190">
                                Ligar para 190 ↗
                            </a>
                        </article>

                        <article className="direitos-cartao">
                            <span className="direitos-cartao-etiqueta">
                                DIREITOS HUMANOS
                            </span>

                            <h3>100</h3>

                            <strong>Disque Direitos Humanos</strong>

                            <p>
                                Canal gratuito, disponível 24 horas
                                por dia, para denunciar violações
                                de direitos humanos, incluindo
                                LGBTQIAfobia. Aceita denúncias
                                anônimas.
                            </p>

                            <a href="tel:100">
                                Ligar para 100 ↗
                            </a>
                        </article>
                    </div>

                    <div className="direitos-orientacao">
                        <h3>Quer registrar uma ocorrência?</h3>

                        <p>
                            Você também pode procurar a Polícia
                            Civil para obter orientações sobre
                            o registro de um boletim de ocorrência.
                            A disponibilidade de canais digitais
                            depende do estado e do tipo de ocorrência.
                        </p>

                        <a
                            href="https://www.gov.br/pt-br/servicos/denunciar-violacao-de-direitos-humanos"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="direitos-link"
                        >
                            Conhecer os canais oficiais de denúncia ↗
                        </a>
                    </div>
                </section>

                <section className="direitos-cuidados">
                    <span className="direitos-numero">
                        03 / COMPARTILHE COM CUIDADO
                    </span>

                    <h2>Sua história merece respeito.</h2>

                    <p>
                        Ao publicar uma avaliação, compartilhe
                        sua experiência sem expor informações
                        pessoais suas ou de outras pessoas,
                        como endereços residenciais, telefones
                        ou documentos.
                    </p>

                    <p>
                        Uma avaliação publicada no Lampião Guia
                        não substitui o registro de uma denúncia
                        nos órgãos competentes.
                    </p>
                </section>

                <aside className="direitos-aviso">
                    <span aria-hidden="true">✳</span>

                    <h2>O papel do Lampião Guia.</h2>

                    <p>
                        O Lampião Guia é uma plataforma colaborativa
                        de avaliações. Não oferece atendimento
                        emergencial, investigação policial ou
                        aconselhamento jurídico individualizado.
                    </p>

                    <Link to="/servicos">
                        Voltar aos estabelecimentos
                    </Link>
                </aside>
            </div>
        </main>
    );
}

export default SeusDireitos;
