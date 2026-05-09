package com.example.miniTrello.service;

import com.example.miniTrello.dto.request.TaskCreateDTO;
import com.example.miniTrello.dto.response.TaskResponseDTO;
import com.example.miniTrello.enums.Priority;
import com.example.miniTrello.enums.TaskStatus;

import java.util.List;

public interface TaskService {

    TaskResponseDTO createTask(TaskCreateDTO dto);

    TaskResponseDTO assignTask(Long taskId, Long userId);

    TaskResponseDTO getTaskById(Long id);

    List<TaskResponseDTO> getAllTasks();

    List<TaskResponseDTO> getTasksByStatus(TaskStatus status);

    List<TaskResponseDTO> getTasksByPriority(Priority priority);

    List<TaskResponseDTO> getTasksByUserId(Long userId);

    TaskResponseDTO updateTask(Long id, TaskCreateDTO dto);

    TaskResponseDTO updateTaskStatus(Long id, TaskStatus newStatus);

    void deleteTask(Long id);
}
