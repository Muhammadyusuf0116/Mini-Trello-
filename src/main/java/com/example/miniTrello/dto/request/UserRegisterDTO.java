package com.example.miniTrello.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserRegisterDTO {

    @NotBlank(message = "Username bo'sh bo'lishi mumkin emas")
    @Size(min = 3, max = 30, message = "Username 3-30 ta belgi orasida bo'lishi kerak")
    private String username;

    @NotBlank(message = "Email bo'sh bo'lishi mumkin emas")
    @Email(message = "Email formati noto'g'ri")
    private String email;

    @NotBlank(message = "Parol bo'sh bo'lishi mumkin emas")
    @Size(min = 6, message = "Parol kamida 6 ta belgidan iborat bo'lishi kerak")
    private String password;

    private String fullName;
}
