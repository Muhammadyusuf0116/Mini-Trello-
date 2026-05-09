package com.example.miniTrello.repository;

import com.example.miniTrello.entity.Task;
import com.example.miniTrello.enums.Priority;
import com.example.miniTrello.enums.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByStatus(TaskStatus status);

    List<Task> findByPriority(Priority priority);

    List<Task> findByAssignedUserId(Long userId);

    List<Task> findByAssignedUserEmail(String email);

}
