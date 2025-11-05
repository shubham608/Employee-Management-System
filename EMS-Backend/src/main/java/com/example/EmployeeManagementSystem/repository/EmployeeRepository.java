package com.example.EmployeeManagementSystem.repository;

import com.example.EmployeeManagementSystem.model.Employee;
import com.example.EmployeeManagementSystem.model.Manager;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Modifying; // <-- NEW REQUIRED IMPORT
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional; // <-- NEW REQUIRED IMPORT

@Repository
public interface EmployeeRepository extends JpaRepository<Employee,Long> {
    // Search functionality
    public List<Employee> findByNameContainingIgnoreCase(String name);

    public Employee findByUsernameAndPassword(String username, String password);

    public Employee findByUsername(String username);

    public Optional<Employee> findByEmail(String email);
    @Transactional // Ensures the operation runs within a transaction
    @Modifying     // Tells Spring this is a modifying query (UPDATE)
    @Query("UPDATE Employee e SET e.accountstatus = :newStatus WHERE e.accountstatus = :oldStatus")
    int updateStatusByBulk(@Param("newStatus") String newStatus, @Param("oldStatus") String oldStatus); // <-- NEW METHOD

// NOTE: Ensure you also import org.springframework.data.repository.query.Param;
}
