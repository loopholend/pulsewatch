package com.pulsewatch.backend.auth.service;

import com.pulsewatch.backend.alert.provider.EmailAlertProvider;
import com.pulsewatch.backend.audit.service.AuditLogService;
import com.pulsewatch.backend.auth.entity.PasswordResetToken;
import com.pulsewatch.backend.auth.entity.User;
import com.pulsewatch.backend.auth.repository.PasswordResetTokenRepository;
import com.pulsewatch.backend.auth.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordResetTokenRepository passwordResetTokenRepository;
    @Mock private EmailAlertProvider emailAlertProvider;
    @Mock private PasswordEncoder encoder;
    @Mock private RefreshTokenService refreshTokenService;
    @Mock private AuditLogService auditLogService;

    @InjectMocks
    private AuthService authService;

    @Test
    void testSendPasswordResetCode_generatesAndEmailsOtp() {
        UUID userId = UUID.randomUUID();
        User user = new User("user@example.com", "oldHash", "USER");
        user.setId(userId);

        when(userRepository.findByEmailIgnoreCase("user@example.com")).thenReturn(Optional.of(user));
        when(encoder.encode(anyString())).thenReturn("encodedOtp");

        authService.sendPasswordResetCode(" User@Example.com ");

        verify(passwordResetTokenRepository).deleteByUserId(userId);
        verify(passwordResetTokenRepository).save(any(PasswordResetToken.class));
        verify(emailAlertProvider).sendTransactionalEmail(eq("user@example.com"), contains("Verification Code"), anyString(), anyString());
    }

    @Test
    void testResetPasswordWithCode_updatesPasswordAndInvalidatesToken() {
        UUID userId = UUID.randomUUID();
        User user = new User("user@example.com", "oldHash", "USER");
        user.setId(userId);

        PasswordResetToken token = new PasswordResetToken(userId, "encodedOtp", LocalDateTime.now().plusMinutes(5));
        when(userRepository.findByEmailIgnoreCase("user@example.com")).thenReturn(Optional.of(user));
        when(passwordResetTokenRepository.findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(userId))
                .thenReturn(Optional.of(token));
        when(encoder.matches("123456", "encodedOtp")).thenReturn(true);
        when(encoder.encode("newPass123")).thenReturn("newEncodedHash");

        authService.resetPasswordWithCode("user@example.com", "123456", "newPass123");

        assertTrue(token.isUsed());
        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        assertEquals("newEncodedHash", userCaptor.getValue().getPasswordHash());
        verify(refreshTokenService).deleteByUser(user);
    }

    @Test
    void testResetPasswordWithCode_rejectsExpiredToken() {
        UUID userId = UUID.randomUUID();
        User user = new User("user@example.com", "oldHash", "USER");
        user.setId(userId);

        PasswordResetToken token = new PasswordResetToken(userId, "encodedOtp", LocalDateTime.now().minusMinutes(1));
        when(userRepository.findByEmailIgnoreCase("user@example.com")).thenReturn(Optional.of(user));
        when(passwordResetTokenRepository.findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(userId))
                .thenReturn(Optional.of(token));

        assertThrows(IllegalArgumentException.class, () ->
                authService.resetPasswordWithCode("user@example.com", "123456", "newPass123"));
        verify(userRepository, never()).save(any());
    }
}
