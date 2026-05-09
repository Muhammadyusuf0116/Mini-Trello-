package com.example.miniTrello.service;

import com.example.miniTrello.entity.RefreshToken;

public interface RefreshTokenService {

    RefreshToken createRefreshToken(Long userId);

    RefreshToken verifyRefreshToken(String token);

    void deleteByUserId(Long userId);
}