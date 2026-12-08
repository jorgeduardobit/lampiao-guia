import { API_BASE_URL } from '../config/api';
import { useState } from 'react';
import { Link } from 'react-router';
import { CATEGORIAS_SERVICO } from '../constants/categorias';
import './SugerirServico.css';

const dadosIniciais = {
    nome: '',
    categoria: '',
    cidade: '',
    estado: '',
    endereco: '',
    descricao: ''
};

const coresDasFaixas = [
    '#E84B3A',
    '#F47A20',
    '#F5C443',
    '#3D8A56',
    '#2E80C6',
    '#7D2B8C'
];

function CabecalhoSugestao() {
    return (
        <header className="sugestao-abertura">
            <div className="sugestao-abertura-conteudo">
                <div>
                    <h1>Sugira um estabelecimento</h1>

                    <p>
                        Conhece um lugar que deveria fazer parte do Lampião Guia?
                        Compartilhe sua indicação com a comunidade.
                    </p>
                </div>

                <img src="/images/raio-lampiao-guia.png" alt="" />
            </div>

            <svg
                className="sugestao-faixas"
                viewBox="0 0 1440 100"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                {coresDasFaixas.map((cor, indice) => (
                    <path
                        key={cor}
                        d="M-20 26 C240 -12 500 55 740 30 S1210 4 1460 31"
                        transform={`translate(0 ${indice * 8})`}
                        fill="none"
                        stroke={cor}
                        strokeWidth="8"
                    />
                ))}
            </svg>
        </header>
    );
}

function SugerirServico({ usuario }) {
    const [dados, setDados] = useState(dadosIniciais);
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState('');
    const [sucesso, setSucesso] = useState('');

    function alterarCampo(evento) {
        const { name, value } = evento.target;

        setDados((anteriores) => ({
            ...anteriores,
            [name]: name === 'estado' ? value.toUpperCase() : value
        }));
    }

    async function enviarSugestao(evento) {
        evento.preventDefault();

        if (!usuario?.token) {
            setSucesso('');
            setErro('Faça login novamente para enviar sua sugestão.');
            return;
        }

        setEnviando(true);
        setErro('');
        setSucesso('');

        try {
            const resposta = await fetch(
                `${API_BASE_URL}/servicos/sugestoes`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${usuario.token}`
                    },
                    body: JSON.stringify({
                        nome: dados.nome.trim(),
                        categoria: dados.categoria.trim(),
                        cidade: dados.cidade.trim(),
                        estado: dados.estado.trim(),
                        endereco: dados.endereco.trim(),
                        descricao: dados.descricao.trim()
                    })
                }
            );

            if (resposta.status === 401) {
                setErro(
                    'Sua sessão expirou. Faça login novamente para enviar a sugestão.'
                );
                return;
            }

            if (!resposta.ok) {
                throw new Error('Erro ao cadastrar sugestão');
            }

            setSucesso(
                'Sugestão enviada com sucesso! O estabelecimento aguardará aprovação.'
            );
            setDados(dadosIniciais);
        } catch {
            setErro('Não foi possível enviar sua sugestão.');
        } finally {
            setEnviando(false);
        }
    }

    if (!usuario) {
        return (
            <main className="sugestao-pagina">
                <CabecalhoSugestao />

                <section className="sugestao-container">
                    <p>
                        Você precisa entrar na sua conta para enviar uma sugestão.
                    </p>

                    <Link to="/login" className="sugestao-link-login">
                        Entrar na minha conta
                    </Link>
                </section>
            </main>
        );
    }

    return (
        <main className="sugestao-pagina">
            <CabecalhoSugestao />

            <section
                className="sugestao-container"
                aria-labelledby="titulo-dados-estabelecimento"
            >
                <h2 id="titulo-dados-estabelecimento">
                    Dados do estabelecimento
                </h2>

                <p className="sugestao-legenda">
                    <span className="campo-obrigatorio" aria-hidden="true">
                        *
                    </span>
                    {' '}Campos obrigatórios
                </p>

                <form onSubmit={enviarSugestao}>
                    <div className="sugestao-campo">
                        <label htmlFor="nome">
                            Nome
                            <span className="campo-obrigatorio" aria-hidden="true">
                                {' '}*
                            </span>
                        </label>

                        <input
                            id="nome"
                            name="nome"
                            type="text"
                            value={dados.nome}
                            onChange={alterarCampo}
                            maxLength={150}
                            required
                        />
                    </div>

                    <div className="sugestao-campo">
                        <label htmlFor="categoria">
                            Categoria
                            <span className="campo-obrigatorio" aria-hidden="true">
                                {' '}*
                            </span>
                        </label>

                        <select
                            id="categoria"
                            name="categoria"
                            value={dados.categoria}
                            onChange={alterarCampo}
                            required
                        >
                            <option value="">Selecione uma categoria</option>

                            {CATEGORIAS_SERVICO.map((categoria) => (
                                <option key={categoria} value={categoria}>
                                    {categoria}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="sugestao-campo">
                        <label htmlFor="cidade">
                            Cidade
                            <span className="campo-obrigatorio" aria-hidden="true">
                                {' '}*
                            </span>
                        </label>

                        <input
                            id="cidade"
                            name="cidade"
                            type="text"
                            value={dados.cidade}
                            onChange={alterarCampo}
                            maxLength={80}
                            required
                        />
                    </div>

                    <div className="sugestao-campo">
                        <label htmlFor="estado">
                            Estado (UF)
                            <span className="campo-obrigatorio" aria-hidden="true">
                                {' '}*
                            </span>
                        </label>

                        <input
                            id="estado"
                            name="estado"
                            type="text"
                            value={dados.estado}
                            onChange={alterarCampo}
                            minLength={2}
                            maxLength={2}
                            pattern="[A-Za-z]{2}"
                            required
                        />
                    </div>

                    <div className="sugestao-campo">
                        <label htmlFor="endereco">Endereço (opcional)</label>

                        <input
                            id="endereco"
                            name="endereco"
                            type="text"
                            value={dados.endereco}
                            onChange={alterarCampo}
                            maxLength={200}
                        />
                    </div>

                    <div className="sugestao-campo">
                        <label htmlFor="descricao">Descrição (opcional)</label>

                        <textarea
                            id="descricao"
                            name="descricao"
                            rows={5}
                            value={dados.descricao}
                            onChange={alterarCampo}
                        />
                    </div>

                    {erro && (
                        <p role="alert" className="sugestao-erro">
                            {erro}
                        </p>
                    )}

                    {sucesso && (
                        <p role="status" className="sugestao-sucesso">
                            {sucesso}
                        </p>
                    )}

                    <button type="submit" disabled={enviando}>
                        {enviando ? 'Enviando...' : 'Enviar sugestão'}
                    </button>
                </form>
            </section>
        </main>
    );
}

export default SugerirServico;