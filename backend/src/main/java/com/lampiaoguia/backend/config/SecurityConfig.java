package com.lampiaoguia.backend.config;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    @Value("${cors.allowed-origins}")
    private String allowedOrigins;

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
            .cors(Customizer.withDefaults())
            .csrf(csrf -> csrf.disable())

            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .authorizeHttpRequests(auth -> auth

                .requestMatchers("/auth/me").authenticated()

                .requestMatchers(
                    HttpMethod.GET,
                    "/avaliacoes/minhas"
                ).authenticated()

                .requestMatchers(
                    HttpMethod.POST,
                    "/servicos/*/avaliacoes"
                ).authenticated()

                .requestMatchers(
                    HttpMethod.PUT,
                    "/avaliacoes/**"
                ).authenticated()

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/avaliacoes/**"
                ).authenticated()

                .requestMatchers(
                    HttpMethod.GET,
                    "/servicos/minhas-sugestoes"
                ).authenticated()

                .requestMatchers(
                    HttpMethod.POST,
                    "/servicos/sugestoes"
                ).authenticated()

                .requestMatchers(
                    HttpMethod.GET,
                    "/servicos/arquivados"
                ).authenticated()

                .anyRequest().permitAll()
            )

            .oauth2ResourceServer(oauth2 -> oauth2
                .jwt(Customizer.withDefaults())
            );

        return http.build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration config = new CorsConfiguration();

        // Utiliza as origens definidas nas configurações do ambiente
        config.setAllowedOrigins(
            List.of(allowedOrigins.split(","))
        );

        config.setAllowedMethods(List.of(
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS"
        ));

        config.setAllowedHeaders(List.of("*"));

        UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", config);

        return source;
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}