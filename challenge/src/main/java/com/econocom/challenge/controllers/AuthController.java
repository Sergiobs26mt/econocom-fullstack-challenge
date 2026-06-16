package com.econocom.challenge.controllers;

import java.net.URI;
import java.util.UUID;

import javax.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.UriComponentsBuilder;

import com.econocom.challenge.dto.AuthResponseDto;
import com.econocom.challenge.dto.ErrorResponseDto;
import com.econocom.challenge.dto.LoginRequestDto;
import com.econocom.challenge.services.AuthenticationService;
import com.econocom.challenge.security.InvalidCredentialsException;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private static final String SIMULATED_SSO_CODE = "SIMULATED-SSO-CODE-2026";

    private final AuthenticationService authenticationService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequestDto request, BindingResult bindingResult) {
        // Si falla la validacion de bean validation devolvemos 400 con un mensaje claro.
        if (bindingResult.hasErrors()) {
            return ResponseEntity.badRequest().body(new ErrorResponseDto("VALIDATION_ERROR",
                    "Revisa el email y la contraseña enviados en la petición"));
        }

        try {
            AuthResponseDto response = authenticationService.login(request);
            return ResponseEntity.ok(response);
        } catch (InvalidCredentialsException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ErrorResponseDto("INVALID_CREDENTIALS", ex.getMessage()));
        }
    }

    @GetMapping("/sso")
    public ResponseEntity<Void> startSso() {
        // Simulamos la redireccion al proveedor SSO con los parametros habituales del flujo.
        URI redirectUri = UriComponentsBuilder.fromHttpUrl("http://mock-sso.local/authorize")
                .queryParam("client_id", "econocom-client")
                .queryParam("redirect_uri", "http://localhost:4200/sso/callback")
                .queryParam("response_type", "code")
                .queryParam("state", UUID.randomUUID().toString())
                .build(true)
                .toUri();

        return ResponseEntity.status(HttpStatus.FOUND).location(redirectUri).build();
    }

    @GetMapping("/sso/callback")
    public ResponseEntity<?> ssoCallback(@RequestParam(value = "code", required = false) String code) {
        // El callback solo acepta un code valido para simular la respuesta del proveedor.
        if (!StringUtils.hasText(code)) {
            return ResponseEntity.badRequest()
                    .body(new ErrorResponseDto("MISSING_CODE", "El parametro code es obligatorio"));
        }

        if (!SIMULATED_SSO_CODE.equals(code)) {
            return ResponseEntity.badRequest()
                    .body(new ErrorResponseDto("INVALID_SSO_CODE", "El codigo SSO no es valido"));
        }

        AuthResponseDto response = authenticationService.issueTokenPair("sso-user@econocom.com",
                "SSO validado correctamente");
        return ResponseEntity.ok(response);
    }
}
