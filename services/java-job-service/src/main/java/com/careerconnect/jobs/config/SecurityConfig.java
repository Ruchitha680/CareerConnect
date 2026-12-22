package com.careerconnect.jobs.config;

import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

  private static final String SEEKER = "ROLE_JOB_SEEKER";
  private static final String RECRUITER = "ROLE_RECRUITER";
  private static final String ADMIN = "ROLE_ADMIN";

  @Value("${app.cors.allowed-origins}")
  private String allowedOrigins;

  @Value("${app.auth.jwks-uri}")
  private String jwksUri;

  @Value("${app.auth.issuer}")
  private String issuer;

  @Value("${app.auth.audience}")
  private String audience;

  @Bean
  public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    http.csrf(csrf -> csrf.disable())
        .cors(Customizer.withDefaults())
        .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(
            auth ->
                auth.requestMatchers(
                        "/actuator/**", "/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**")
                    .permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/jobs", "/api/jobs/**", "/api/companies", "/api/companies/**", "/api/recruiters", "/api/recruiters/**")
                    .hasAnyAuthority(SEEKER, RECRUITER, ADMIN)
                    .requestMatchers(HttpMethod.POST, "/api/jobs/*/save")
                    .hasAnyAuthority(SEEKER, RECRUITER, ADMIN)
                    .requestMatchers(HttpMethod.DELETE, "/api/jobs/*/save")
                    .hasAnyAuthority(SEEKER, RECRUITER, ADMIN)
                    .requestMatchers(HttpMethod.POST, "/api/companies/*/reviews")
                    .hasAnyAuthority(SEEKER, RECRUITER, ADMIN)
                    .requestMatchers(HttpMethod.PUT, "/api/companies/*/reviews/me")
                    .hasAnyAuthority(SEEKER, RECRUITER, ADMIN)
                    .requestMatchers(HttpMethod.DELETE, "/api/companies/*/reviews/me")
                    .hasAnyAuthority(SEEKER, RECRUITER, ADMIN)
                    .requestMatchers("/api/jobs", "/api/jobs/**", "/api/companies", "/api/companies/**", "/api/recruiters", "/api/recruiters/**")
                    .hasAnyAuthority(RECRUITER, ADMIN)
                    .requestMatchers("/api/recruiter/**")
                    .hasAnyAuthority(RECRUITER, ADMIN)
                    .requestMatchers("/api/admin/**")
                    .hasAuthority(ADMIN)
                    .requestMatchers("/api/applications/**")
                    .hasAnyAuthority(SEEKER, RECRUITER, ADMIN)
                    .requestMatchers(HttpMethod.GET, "/api/interviews/me")
                    .hasAnyAuthority(SEEKER, RECRUITER, ADMIN)
                    .requestMatchers("/api/interviews/**")
                    .hasAnyAuthority(RECRUITER, ADMIN)
                    .anyRequest()
                    .authenticated())
        .oauth2ResourceServer(
            oauth2 -> oauth2.jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter())));
    return http.build();
  }

  @Bean
  public JwtDecoder jwtDecoder() {
    NimbusJwtDecoder decoder = NimbusJwtDecoder.withJwkSetUri(jwksUri).build();
    decoder.setJwtValidator(
        new DelegatingOAuth2TokenValidator<>(
            JwtValidators.createDefaultWithIssuer(issuer),
            new JwtClaimValidator<List<String>>(
                "aud", audiences -> audiences != null && audiences.contains(audience))));
    return decoder;
  }

  @Bean
  public JwtAuthenticationConverter jwtAuthenticationConverter() {
    JwtGrantedAuthoritiesConverter authorities = new JwtGrantedAuthoritiesConverter();
    authorities.setAuthoritiesClaimName("roles");
    authorities.setAuthorityPrefix("ROLE_");

    JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
    converter.setJwtGrantedAuthoritiesConverter(authorities);
    return converter;
  }

  @Bean
  public CorsConfigurationSource corsConfigurationSource() {
    List<String> origins = Arrays.stream(allowedOrigins.split(",")).map(String::trim).toList();

    CorsConfiguration configuration = new CorsConfiguration();
    configuration.setAllowedOrigins(origins);
    configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
    configuration.setAllowedHeaders(List.of("Authorization", "Content-Type"));
    configuration.setAllowCredentials(true);

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", configuration);
    return source;
  }
}
