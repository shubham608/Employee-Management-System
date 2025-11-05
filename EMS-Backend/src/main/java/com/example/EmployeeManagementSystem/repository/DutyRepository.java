package com.example.EmployeeManagementSystem.repository;

import com.example.EmployeeManagementSystem.model.Duty;
import com.example.EmployeeManagementSystem.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DutyRepository extends JpaRepository<Duty,Integer> {
    public List<Duty> findByEmployee(Employee employee);
    public List<Duty> findByEmployeeId(Long id);
    public List<Duty> findByAssingedByManagerId(Long managerid);
    public List<Duty> findByAssingedByAdminId(int adminid);

}
