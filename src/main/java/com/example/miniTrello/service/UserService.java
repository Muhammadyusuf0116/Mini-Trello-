package com.example.miniTrello.service;

import com.example.miniTrello.dto.request.UserRegisterDTO;
import com.example.miniTrello.dto.response.AuthResponseDTO;
import com.example.miniTrello.dto.response.UserResponseDTO;

import java.util.List;

public interface UserService {

    UserResponseDTO registerUser(UserRegisterDTO dto);

    AuthResponseDTO loginUser(String userName, String password);

    void logoutUser(String email);

    UserResponseDTO getUserById(Long id);

    UserResponseDTO changeRole(Long id, String role);

    UserResponseDTO getUserByUsername(String username);

    List<UserResponseDTO> getAllUsers();

    UserResponseDTO updateUser(Long id, UserRegisterDTO dto);

    void deleteUser(Long id);
}
