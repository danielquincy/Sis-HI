package com.sishi.controller;

import com.sishi.dto.CambiarPasswordRequest;
import com.sishi.dto.LoginRequest;
import com.sishi.dto.LoginResponse;
import com.sishi.security.AuthUser;
import com.sishi.service.AuthService;
import com.sishi.util.AuthHelper;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@RequestHeader(value = "Authorization", required = false) String auth) {
        if (auth != null && auth.startsWith("Bearer ")) {
            authService.logout(auth.substring(7));
        }
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/cambiar-password")
    public ResponseEntity<Void> cambiarPassword(@Valid @RequestBody CambiarPasswordRequest request) {
        authService.cambiarPassword(AuthHelper.currentUser(), request);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public Map<String, Object> me() {
        AuthUser u = AuthHelper.currentUser();
        return Map.of(
            "usuario", u.getUsuario(),
            "cargo", u.getCargo(),
            "maestroId", u.getMaestroId() != null ? u.getMaestroId() : "",
            "debeCambiarPassword", u.isDebeCambiarPassword()
        );
    }
}
