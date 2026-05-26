package com.sishi.security;

import com.sishi.entity.AuthToken;
import com.sishi.entity.Usuario;
import com.sishi.repository.AuthTokenRepository;
import com.sishi.repository.UsuarioRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Component
public class TokenAuthFilter extends OncePerRequestFilter {

    private final AuthTokenRepository authTokenRepository;
    private final UsuarioRepository usuarioRepository;

    public TokenAuthFilter(AuthTokenRepository authTokenRepository, UsuarioRepository usuarioRepository) {
        this.authTokenRepository = authTokenRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            Optional<AuthToken> authToken = authTokenRepository.findById(token);
            if (authToken.isPresent() && authToken.get().getExpiresAt().isAfter(Instant.now())) {
                Optional<Usuario> user = usuarioRepository.findById(authToken.get().getUsuarioId());
                if (user.isPresent() && "activo".equals(user.get().getEstado())) {
                    Usuario u = user.get();
                    AuthUser authUser = new AuthUser(
                        u.getId(), u.getUsuario(), u.getCargo(), u.getMaestroId(), u.isDebeCambiarPassword());
                    var authorities = List.of(new SimpleGrantedAuthority("ROLE_" + u.getCargo().replace(" ", "_")));
                    var authentication = new UsernamePasswordAuthenticationToken(authUser, null, authorities);
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
            }
        }
        chain.doFilter(request, response);
    }
}
