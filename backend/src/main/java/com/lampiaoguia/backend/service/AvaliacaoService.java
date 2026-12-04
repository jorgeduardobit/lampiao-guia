
package com.lampiaoguia.backend.service;

import java.util.List;
import java.util.stream.IntStream;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.lampiaoguia.backend.dto.AvaliacaoPublicaDTO;
import com.lampiaoguia.backend.dto.MediaAvaliacoesDTO;
import com.lampiaoguia.backend.model.Avaliacao;
import com.lampiaoguia.backend.model.Servico;
import com.lampiaoguia.backend.model.StatusServicoEnum;
import com.lampiaoguia.backend.model.Usuario;
import com.lampiaoguia.backend.repository.AvaliacaoRepository;
import com.lampiaoguia.backend.repository.ServicoRepository;
import com.lampiaoguia.backend.repository.UsuarioRepository;
import com.lampiaoguia.backend.dto.MinhaAvaliacaoDTO;

@Service
public class AvaliacaoService {

    private final AvaliacaoRepository repository;
    private final ServicoRepository servicoRepository;
    private final UsuarioRepository usuarioRepository;

    public AvaliacaoService(
            AvaliacaoRepository repository,
            ServicoRepository servicoRepository,
            UsuarioRepository usuarioRepository) {

        this.repository = repository;
        this.servicoRepository = servicoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    // CREATE: publica uma avaliação
    public Avaliacao publicar(Avaliacao avaliacao) {

        if (avaliacao.getUsuarioId() == null ||
                avaliacao.getServicoId() == null) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Informe o usuário e o serviço"
            );
        }

        validarNotas(avaliacao);

        Servico servico = servicoRepository
            .findById(avaliacao.getServicoId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Serviço não encontrado"
            ));

        if (servico.getStatus() != StatusServicoEnum.aprovado) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Só é possível avaliar serviços aprovados"
            );
        }

        if (!usuarioRepository.existsById(avaliacao.getUsuarioId())) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Usuário não encontrado"
            );
        }

        if (repository.existsByUsuarioIdAndServicoId(
                avaliacao.getUsuarioId(),
                avaliacao.getServicoId())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Você já avaliou este serviço"
            );
        }

        // Anônimo por padrão
        if (avaliacao.getAnonima() == null) {
            avaliacao.setAnonima(true);
        }

        avaliacao.setId(null);

        return repository.save(avaliacao);
    }

    // READ: listagem interna das avaliações
    public List<Avaliacao> listarPorServico(Integer servicoId) {

        if (!servicoRepository.existsById(servicoId)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Serviço não encontrado"
            );
        }

        return repository
            .findByServicoIdOrderByDataAvaliacaoDesc(servicoId);
    }

    // READ: listagem pública sem expor usuarioId
    public List<AvaliacaoPublicaDTO> listarAvaliacoesPublicas(
            Integer servicoId,
            Integer usuarioAutenticadoId) {

        return listarPorServico(servicoId)
            .stream()
            .map(avaliacao -> {

                boolean anonima = !Boolean.FALSE.equals(
                    avaliacao.getAnonima()
                );

                boolean minhaAvaliacao =
                    usuarioAutenticadoId != null &&
                    usuarioAutenticadoId.equals(
                        avaliacao.getUsuarioId()
                    );

                String nomeAutor = "Pessoa anônima";

                if (!anonima &&
                        avaliacao.getUsuarioId() != null) {

                    nomeAutor = usuarioRepository
                        .findById(avaliacao.getUsuarioId())
                        .map(Usuario::getNome)
                        .orElse("Usuário indisponível");
                }

                return new AvaliacaoPublicaDTO(
                    avaliacao.getId(),
                    avaliacao.getServicoId(),
                    nomeAutor,
                    anonima,
                    minhaAvaliacao,
                    avaliacao.getComentario(),
                    avaliacao.getNotaIdentidadeGenero(),
                    avaliacao.getNotaNaoDiscriminacao(),
                    avaliacao.getNotaInclusao(),
                    avaliacao.getNotaAcolhimento(),
                    avaliacao.getNotaAtencaoResolucao(),
                    avaliacao.getDataAvaliacao()
                );
            })
            .toList();
    }

    // UPDATE: somente o autor pode editar
    public Avaliacao editar(
            Integer id,
            Integer usuarioId,
            Avaliacao dados) {

        Avaliacao avaliacao = buscarPorId(id);

        verificarAutor(avaliacao, usuarioId);
        validarNotas(dados);

        avaliacao.setComentario(dados.getComentario());
        avaliacao.setNotaIdentidadeGenero(
            dados.getNotaIdentidadeGenero()
        );
        avaliacao.setNotaNaoDiscriminacao(
            dados.getNotaNaoDiscriminacao()
        );
        avaliacao.setNotaInclusao(
            dados.getNotaInclusao()
        );
        avaliacao.setNotaAcolhimento(
            dados.getNotaAcolhimento()
        );
        avaliacao.setNotaAtencaoResolucao(
            dados.getNotaAtencaoResolucao()
        );

        if (dados.getAnonima() != null) {
            avaliacao.setAnonima(dados.getAnonima());
        }

        return repository.save(avaliacao);
    }

    // DELETE: somente o autor pode excluir
    public void excluir(Integer id, Integer usuarioId) {

        Avaliacao avaliacao = buscarPorId(id);

        verificarAutor(avaliacao, usuarioId);

        repository.delete(avaliacao);
    }

    // READ: avaliações do usuário autenticado
    public List<MinhaAvaliacaoDTO> listarMinhasAvaliacoes(
            Integer usuarioId) {

        return repository
            .findByUsuarioIdOrderByDataAvaliacaoDesc(usuarioId)
            .stream()
            .map(avaliacao -> {

                String nomeServico = servicoRepository
                    .findById(avaliacao.getServicoId())
                    .map(Servico::getNome)
                    .orElse("Estabelecimento indisponível");

                double soma =
                    avaliacao.getNotaIdentidadeGenero() +
                    avaliacao.getNotaNaoDiscriminacao() +
                    avaliacao.getNotaInclusao() +
                    avaliacao.getNotaAcolhimento() +
                    avaliacao.getNotaAtencaoResolucao();

                double mediaGeral = arredondar(soma / 5.0);

                return new MinhaAvaliacaoDTO(
                    avaliacao.getId(),
                    avaliacao.getServicoId(),
                    nomeServico,
                    !Boolean.FALSE.equals(
                        avaliacao.getAnonima()
                    ),
                    avaliacao.getComentario(),
                    avaliacao.getNotaIdentidadeGenero(),
                    avaliacao.getNotaNaoDiscriminacao(),
                    avaliacao.getNotaInclusao(),
                    avaliacao.getNotaAcolhimento(),
                    avaliacao.getNotaAtencaoResolucao(),
                    mediaGeral,
                    avaliacao.getDataAvaliacao()
                );
            })
            .toList();
    }

    // READ: médias das avaliações
    public MediaAvaliacoesDTO calcularMedia(Integer servicoId) {

        List<Avaliacao> avaliacoes = listarPorServico(servicoId);

        if (avaliacoes.isEmpty()) {
            return new MediaAvaliacoesDTO(
                0, null, null, null, null, null, null
            );
        }

        double identidadeGenero = media(
            avaliacoes.stream()
                .mapToInt(Avaliacao::getNotaIdentidadeGenero)
        );

        double naoDiscriminacao = media(
            avaliacoes.stream()
                .mapToInt(Avaliacao::getNotaNaoDiscriminacao)
        );

        double inclusao = media(
            avaliacoes.stream()
                .mapToInt(Avaliacao::getNotaInclusao)
        );

        double acolhimento = media(
            avaliacoes.stream()
                .mapToInt(Avaliacao::getNotaAcolhimento)
        );

        double atencaoResolucao = media(
            avaliacoes.stream()
                .mapToInt(Avaliacao::getNotaAtencaoResolucao)
        );

        double geral = (
            identidadeGenero +
            naoDiscriminacao +
            inclusao +
            acolhimento +
            atencaoResolucao
        ) / 5;

        return new MediaAvaliacoesDTO(
            avaliacoes.size(),
            arredondar(geral),
            arredondar(identidadeGenero),
            arredondar(naoDiscriminacao),
            arredondar(inclusao),
            arredondar(acolhimento),
            arredondar(atencaoResolucao)
        );
    }

    private double media(IntStream notas) {
        return notas.average().orElse(0);
    }

    private double arredondar(double valor) {
        return Math.round(valor * 10.0) / 10.0;
    }

    private Avaliacao buscarPorId(Integer id) {

        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Avaliação não encontrada"
            ));
    }

    private void verificarAutor(
            Avaliacao avaliacao,
            Integer usuarioId) {

        if (usuarioId == null ||
                !usuarioId.equals(avaliacao.getUsuarioId())) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Só o autor pode alterar esta avaliação"
            );
        }
    }

    private void validarNotas(Avaliacao avaliacao) {

        validarNota(avaliacao.getNotaIdentidadeGenero());
        validarNota(avaliacao.getNotaNaoDiscriminacao());
        validarNota(avaliacao.getNotaInclusao());
        validarNota(avaliacao.getNotaAcolhimento());
        validarNota(avaliacao.getNotaAtencaoResolucao());
    }

    private void validarNota(Integer nota) {

        if (nota == null || nota < 1 || nota > 5) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "As notas devem ser números de 1 a 5"
            );
        }
    }
}
