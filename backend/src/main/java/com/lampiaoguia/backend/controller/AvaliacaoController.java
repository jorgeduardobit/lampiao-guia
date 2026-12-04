
package com.lampiaoguia.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.lampiaoguia.backend.dto.AvaliacaoPublicaDTO;
import com.lampiaoguia.backend.dto.MediaAvaliacoesDTO;
import com.lampiaoguia.backend.model.Avaliacao;
import com.lampiaoguia.backend.service.AvaliacaoService;

import com.lampiaoguia.backend.dto.MinhaAvaliacaoDTO;

@RestController
public class AvaliacaoController {

    private final AvaliacaoService service;

    public AvaliacaoController(AvaliacaoService service) {
        this.service = service;
    }

    // Avaliações do usuário autenticado
    @GetMapping("/avaliacoes/minhas")
    public List<MinhaAvaliacaoDTO> minhasAvaliacoes(
            @AuthenticationPrincipal Jwt jwt) {

        Integer usuarioId = Integer.valueOf(
            jwt.getSubject()
        );

        return service.listarMinhasAvaliacoes(
            usuarioId
        );
    }

    // Lista pública com identificação de autoria opcional
    @GetMapping("/servicos/{servicoId}/avaliacoes")
    public List<AvaliacaoPublicaDTO> listar(
            @PathVariable Integer servicoId,
            @AuthenticationPrincipal Jwt jwt) {

        Integer usuarioId = jwt == null
            ? null
            : Integer.valueOf(jwt.getSubject());

        return service.listarAvaliacoesPublicas(
            servicoId,
            usuarioId
        );
    }

    // Médias
    @GetMapping("/servicos/{servicoId}/avaliacoes/media")
    public MediaAvaliacoesDTO media(
            @PathVariable Integer servicoId) {

        return service.calcularMedia(servicoId);
    }

    // Publicação autenticada
    @PostMapping("/servicos/{servicoId}/avaliacoes")
    @ResponseStatus(HttpStatus.CREATED)
    public AvaliacaoPublicaDTO publicar(
            @PathVariable Integer servicoId,
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody Avaliacao avaliacao) {

        Integer usuarioId = Integer.valueOf(jwt.getSubject());

        avaliacao.setServicoId(servicoId);
        avaliacao.setUsuarioId(usuarioId);

        Avaliacao salva = service.publicar(avaliacao);

        return service.listarAvaliacoesPublicas(
            servicoId,
            usuarioId
        ).stream()
            .filter(item -> item.id().equals(salva.getId()))
            .findFirst()
            .orElseThrow();
    }

    // Edição autenticada
    @PutMapping("/avaliacoes/{id}")
    public Avaliacao editar(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody Avaliacao dados) {

        Integer usuarioId = Integer.valueOf(jwt.getSubject());

        return service.editar(id, usuarioId, dados);
    }

    // Exclusão autenticada
    @DeleteMapping("/avaliacoes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt) {

        Integer usuarioId = Integer.valueOf(jwt.getSubject());

        service.excluir(id, usuarioId);
    }
}
