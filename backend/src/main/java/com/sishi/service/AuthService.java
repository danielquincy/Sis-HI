package com.sishi.service;

import com.sishi.dto.CambiarPasswordRequest;
import com.sishi.dto.LoginRequest;
import com.sishi.dto.LoginResponse;
import com.sishi.entity.AuthToken;
import com.sishi.entity.Usuario;
import com.sishi.repository.AuthTokenRepository;
import com.sishi.repository.UsuarioRepository;
import com.sishi.security.AuthUser;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final AuthTokenRepository authTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final int tokenHours;

    public AuthService(UsuarioRepository usuarioRepository, AuthTokenRepository authTokenRepository,
                       PasswordEncoder passwordEncoder,
                       @Value("${sishi.auth.token-hours:24}") int tokenHours) {
        this.usuarioRepository = usuarioRepository;
        this.authTokenRepository = authTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenHours = tokenHours;
    }

    public LoginResponse login(LoginRequest request) {
        Usuario user = usuarioRepository.findByUsuarioIgnoreCase(request.getUsuario().trim())
            .filter(u -> "activo".equals(u.getEstado()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas");
        }

        String tokenValue = UUID.randomUUID().toString().replace("-", "");
        AuthToken token = new AuthToken();
        token.setToken(tokenValue);
        token.setUsuarioId(user.getId());
        token.setExpiresAt(Instant.now().plus(tokenHours, ChronoUnit.HOURS));
        authTokenRepository.save(token);

        return new LoginResponse(
            tokenValue,
            user.getUsuario(),
            user.getCargo(),
            user.getMaestroId(),
            user.isDebeCambiarPassword()
        );
    }

    @Transactional
    public void cambiarPassword(AuthUser authUser, CambiarPasswordRequest request) {
        Usuario user = usuarioRepository.findById(authUser.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        if (!passwordEncoder.matches(request.getPasswordActual(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña actual no es correcta");
        }
        if (passwordEncoder.matches(request.getPasswordNueva(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "La nueva contraseña debe ser diferente a la temporal");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getPasswordNueva()));
        user.setDebeCambiarPassword(false);
        usuarioRepository.save(user);
    }

    public void logout(String bearerToken) {
        if (bearerToken != null) {
            authTokenRepository.deleteById(bearerToken);
        }
    }
}
