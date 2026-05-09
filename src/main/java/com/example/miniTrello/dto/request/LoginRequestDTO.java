package com.example.miniTrello.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequestDTO {

    @NotBlank(message = "Email bo'sh bo'lishi mumkin emas")
    @Email(message = "Email format noto'g'ri")
    private String email;

    @NotBlank(message = "Parol bo'sh bo'lishi mumkin emas")
    private String password;
}