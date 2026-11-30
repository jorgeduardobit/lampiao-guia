
package com.lampiaoguia.backend.controller;

import java.util.Map;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lampiaoguia.backend.dto.LoginDTO;
import com.lampiaoguia.backend.dto.LoginRespostaDTO;
import com.lampiaoguia.backend.model.Usuario;
import com.lampiaoguia.backend.service.JwtService;
import com.lampiaoguia.backend.service.UsuarioService;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final UsuarioService service;
    private final JwtService jwtService;

    public AuthController(
            UsuarioService service,
            JwtService jwtService) {

        this.service = service;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public LoginRespostaDTO login(@RequestBody LoginDTO dados) {

        Usuario usuario = service.autenticar(
            dados.email(),
            dados.senha()
        );

        String token = jwtService.gerarToken(usuario);

        return new LoginRespostaDTO(
            usuario.getId(),
            usuario.getNome(),
            usuario.getPerfil(),
            token
        );
    }

    @GetMapping("/me")
    public Map<String, String> usuarioAutenticado(
            @AuthenticationPrincipal Jwt jwt) {

        return Map.of(
            "id", jwt.getSubject(),
            "perfil", jwt.getClaimAsString("perfil")
        );
    }
}
