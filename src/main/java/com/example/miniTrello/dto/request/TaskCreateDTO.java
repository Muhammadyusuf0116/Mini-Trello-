package com.example.miniTrello.dto.request;

import com.example.miniTrello.enums.Priority;
import com.example.miniTrello.enums.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class TaskCreateDTO {

    @NotBlank(message = "Title bo'sh bo'lishi mumkin emas")
    private String title;

    private String description;

    @NotNull(message = "Status kiritilishi shart")
    private TaskStatus status;

    @NotNull(message = "Priority kiritilishi shart")
    private Priority priority;

    private LocalDateTime dueDate;

    private Long assignedUserId;
}
