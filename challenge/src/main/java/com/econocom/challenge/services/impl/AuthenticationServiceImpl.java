package com.econocom.challenge.services.impl;

import org.springframework.stereotype.Service;

import com.econocom.challenge.dto.AuthResponseDto;
import com.econocom.challenge.dto.LoginRequestDto;
import com.econocom.challenge.dto.TokenValidationResponseDto;
import com.econocom.challenge.security.InvalidCredentialsException;
import com.econocom.challenge.services.AuthenticationService;
import com.econocom.challenge.services.JwtService;

import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthenticationServiceImpl implements AuthenticationService {

    private static final String HARDCODED_EMAIL = "admin@econocom.com";
    private static final String HARDCODED_PASSWORD = "Admin1234!";
    private static final String CLAIM_TOKEN_TYPE = "token_type";

    private final JwtService jwtService;

    @Override
    public AuthResponseDto login(LoginRequestDto request) {
        // En esta fase usamos un usuario harcodeado; mas adelante puede conectarse a H2/JPA.
        validateCredentials(request.getEmail(), request.getPassword());
        return issueTokenPair(request.getEmail(), "Login correcto");
    }

    @Override
    public AuthResponseDto refreshToken(String refreshToken) {
        // Si el refresh token es valido, emitimos un nuevo par de tokens.
        Claims claims = jwtService.validateAndGetClaims(refreshToken, "refresh");
        return issueTokenPair(claims.getSubject(), "Token renovado correctamente");
    }

    @Override
    public AuthResponseDto issueTokenPair(String email, String message) {
        // Generamos 2 tokens, uno para usar la app y otro para renovar sin volver a hacer login.
        String accessToken = jwtService.generateAccessToken(email);
        String refreshToken = jwtService.generateRefreshToken(email);

        return new AuthResponseDto(
                true,
                message,
                "Bearer",
                accessToken,
                refreshToken,
                jwtService.getAccessTokenValidityMs(),
                jwtService.getRefreshTokenValidityMs(),
                email);
    }

    @Override
    public TokenValidationResponseDto validateAccessToken(String token) {
        // La respuesta expone solo la informacion minima necesaria para el frontend.
        Claims claims = jwtService.validateAndGetClaims(token, "access");
        return new TokenValidationResponseDto(
                true,
                "Token valido",
                claims.getSubject(),
                claims.get(CLAIM_TOKEN_TYPE, String.class),
                claims.getExpiration());
    }

    @Override
    public TokenValidationResponseDto validateRefreshToken(String token) {
        // Mismo patron de validacion, pero restringido al token de refresco.
        Claims claims = jwtService.validateAndGetClaims(token, "refresh");
        return new TokenValidationResponseDto(
                true,
                "Refresh token valido",
                claims.getSubject(),
                claims.get(CLAIM_TOKEN_TYPE, String.class),
                claims.getExpiration());
    }

    private void validateCredentials(String email, String password) {
        // Credenciales de prueba para la fase 1 del reto.
        if (!HARDCODED_EMAIL.equalsIgnoreCase(email) || !HARDCODED_PASSWORD.equals(password)) {
            throw new InvalidCredentialsException("Credenciales invalidas");
        }
    }
}
