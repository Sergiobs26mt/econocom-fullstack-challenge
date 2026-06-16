package com.econocom.challenge.services;

import com.econocom.challenge.dto.AuthResponseDto;
import com.econocom.challenge.dto.LoginRequestDto;
import com.econocom.challenge.dto.TokenValidationResponseDto;

public interface AuthenticationService {

    AuthResponseDto login(LoginRequestDto request);

    AuthResponseDto refreshToken(String refreshToken);

    AuthResponseDto issueTokenPair(String email, String message);

    TokenValidationResponseDto validateAccessToken(String token);

    TokenValidationResponseDto validateRefreshToken(String token);
}
