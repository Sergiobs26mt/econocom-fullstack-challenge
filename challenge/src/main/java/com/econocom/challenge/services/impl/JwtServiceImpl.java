package com.econocom.challenge.services.impl;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.econocom.challenge.security.InvalidTokenException;
import com.econocom.challenge.services.JwtService;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtServiceImpl implements JwtService {

    private static final String SECRET = "econocom-challenge-jwt-secret-key-2026-keep-it-safe";
    private static final long ACCESS_TOKEN_VALIDITY_MS = 15L * 60L * 1000L; // 15 minutos
    private static final long REFRESH_TOKEN_VALIDITY_MS = 7L * 24L * 60L * 60L * 1000L; // 7 días

    private static final String CLAIM_TOKEN_ID = "token_id";
    private static final String CLAIM_TOKEN_TYPE = "token_type";

    @Override
    public String generateAccessToken(String subject) {
        // Token de vida corta para las llamadas protegidas.
        return buildToken(subject, "access", ACCESS_TOKEN_VALIDITY_MS);
    }

    @Override
    public String generateRefreshToken(String subject) {
        // Token de vida larga para renovar el acceso sin pedir credenciales otra vez.
        return buildToken(subject, "refresh", REFRESH_TOKEN_VALIDITY_MS);
    }

    @Override
    public Claims validateAndGetClaims(String token, String expectedType) {
        try {
            // Validamos firma, estructura y expiracion antes de confiar en el contenido.
            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)))
                    .build()
                    .parseClaimsJws(token)
                    .getBody();

            String tokenType = claims.get(CLAIM_TOKEN_TYPE, String.class);
            if (!expectedType.equals(tokenType)) {
                throw new InvalidTokenException("El token no corresponde al tipo esperado: " + expectedType);
            }

            return claims;
        } catch (JwtException | IllegalArgumentException ex) {
            throw new InvalidTokenException("Token invalido o expirado");
        }
    }

    @Override
    public boolean isTokenExpired(String token, String expectedType) {
        Claims claims = validateAndGetClaims(token, expectedType);
        return claims.getExpiration() != null && claims.getExpiration().before(new Date());
    }

    @Override
    public Date getExpirationDate(String token, String expectedType) {
        return validateAndGetClaims(token, expectedType).getExpiration();
    }

    @Override
    public long getAccessTokenValidityMs() {
        return ACCESS_TOKEN_VALIDITY_MS;
    }

    @Override
    public long getRefreshTokenValidityMs() {
        return REFRESH_TOKEN_VALIDITY_MS;
    }

    private String buildToken(String subject, String tokenType, long validityMs) {
        Date now = new Date();
        Date expiration = new Date(now.getTime() + validityMs);

        // Incluimos metadatos del token para diferenciar access/refresh en validacion.
        return Jwts.builder()
                .setId(UUID.randomUUID().toString())
                .setSubject(subject)
                .claim(CLAIM_TOKEN_TYPE, tokenType)
                .claim(CLAIM_TOKEN_ID, UUID.randomUUID().toString())
                .setIssuedAt(now)
                .setExpiration(expiration)
                .signWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)), SignatureAlgorithm.HS256)
                .compact();
    }
}
