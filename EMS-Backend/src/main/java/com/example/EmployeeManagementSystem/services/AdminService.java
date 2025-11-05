package com.example.EmployeeManagementSystem.services;

import com.example.EmployeeManagementSystem.model.Admin;
import com.example.EmployeeManagementSystem.model.Employee;
import com.example.EmployeeManagementSystem.model.Leave;
import com.example.EmployeeManagementSystem.model.Manager;

import java.util.List;

public interface AdminService {
    public Admin checkadminlogin(String username, String password);

    public Manager addManager(Manager manager);
    public List<Manager> viewAllManagers();
    public String deleteManager(Long mid);
    public List<Employee> viewAllEmployees();
    public String deleteEmployee(Long eid);
    public long managercount();
    public long employeecount();

    public List<Leave> viewAllLeaveApplications();
}
