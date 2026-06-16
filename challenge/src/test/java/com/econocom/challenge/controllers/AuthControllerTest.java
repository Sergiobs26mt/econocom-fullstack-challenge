package com.econocom.challenge.controllers;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.doThrow;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.econocom.challenge.dto.AuthResponseDto;
import com.econocom.challenge.dto.LoginRequestDto;
import com.econocom.challenge.security.InvalidCredentialsException;
import com.econocom.challenge.services.AuthenticationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AuthController.class)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AuthenticationService authenticationService;

    @Test
    void loginShouldReturnOkWhenCredentialsAreValid() throws Exception {
        AuthResponseDto response = new AuthResponseDto(true, "Login correcto", "Bearer", "access-token",
                "refresh-token", 900000L, 604800000L, "admin@econocom.com");
        doReturn(response).when(authenticationService).login(any(LoginRequestDto.class));

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"admin@econocom.com\",\"password\":\"Admin1234!\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.accessToken").value("access-token"))
                .andExpect(jsonPath("$.refreshToken").value("refresh-token"));
    }

    @Test
    void loginShouldReturnBadRequestForInvalidPayload() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"invalid-email\",\"password\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void loginShouldReturnUnauthorizedForBadCredentials() throws Exception {
        doThrow(new InvalidCredentialsException("Credenciales invalidas"))
                .when(authenticationService).login(any(LoginRequestDto.class));

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"admin@econocom.com\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }

    @Test
    void startSsoShouldRedirectToMockProvider() throws Exception {
        mockMvc.perform(get("/api/auth/sso"))
                .andExpect(status().isFound())
                .andExpect(header().string("Location", containsString("client_id=econocom-client")))
                .andExpect(header().string("Location", containsString("redirect_uri=http://localhost:4200/sso/callback")))
                .andExpect(header().string("Location", containsString("response_type=code")));
    }

    @Test
    void ssoCallbackShouldReturnBadRequestWithoutCode() throws Exception {
        mockMvc.perform(get("/api/auth/sso/callback"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("MISSING_CODE"));
    }

    @Test
    void ssoCallbackShouldReturnBadRequestWithInvalidCode() throws Exception {
        mockMvc.perform(get("/api/auth/sso/callback").param("code", "wrong-code"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_SSO_CODE"));
    }

    @Test
    void ssoCallbackShouldReturnOkWithValidCode() throws Exception {
        AuthResponseDto response = new AuthResponseDto(true, "SSO validado correctamente", "Bearer", "access-token",
                "refresh-token", 900000L, 604800000L, "sso-user@econocom.com");
        doReturn(response).when(authenticationService).issueTokenPair("sso-user@econocom.com",
                "SSO validado correctamente");

        mockMvc.perform(get("/api/auth/sso/callback").param("code", "SIMULATED-SSO-CODE-2026"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("sso-user@econocom.com"))
                .andExpect(jsonPath("$.message").value("SSO validado correctamente"));
    }
}
