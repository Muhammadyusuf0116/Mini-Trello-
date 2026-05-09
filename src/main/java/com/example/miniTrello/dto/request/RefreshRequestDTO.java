package com.example.miniTrello.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RefreshRequestDTO {

    @NotBlank(message = "Refresh token bo'sh bo'lishi mumkin emas")
    private String refreshToken;
}