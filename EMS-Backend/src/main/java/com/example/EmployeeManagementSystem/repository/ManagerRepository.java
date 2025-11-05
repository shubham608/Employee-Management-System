package com.example.EmployeeManagementSystem.repository;

import com.example.EmployeeManagementSystem.model.Manager;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ManagerRepository extends JpaRepository<Manager,Long> {
    public Manager findByUsernameAndPassword(String username, String password);
    public Manager findByUsername(String username);

    public Optional<Manager> findByEmail(String email);
}
