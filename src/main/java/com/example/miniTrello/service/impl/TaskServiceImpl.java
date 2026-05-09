package com.example.miniTrello.service.impl;

import com.example.miniTrello.dto.request.TaskCreateDTO;
import com.example.miniTrello.dto.response.TaskResponseDTO;
import com.example.miniTrello.entity.Task;
import com.example.miniTrello.entity.User;
import com.example.miniTrello.enums.Priority;
import com.example.miniTrello.enums.TaskStatus;
import com.example.miniTrello.exception.ResourceNotFoundException;
import com.example.miniTrello.mapper.TaskMapper;
import com.example.miniTrello.repository.TaskRepository;
import com.example.miniTrello.repository.UserRepository;
import com.example.miniTrello.service.TaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final TaskMapper taskMapper;

    @Override
    public TaskResponseDTO createTask(TaskCreateDTO dto) {
        Task task = taskMapper.toEntity(dto);

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        if (email != null) {
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "User topilmadi : " + email));
            task.setAssignedUser(user);
        }

        Task saved = taskRepository.save(task);
        return taskMapper.toResponseDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public TaskResponseDTO getTaskById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task topilmadi, id: " + id));
        return taskMapper.toResponseDTO(task);
    }

    @Override
    public TaskResponseDTO assignTask(Long taskId, Long userId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task topilmadi, id: " + taskId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User topilmadi, id: " + userId));

        task.setAssignedUser(user);
        return taskMapper.toResponseDTO(taskRepository.save(task));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskResponseDTO> getAllTasks() {

        String email = Objects.requireNonNull(
                SecurityContextHolder.getContext().
                        getAuthentication()).getName();

        return taskRepository.findByAssignedUserEmail(email)
                .stream()
                .map(taskMapper::toResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskResponseDTO> getTasksByStatus(TaskStatus status) {
        return taskRepository.findByStatus(status)
                .stream()
                .map(taskMapper::toResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskResponseDTO> getTasksByPriority(Priority priority) {
        return taskRepository.findByPriority(priority)
                .stream()
                .map(taskMapper::toResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskResponseDTO> getTasksByUserId(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User topilmadi, id: " + userId);
        }
        return taskRepository.findByAssignedUserId(userId)
                .stream()
                .map(taskMapper::toResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    public TaskResponseDTO updateTask(Long id, TaskCreateDTO dto) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task topilmadi, id: " + id));

        task.setTitle(dto.getTitle());
        task.setDescription(dto.getDescription());
        task.setStatus(dto.getStatus());
        task.setPriority(dto.getPriority());
        task.setDueDate(dto.getDueDate());

        if (dto.getAssignedUserId() != null) {
            User user = userRepository.findById(dto.getAssignedUserId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "User topilmadi, id: " + dto.getAssignedUserId()));
            task.setAssignedUser(user);
        } else {
            task.setAssignedUser(null);
        }

        return taskMapper.toResponseDTO(taskRepository.save(task));
    }

    @Override
    public TaskResponseDTO updateTaskStatus(Long id, TaskStatus newStatus) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task topilmadi, id: " + id));
        task.setStatus(newStatus);
        return taskMapper.toResponseDTO(taskRepository.save(task));
    }

    @Override
    public void deleteTask(Long id) {
        if (!taskRepository.existsById(id)) {
            throw new ResourceNotFoundException("Task topilmadi, id: " + id);
        }
        taskRepository.deleteById(id);
    }
}
