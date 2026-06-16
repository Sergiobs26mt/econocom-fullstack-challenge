package com.econocom.challenge.services;

import java.util.Date;

import io.jsonwebtoken.Claims;

public interface JwtService {

    String generateAccessToken(String subject);

    String generateRefreshToken(String subject);

    Claims validateAndGetClaims(String token, String expectedType);

    boolean isTokenExpired(String token, String expectedType);

    Date getExpirationDate(String token, String expectedType);

    long getAccessTokenValidityMs();

    long getRefreshTokenValidityMs();
}
