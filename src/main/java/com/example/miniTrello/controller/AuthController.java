package com.example.miniTrello.controller;

import com.example.miniTrello.config.JwtUtil;
import com.example.miniTrello.dto.request.LoginRequestDTO;
import com.example.miniTrello.dto.request.RefreshRequestDTO;
import com.example.miniTrello.dto.request.UserRegisterDTO;
import com.example.miniTrello.dto.response.AuthResponseDTO;
import com.example.miniTrello.dto.response.UserResponseDTO;
import com.example.miniTrello.entity.RefreshToken;
import com.example.miniTrello.service.RefreshTokenService;
import com.example.miniTrello.service.UserService;
import com.example.miniTrello.service.impl.UserDetailsServiceImpl;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Auth Management", description = "Foydalanuvchilarni ro'yhatadn o'ztkazish endpint.")
public class AuthController {

    private final RefreshTokenService refreshTokenService;
    private final  UserService userService;
    private final JwtUtil jwtUtil;

    @PostMapping("/register")
    @Operation(summary = "Yangi foydalanuvchi ro'yxatdan o'tkazish")
    public ResponseEntity<UserResponseDTO> register(@Valid @RequestBody UserRegisterDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.registerUser(dto));
    }

    @PostMapping("/login")
    @Operation(summary = "Ro'yhatdan o'tgan foydalanuvchi login qiladi va Token oladi! ")
    public ResponseEntity<AuthResponseDTO> login(
            @Valid @RequestBody LoginRequestDTO dto){

        return ResponseEntity.ok(userService.loginUser(dto.getEmail(), dto.getPassword()));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Login — access + refresh token qaytaradi")
    public  ResponseEntity<Map<String, String>> refresh(
            @Valid @RequestBody RefreshRequestDTO requestDTO){

        RefreshToken refreshToken = refreshTokenService.verifyRefreshToken(requestDTO.getRefreshToken());

        String accessToken = jwtUtil.generateToken(
                refreshToken.getUser().getEmail(),
                refreshToken.getUser().getRole().name()
        );

        return ResponseEntity.ok(Map.of(
                "accessToken", accessToken,
                "tokenType", "Bearer"
        ));
    }

    @PostMapping("/logout")
    @Operation(summary = "Logout — refresh tokenni o'chiradi")
    public ResponseEntity<Map<String, String>> logout(
            @AuthenticationPrincipal UserDetails userDetails) {
        userService.logoutUser(userDetails.getUsername());   // email orqali o'chirish
        return ResponseEntity.ok(Map.of("message", "Muvaffaqiyatli chiqildi!"));
    }
}
