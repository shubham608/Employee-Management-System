package com.example.EmployeeManagementSystem.controller;

import java.util.HashMap;
import java.util.Map;

import com.example.EmployeeManagementSystem.dto.LoginRequest;
import com.example.EmployeeManagementSystem.model.Admin;
import com.example.EmployeeManagementSystem.model.Employee;
import com.example.EmployeeManagementSystem.model.Manager;
import com.example.EmployeeManagementSystem.security.JWTUtilizer;
import com.example.EmployeeManagementSystem.services.AdminService;
import com.example.EmployeeManagementSystem.services.EmployeeService;
import com.example.EmployeeManagementSystem.services.ManagerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private ManagerService managerService;

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private JWTUtilizer jwtService;

    // ✅ API health check
    @GetMapping("/checkapi/")
    public String home() {
        return "Employee Management System Backend Project is Running";
    }

    // ✅ Employee Registration Endpoint
    // Called from frontend: POST http://localhost:2027/auth/registeremployee
    @PostMapping("/registeremployee")
    public ResponseEntity<?> registerEmployee(@RequestBody Employee employee) {
        try {
            // Avoid null pointer errors for optional fields
            if (employee.getPhoto() == null) {
                employee.setPhoto(new byte[0]);
            }

            // Delegate to service — it automatically sets role and account status
            Employee newEmployee = employeeService.registerEmployee(employee);

            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "message", "Employee registered successfully! Awaiting administrator approval.",
                    "status", newEmployee.getAccountstatus()
            ));

        } catch (Exception e) {
            // Catch DB or validation errors
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
                    "message", "Registration failed: " + e.getMessage()
            ));
        }
    }

    // ✅ Login endpoint
    @PostMapping("/checkapi/checklogin")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginrequest) {

        String identifier = loginrequest.getIdentifier();
        String password = loginrequest.getPassword();

        Admin admin = adminService.checkadminlogin(identifier, password);
        Manager manager = managerService.checkmanagerlogin(identifier, password);
        Employee employee = employeeService.checkemplogin(identifier, password);

        if (admin != null) {
            String token = jwtService.generateJWTToken(admin.getUsername(), "ADMIN");
            Map<String, Object> res = new HashMap<>();
            res.put("role", "admin");
            res.put("message", "Login Successful");
            res.put("token", token);
            res.put("data", admin);
            return ResponseEntity.ok(res);
        }

        if (manager != null) {
            String token = jwtService.generateJWTToken(manager.getUsername(), "MANAGER");
            Map<String, Object> res = new HashMap<>();
            res.put("role", "manager");
            res.put("message", "Login Successful");
            res.put("token", token);
            res.put("data", manager);
            return ResponseEntity.ok(res);
        }

        if (employee != null) {
            if (employee.getAccountstatus().equalsIgnoreCase("Accepted")) {
                String token = jwtService.generateJWTToken(employee.getUsername(), "EMPLOYEE");
                Map<String, Object> res = new HashMap<>();
                res.put("role", "employee");
                res.put("message", "Login Successful");
                res.put("token", token);
                res.put("data", employee);
                return ResponseEntity.ok(res);
            } else {
                return ResponseEntity.status(401).body(Map.of(
                        "message", "Account not approved yet. Please contact the administrator. " +
                                "Current Status: " + employee.getAccountstatus()
                ));
            }
        }

        return ResponseEntity.status(401).body(Map.of("message", "Invalid Username/Email or Password"));
    }

    // ✅ Forgot Password
    @PostMapping("/checkapi/forgotpassword")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");

        Manager manager = managerService.findManagerByEmail(email);
        if (manager != null) {
            String token = managerService.generateResetToken(email);
            return ResponseEntity.ok(Map.of("message", "Reset link sent", "token", token));
        }

        Employee employee = employeeService.findEmployeeByEmail(email);
        if (employee != null) {
            String token = employeeService.generateResetToken(email);
            return ResponseEntity.ok(Map.of("message", "Reset link sent", "token", token));
        }

        return ResponseEntity.status(404).body(Map.of("message", "Email not found"));
    }

    // ✅ Reset Link Expiry Check
    @GetMapping("/checkapi/isresetlinkexpired")
    public ResponseEntity<?> isResetLinkExpired(@RequestParam("token") String token) {
        boolean isValidManager = managerService.validateResetToken(token) && !managerService.isTokenExpired(token);
        boolean isValidEmployee = employeeService.validateResetToken(token) && !employeeService.isTokenExpired(token);

        if (isValidManager || isValidEmployee) {
            return ResponseEntity.ok(Map.of("valid", true));
        } else {
            return ResponseEntity.status(400).body(Map.of(
                    "valid", false,
                    "message", "Link expired or invalid"
            ));
        }
    }

    // ✅ Reset Password
    @PostMapping("/checkapi/resetpassword")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("newpassword");

        if (managerService.validateResetToken(token)) {
            if (managerService.isTokenExpired(token)) {
                return ResponseEntity.status(400).body(Map.of("message", "Token expired"));
            }
            managerService.updatePassword(token, newPassword);
            managerService.deleteResetToken(token);
            return ResponseEntity.ok(Map.of("message", "Password updated for Manager"));
        }

        if (employeeService.validateResetToken(token)) {
            if (employeeService.isTokenExpired(token)) {
                return ResponseEntity.status(400).body(Map.of("message", "Token expired"));
            }
            employeeService.updatePassword(token, newPassword);
            employeeService.deleteResetToken(token);
            return ResponseEntity.ok(Map.of("message", "Password updated for Employee"));
        }

        return ResponseEntity.status(400).body(Map.of("message", "Invalid or expired token"));
    }

    // ✅ Change Password
    @PostMapping("/checkapi/changepassword")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, String> request) {
        String role = request.get("role");
        String username = request.get("username");
        String oldPassword = request.get("oldpassword");
        String newPassword = request.get("newpassword");

        if (role.equalsIgnoreCase("MANAGER")) {
            Manager manager = managerService.findManagerByUsername(username);
            if (manager != null && managerService.changePassword(manager, oldPassword, newPassword)) {
                return ResponseEntity.ok(Map.of("message", "Password changed for Manager"));
            } else {
                return ResponseEntity.status(400).body(Map.of("message", "Old password incorrect"));
            }
        } else if (role.equalsIgnoreCase("EMPLOYEE")) {
            Employee employee = employeeService.findEmployeeByUsername(username);
            if (employee != null && employeeService.changePassword(employee, oldPassword, newPassword)) {
                return ResponseEntity.ok(Map.of("message", "Password changed for Employee"));
            } else {
                return ResponseEntity.status(400).body(Map.of("message", "Old password incorrect"));
            }
        } else {
            return ResponseEntity.status(403).body(Map.of("message", "Admins can't change password here"));
        }
    }
}
