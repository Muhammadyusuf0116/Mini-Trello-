package com.example.miniTrello.controller;

import com.example.miniTrello.dto.response.TaskResponseDTO;
import com.example.miniTrello.dto.response.UserResponseDTO;
import com.example.miniTrello.service.TaskService;
import com.example.miniTrello.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Panel", description = "Faqat ADMIN uchun endpointlar")
public class AdminController {

    private final UserService userService;
    private final TaskService taskService;

    @GetMapping("/users")
    @Operation(summary = "Barcha userlarni ko'rish")
    public ResponseEntity<List<UserResponseDTO>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/users/{id}")
    @Operation(summary = "ID bo'yicha userni ko'rish")
    public ResponseEntity<UserResponseDTO> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @DeleteMapping("/users/{id}")
    @Operation(summary = "Userni o'chirish")
    public ResponseEntity<Map<String, String>> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "User muvaffaqiyatli o'chirildi!"));
    }

    @PatchMapping("/users/{id}/make-admin")
    @Operation(summary = "Userni ADMIN qilish")
    public ResponseEntity<UserResponseDTO> makeAdmin(@PathVariable Long id) {
        return ResponseEntity.ok(userService.changeRole(id, "ROLE_ADMIN"));
    }

    @PatchMapping("/users/{id}/make-user")
    @Operation(summary = "ADMINni USER qilish")
    public ResponseEntity<UserResponseDTO> makeUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.changeRole(id, "ROLE_USER"));
    }

    @GetMapping("/tasks")
    @Operation(summary = "Barcha tasklarni ko'rish")
    public ResponseEntity<List<TaskResponseDTO>> getAllTasks() {
        return ResponseEntity.ok(taskService.getAllTasks());
    }

    @GetMapping("/tasks/{id}")
    @Operation(summary = "ID bo'yicha taskni ko'rish")
    public ResponseEntity<TaskResponseDTO> getTaskById(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.getTaskById(id));
    }

    @DeleteMapping("/tasks/{id}")
    @Operation(summary = "Istalgan taskni o'chirish")
    public ResponseEntity<Map<String, String>> deleteTask(@PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.ok(Map.of("message", "Task muvaffaqiyatli o'chirildi!"));
    }

    @PatchMapping("/tasks/{id}/assign/{userId}")
    @Operation(summary = "Taskni userga biriktirish")
    public ResponseEntity<TaskResponseDTO> assignTask(
            @PathVariable Long id,
            @PathVariable Long userId) {
        return ResponseEntity.ok(taskService.assignTask(id, userId));
    }

    @GetMapping("/stats")
    @Operation(summary = "Umumiy statistika")
    public ResponseEntity<Map<String, Object>> getStats() {
        List<UserResponseDTO> users = userService.getAllUsers();
        List<TaskResponseDTO> tasks = taskService.getAllTasks();

        long adminCount = users.stream()
                .filter(u -> u.getRole().name().equals("ROLE_ADMIN"))
                .count();

        long todoCount = tasks.stream()
                .filter(t -> t.getStatus().name().equals("TODO"))
                .count();

        long inProgressCount = tasks.stream()
                .filter(t -> t.getStatus().name().equals("IN_PROGRESS"))
                .count();

        long inReviewCount = tasks.stream()
                .filter(t -> t.getStatus().name().equals("IN_REVIEW"))
                .count();

        long doneCount = tasks.stream()
                .filter(t -> t.getStatus().name().equals("DONE"))
                .count();

        long cancelledCount = tasks.stream()
                .filter(t -> t.getStatus().name().equals("CANCELLED"))
                .count();


        return ResponseEntity.ok(Map.of(
                "totalUsers", users.size(),
                "totalAdmins", adminCount,
                "totalTasks", tasks.size(),
                "tasksByStatus",  Map.of(
                        "TODO",        todoCount,
                        "IN_PROGRESS", inProgressCount,
                        "IN_REVIEW",   inReviewCount,
                        "DONE",        doneCount,
                        "CANCELLED",   cancelledCount
                )
        ));
    }
}