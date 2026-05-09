package com.example.miniTrello.controller;

import com.example.miniTrello.dto.request.TaskCreateDTO;
import com.example.miniTrello.dto.response.TaskResponseDTO;
import com.example.miniTrello.enums.Priority;
import com.example.miniTrello.enums.TaskStatus;
import com.example.miniTrello.service.TaskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
@Tag(name = "Task Management", description = "Tasklar bilan ishlash uchun endpointlar")
public class TaskController {

    private final TaskService taskService;

    @PostMapping
    @Operation(summary = "Yangi task yaratish")
    public ResponseEntity<TaskResponseDTO> createTask(@Valid @RequestBody TaskCreateDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(taskService.createTask(dto));
    }

    @GetMapping("/{id}")
    @Operation(summary = "ID bo'yicha taskni olish")
    public ResponseEntity<TaskResponseDTO> getTaskById(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.getTaskById(id));
    }

    @GetMapping
    @Operation(summary = "Barcha tasklarni olish")
    public ResponseEntity<List<TaskResponseDTO>> getAllTasks() {
        return ResponseEntity.ok(taskService.getAllTasks());
    }

    @GetMapping("/by-status")
    @Operation(summary = "Status bo'yicha tasklarni filtrlash")
    public ResponseEntity<List<TaskResponseDTO>> getTasksByStatus(@RequestParam TaskStatus status) {
        return ResponseEntity.ok(taskService.getTasksByStatus(status));
    }

    @GetMapping("/by-priority")
    @Operation(summary = "Priority bo'yicha tasklarni filtrlash")
    public ResponseEntity<List<TaskResponseDTO>> getTasksByPriority(@RequestParam Priority priority) {
        return ResponseEntity.ok(taskService.getTasksByPriority(priority));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Foydalanuvchiga tegishli barcha tasklarni olish")
    public ResponseEntity<List<TaskResponseDTO>> getTasksByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(taskService.getTasksByUserId(userId));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Taskni yangilash")
    public ResponseEntity<TaskResponseDTO> updateTask(
            @PathVariable Long id,
            @Valid @RequestBody TaskCreateDTO dto) {
        return ResponseEntity.ok(taskService.updateTask(id, dto));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Task statusini o'zgartirish")
    public ResponseEntity<TaskResponseDTO> updateTaskStatus(
            @PathVariable Long id,
            @RequestParam TaskStatus status) {
        return ResponseEntity.ok(taskService.updateTaskStatus(id, status));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Taskni o'chirish")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }
}
