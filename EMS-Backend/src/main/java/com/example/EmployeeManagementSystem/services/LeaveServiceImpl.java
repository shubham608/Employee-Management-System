package com.example.EmployeeManagementSystem.services;

import java.util.List;
import com.example.EmployeeManagementSystem.model.Employee;
import com.example.EmployeeManagementSystem.model.Leave;
import com.example.EmployeeManagementSystem.model.Manager;
import com.example.EmployeeManagementSystem.repository.EmployeeRepository;
import com.example.EmployeeManagementSystem.repository.LeaveRepository;
import com.example.EmployeeManagementSystem.repository.ManagerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional; // <-- FIX: Added Transactional Import

@Service
public class LeaveServiceImpl implements LeaveService {
    @Autowired
    private EmployeeRepository employeeRepository;
    @Autowired
    private LeaveRepository leaveRepository;
    @Autowired
    private ManagerRepository managerRepository;


    @Override
    @Transactional // <-- FIX: Ensures the save operation is committed
    public Leave applyLeaveByEmployee(Leave leave, Long empid) {
        Employee emp = employeeRepository.findById(empid).orElse(null);
        if(emp != null) {
            leave.setEmployee(emp);
            leave.setStatus("PENDING");
            return leaveRepository.save(leave);
        }
        return null;
    }

    @Override
    public List<Leave> viewLeavesByEmployee(Long empid) {
        return leaveRepository.findByEmployeeId(empid);
    }

    @Override
    public List<Leave> viewAllPendingLeaves() {
        return leaveRepository.findByStatus("PENDING");
    }

    @Override
    @Transactional // <-- FIX: Ensures the save operation is committed
    public Leave applyLeaveByManager(Leave leave, Long managerid) {
        Manager manager = managerRepository.findById(managerid).orElse(null);
        if(manager != null) {
            leave.setManager(manager);
            leave.setStatus("PENDING");
            return leaveRepository.save(leave);
        }
        return null;
    }

    @Override
    public List<Leave> viewLeavesByManager(Long managerid) {
        return leaveRepository.findByManagerId(managerid);
    }

    @Override
    @Transactional // <-- FIX: Ensures the modification (setting status) is committed
    public String updateLeaveStatus(int leaveid, String status) {
        Leave leave = leaveRepository.findById(leaveid).orElse(null);
        if (leave != null) {
            leave.setStatus(status.toUpperCase());
            // Implicit save/commit happens because the entity is managed within a transaction
            return "Leave Status Updated to: " + status;
        }
        return "Leave ID not found";
    }
}