package com.example.miniTrello.dto.response;

import com.example.miniTrello.enums.Priority;
import com.example.miniTrello.enums.TaskStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class TaskResponseDTO {

    private Long id;
    private String title;
    private String description;
    private TaskStatus status;
    private Priority priority;
    private LocalDateTime dueDate;
    private Long assignedUserId;
    private String assignedUsername;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
