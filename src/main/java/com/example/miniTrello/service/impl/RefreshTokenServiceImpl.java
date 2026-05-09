package com.example.miniTrello.service.impl;

import com.example.miniTrello.entity.RefreshToken;
import com.example.miniTrello.entity.User;
import com.example.miniTrello.exception.ResourceNotFoundException;
import com.example.miniTrello.repository.RefreshTokenRepository;
import com.example.miniTrello.repository.UserRepository;
import com.example.miniTrello.service.RefreshTokenService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class RefreshTokenServiceImpl implements RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final UserRepository userRepository;

    @Value("${jwt.refresh-expiration}")
    private Long refreshExpiration; // milliseconds

    @Override
    public RefreshToken createRefreshToken(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User topilmadi, id: " + userId));


        // DELETE ni DB ga darhol yozish
        refreshTokenRepository.deleteByUser(user);
        refreshTokenRepository.flush();

        RefreshToken refreshToken = RefreshToken.builder()
                .token(UUID.randomUUID().toString())  // random unique token
                .user(user)
                .expiryDate(LocalDateTime.now()
                        .plusSeconds(refreshExpiration / 1000))
                .build();

        return refreshTokenRepository.save(refreshToken);
    }

    @Override
    public RefreshToken verifyRefreshToken(String token) {
        RefreshToken refreshToken = refreshTokenRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Refresh token topilmadi!"));

        if (refreshToken.isExpired()) {
            refreshTokenRepository.delete(refreshToken);
            throw new IllegalArgumentException("Refresh token muddati tugagan! Qayta login qiling.");
        }

        return refreshToken;
    }

    @Override
    public void deleteByUserId(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User topilmadi, id: " + userId));
        refreshTokenRepository.deleteByUser(user);
    }
}