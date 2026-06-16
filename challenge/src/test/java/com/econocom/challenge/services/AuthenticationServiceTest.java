package com.econocom.challenge.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Date;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.econocom.challenge.dto.AuthResponseDto;
import com.econocom.challenge.dto.LoginRequestDto;
import com.econocom.challenge.dto.TokenValidationResponseDto;
import com.econocom.challenge.security.InvalidCredentialsException;
import com.econocom.challenge.services.impl.AuthenticationServiceImpl;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;

@ExtendWith(MockitoExtension.class)
class AuthenticationServiceTest {

    private static final String EMAIL = "admin@econocom.com";
    private static final String PASSWORD = "Admin1234!";
    private static final String ACCESS_TOKEN = "access-token";
    private static final String REFRESH_TOKEN = "refresh-token";

    @Mock
    private JwtService jwtService;

    private AuthenticationServiceImpl authenticationService;

    @BeforeEach
    void setUp() {
        authenticationService = new AuthenticationServiceImpl(jwtService);
    }

    @Test
    void loginShouldReturnTokenPairWhenCredentialsAreValid() {
        when(jwtService.generateAccessToken(EMAIL)).thenReturn(ACCESS_TOKEN);
        when(jwtService.generateRefreshToken(EMAIL)).thenReturn(REFRESH_TOKEN);
        when(jwtService.getAccessTokenValidityMs()).thenReturn(900000L);
        when(jwtService.getRefreshTokenValidityMs()).thenReturn(604800000L);

        AuthResponseDto response = authenticationService.login(new LoginRequestDto(EMAIL, PASSWORD));

        assertEquals(true, response.isSuccess());
        assertEquals("Login correcto", response.getMessage());
        assertEquals("Bearer", response.getTokenType());
        assertEquals(ACCESS_TOKEN, response.getAccessToken());
        assertEquals(REFRESH_TOKEN, response.getRefreshToken());
        assertEquals(EMAIL, response.getEmail());
        verify(jwtService).generateAccessToken(EMAIL);
        verify(jwtService).generateRefreshToken(EMAIL);
    }

    @Test
    void loginShouldRejectInvalidCredentials() {
        assertThrows(InvalidCredentialsException.class,
                () -> authenticationService.login(new LoginRequestDto("user@econocom.com", "bad")));
    }

    @Test
    void refreshTokenShouldIssueNewTokenPair() {
        Claims claims = Jwts.claims();
        claims.setSubject(EMAIL);

        when(jwtService.validateAndGetClaims(REFRESH_TOKEN, "refresh")).thenReturn(claims);
        when(jwtService.generateAccessToken(EMAIL)).thenReturn(ACCESS_TOKEN);
        when(jwtService.generateRefreshToken(EMAIL)).thenReturn(REFRESH_TOKEN);
        when(jwtService.getAccessTokenValidityMs()).thenReturn(900000L);
        when(jwtService.getRefreshTokenValidityMs()).thenReturn(604800000L);

        AuthResponseDto response = authenticationService.refreshToken(REFRESH_TOKEN);

        assertEquals(true, response.isSuccess());
        assertEquals("Token renovado correctamente", response.getMessage());
        assertEquals(EMAIL, response.getEmail());
    }

    @Test
    void validateAccessTokenShouldReturnTokenMetadata() {
        Claims claims = Jwts.claims();
        claims.setSubject(EMAIL);
        claims.put("token_type", "access");
        claims.setExpiration(new Date(System.currentTimeMillis() + 1000L));

        when(jwtService.validateAndGetClaims(anyString(), anyString())).thenReturn(claims);

        TokenValidationResponseDto response = authenticationService.validateAccessToken("access-token");

        assertEquals(true, response.isValid());
        assertEquals("Token valido", response.getMessage());
        assertEquals(EMAIL, response.getEmail());
        assertEquals("access", response.getTokenType());
    }

    @Test
    void validateRefreshTokenShouldReturnTokenMetadata() {
        Claims claims = Jwts.claims();
        claims.setSubject(EMAIL);
        claims.put("token_type", "refresh");
        claims.setExpiration(new Date(System.currentTimeMillis() + 1000L));

        when(jwtService.validateAndGetClaims(anyString(), anyString())).thenReturn(claims);

        TokenValidationResponseDto response = authenticationService.validateRefreshToken("refresh-token");

        assertEquals(true, response.isValid());
        assertEquals("Refresh token valido", response.getMessage());
        assertEquals(EMAIL, response.getEmail());
        assertEquals("refresh", response.getTokenType());
    }
}
