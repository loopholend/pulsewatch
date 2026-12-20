package com.pulsewatch.backend.auth.service;

import com.pulsewatch.backend.alert.provider.EmailAlertProvider;
import com.pulsewatch.backend.audit.service.AuditLogService;
import com.pulsewatch.backend.auth.dto.LoginRequest;
import com.pulsewatch.backend.auth.dto.RegisterRequest;
import com.pulsewatch.backend.auth.entity.PasswordResetToken;
import com.pulsewatch.backend.auth.entity.RefreshToken;
import com.pulsewatch.backend.auth.entity.User;
import com.pulsewatch.backend.auth.entity.Workspace;
import com.pulsewatch.backend.auth.entity.WorkspaceMember;
import com.pulsewatch.backend.auth.repository.PasswordResetTokenRepository;
import com.pulsewatch.backend.auth.repository.UserRepository;
import com.pulsewatch.backend.auth.repository.WorkspaceRepository;
import com.pulsewatch.backend.auth.repository.WorkspaceMemberRepository;
import com.pulsewatch.backend.auth.security.jwt.JwtUtils;
import com.pulsewatch.backend.auth.security.services.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final int OTP_EXPIRY_MINUTES = 10;

    @Autowired private AuthenticationManager authenticationManager;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder encoder;
    @Autowired private JwtUtils jwtUtils;
    @Autowired private RefreshTokenService refreshTokenService;
    @Autowired private AuditLogService auditLogService;
    @Autowired private WorkspaceRepository workspaceRepository;
    @Autowired private WorkspaceMemberRepository workspaceMemberRepository;
    @Autowired(required = false) private PasswordResetTokenRepository passwordResetTokenRepository;
    @Autowired(required = false) private EmailAlertProvider emailAlertProvider;

    public boolean existsByEmail(String email) {
        if (email == null) return false;
        return userRepository.existsByEmailIgnoreCase(email.trim().toLowerCase());
    }

    @Transactional
    public void registerUser(RegisterRequest registerRequest) {
        String normalizedEmail = registerRequest.getEmail().trim().toLowerCase();
        User user = new User(
                normalizedEmail,
                encoder.encode(registerRequest.getPassword()),
                "USER"
        );
        userRepository.save(user);
        auditLogService.log(user.getId(), "REGISTER", "USER", user.getId());

        // Create default personal workspace with guaranteed unique slug
        provisionPersonalWorkspace(user, user.getEmail() + "'s Personal Workspace");
    }

    @Transactional
    public Workspace provisionPersonalWorkspace(User user, String title) {
        String slug = buildUniqueWorkspaceSlug(user.getEmail());
        Workspace workspace = new Workspace(title, slug);
        workspaceRepository.save(workspace);

        WorkspaceMember member = new WorkspaceMember(workspace.getId(), user.getId(), "OWNER");
        workspaceMemberRepository.save(member);
        return workspace;
    }

    @Transactional
    public AuthenticationResult authenticateUser(LoginRequest loginRequest) {
        String normalizedEmail = loginRequest.getEmail() != null ? loginRequest.getEmail().trim().toLowerCase() : "";
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        String jwt = jwtUtils.generateJwtToken(authentication);

        String role = userDetails.getAuthorities().stream()
                .findFirst().map(a -> a.getAuthority().replace("ROLE_", "")).orElse("USER");

        User user = userRepository.findByEmailIgnoreCase(userDetails.getUsername()).orElseThrow();
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(user);

        auditLogService.log(user.getId(), "LOGIN", "USER", user.getId());

        return new AuthenticationResult(jwt, refreshToken.getToken(), userDetails.getUsername(), role, userDetails.getWorkspaceId(), userDetails.getWorkspaceRole());
    }

    @Transactional
    public void logoutUser(UserDetailsImpl userDetails) {
        User user = userRepository.findByEmailIgnoreCase(userDetails.getUsername()).orElseThrow();
        refreshTokenService.deleteByUser(user);
        auditLogService.log(user.getId(), "LOGOUT", "USER", user.getId());
    }

    @Transactional
    public void sendPasswordResetCode(String rawEmail) {
        if (rawEmail == null || rawEmail.isBlank()) {
            throw new IllegalArgumentException("Email is required");
        }
        String normalizedEmail = rawEmail.trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail).orElse(null);
        if (user == null) {
            // Avoid leaking registered account emails on public forgot-password checks
            return;
        }
        if (passwordResetTokenRepository == null || emailAlertProvider == null) {
            throw new IllegalStateException("Email verification service is unavailable.");
        }

        passwordResetTokenRepository.deleteByUserId(user.getId());
        String code = String.valueOf(100000 + SECURE_RANDOM.nextInt(900000));
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES);

        PasswordResetToken token = new PasswordResetToken(user.getId(), encoder.encode(code), expiresAt);
        passwordResetTokenRepository.save(token);

        String subject = "[PulseWatch] Password Reset Verification Code";
        String plainText = String.format(
                "Your PulseWatch password verification code is: %s\n\nThis code expires in %d minutes. If you did not request this, you can safely ignore this email.",
                code, OTP_EXPIRY_MINUTES
        );
        String html = String.format(
                "<div style=\"font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;\">" +
                "  <div style=\"background: #0f172a; color: #ffffff; padding: 18px 24px; font-weight: bold; font-size: 18px;\">PulseWatch Security Verification</div>" +
                "  <div style=\"padding: 24px; color: #374151;\">" +
                "    <p style=\"margin: 0 0 12px 0; font-size: 14px;\">Use the 6-digit verification code below to set or reset your PulseWatch password:</p>" +
                "    <div style=\"font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #1d4ed8; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 10px; padding: 14px; text-align: center; margin: 16px 0;\">%s</div>" +
                "    <p style=\"margin: 0; font-size: 12px; color: #6b7280;\">This code expires in %d minutes. If you didn't request this, you can ignore this email.</p>" +
                "  </div>" +
                "</div>",
                code, OTP_EXPIRY_MINUTES
        );

        emailAlertProvider.sendTransactionalEmail(normalizedEmail, subject, plainText, html);
        auditLogService.log(user.getId(), "PASSWORD_RESET_REQUESTED", "USER", user.getId());
    }

    @Transactional
    public void resetPasswordWithCode(String rawEmail, String rawCode, String newPassword) {
        if (rawEmail == null || rawCode == null || newPassword == null) {
            throw new IllegalArgumentException("Email, verification code, and new password are required.");
        }
        if (passwordResetTokenRepository == null) {
            throw new IllegalStateException("Password reset repository is unavailable.");
        }

        String normalizedEmail = rawEmail.trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired verification code."));

        PasswordResetToken token = passwordResetTokenRepository
                .findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired verification code."));

        if (!token.getExpiresAt().isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException("Verification code has expired. Please request a new code.");
        }
        if (!encoder.matches(rawCode.trim(), token.getCodeHash())) {
            throw new IllegalArgumentException("Invalid verification code.");
        }

        token.setUsed(true);
        passwordResetTokenRepository.save(token);

        user.setPasswordHash(encoder.encode(newPassword));
        userRepository.save(user);
        refreshTokenService.deleteByUser(user);
        auditLogService.log(user.getId(), "PASSWORD_RESET", "USER", user.getId());
    }

    private String buildUniqueWorkspaceSlug(String email) {
        String base = email.toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        if (base.isBlank()) {
            base = "workspace";
        }
        String candidate = base;
        int suffix = 1;
        while (workspaceRepository.findBySlug(candidate).isPresent()) {
            candidate = base + "-" + suffix++;
        }
        return candidate;
    }

    public static class AuthenticationResult {
        public final String jwt;
        public final String refreshToken;
        public final String email;
        public final String role;
        public final UUID workspaceId;
        public final String workspaceRole;

        public AuthenticationResult(String jwt, String refreshToken, String email, String role, UUID workspaceId, String workspaceRole) {
            this.jwt = jwt;
            this.refreshToken = refreshToken;
            this.email = email;
            this.role = role;
            this.workspaceId = workspaceId;
            this.workspaceRole = workspaceRole;
        }
    }
}
