package com.example.EmployeeManagementSystem.controller;

import java.util.List;

import com.example.EmployeeManagementSystem.model.*;
import com.example.EmployeeManagementSystem.security.JWTUtilizer;
import com.example.EmployeeManagementSystem.services.AdminService;
import com.example.EmployeeManagementSystem.services.DutyService;
import com.example.EmployeeManagementSystem.services.ManagerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;


@RestController
@RequestMapping("/admin")
public class AdminController {
    @Autowired
    private AdminService adminService;
    @Autowired
    private ManagerService managerService;
    @Autowired
    private DutyService dutyService;
    @Autowired
    private JWTUtilizer jwtService;

    // Helper method to check authorization
    private boolean isAuthorized(String authHeader, String expectedrole) {
        try {
            String token = authHeader.substring(7);
            String role = jwtService.validateToken(token).get("role");
            return role.equals(expectedrole);
        } catch(Exception e) {
            return false;
        }
    }

    // --- CORRECTED ENDPOINTS ---

    @PostMapping("/addmanager")
    public ResponseEntity<String> addManager(@RequestBody Manager manager,@RequestHeader("Authorization") String authHeader) {
        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body("Access Denied! Admin privileges required");
        }

        adminService.addManager(manager);
        return ResponseEntity.ok("Manager Added Successfully with ID: " + manager.getId());
    }

    @GetMapping("/viewallmanagers")
    public ResponseEntity<List<Manager>> viewAllManagers(@RequestHeader("Authorization") String authHeader) {

        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body(null);
        }

        return ResponseEntity.ok(adminService.viewAllManagers());
    }

    @GetMapping("/viewallemployees")
    public ResponseEntity<List<Employee>> viewAllEmployees(@RequestHeader("Authorization") String authHeader) {

        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body(null);
        }

        return ResponseEntity.ok(adminService.viewAllEmployees());
    }

    /**
     * CORRECTED: Now takes managerid and adminid as parameters to pass to the service.
     * NOTE: Admin ID should ideally be pulled from the JWT token's claims, but since your token
     * only holds 'username' and 'role', we require the adminid as a parameter for the code to compile.
     */
    @PutMapping("/assigndutytomanager")
    public ResponseEntity<String> assignDutyToManager(@RequestBody Duty duty, @RequestParam Long managerid, @RequestParam int adminid, @RequestHeader("Authorization") String authHeader) {
        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body("Access Denied! Admin privileges required");
        }

        // Removed: Manager m = new Manager(); and Admin a = new Admin();
        Duty result = dutyService.assignDutyByAdminToManager(duty, managerid, adminid);

        if (result != null) {
            return ResponseEntity.ok("Duty Assinged to Manager Successfully");
        } else {
            return ResponseEntity.badRequest().body("Manager or Admin ID not found, or assignment failed.");
        }
    }

    /**
     * CORRECTED: Now takes employeeid and adminid as parameters and calls the correct service method.
     */
    @PutMapping("/assigndutytoemployee")
    public ResponseEntity<String> assignDutyToEmployee(@RequestBody Duty duty, @RequestParam Long empid, @RequestParam int adminid, @RequestHeader("Authorization") String authHeader) {
        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body("Access Denied! Admin privileges required");
        }

        // Removed: Employee e = new Employee(); and Admin a = new Admin();
        // FIXED TYPO: Now calls assignDutyByAdminToEmployee
        Duty result = dutyService.assignDutyByAdminToEmployee(duty, empid, adminid);

        if (result != null) {
            return ResponseEntity.ok("Duty Assinged to Employee Successfully");
        } else {
            return ResponseEntity.badRequest().body("Employee or Admin ID not found, or assignment failed.");
        }
    }

    @PutMapping("/updateempaccstatus")
    public ResponseEntity<String> updateEmployeeAccountStatus(@RequestParam Long empid, @RequestParam String status,@RequestHeader("Authorization") String authHeader) {
        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body("Access Denied! Admin privileges required");
        }

        String message = managerService.updateEmployeeAccountStatus(empid, status.toUpperCase());
        return ResponseEntity.ok(message);
    }

    // --- REMAINING ORIGINAL ENDPOINTS ---

    @GetMapping("/viewallapplications")
    public ResponseEntity<List<Leave>> viewAllLeaveApplications(@RequestHeader("Authorization") String authHeader) {
        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body(null);
        }

        List<Leave> leaves = adminService.viewAllLeaveApplications();
        return ResponseEntity.ok(leaves);
    }

    @DeleteMapping("/deleteemployee")
    public ResponseEntity<String> deleteEmployee(@RequestParam Long eid,@RequestHeader("Authorization") String authHeader) {
        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body("Access Denied! Admin privileges required");
        }

        String res = adminService.deleteEmployee(eid);
        return ResponseEntity.ok(res);
    }

    @DeleteMapping("/deletemanager")
    public ResponseEntity<String> deleteManager(@RequestParam Long mid,@RequestHeader("Authorization") String authHeader) {
        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body("Access Denied! Admin privileges required");
        }

        String res = adminService.deleteManager(mid);
        return ResponseEntity.ok(res);
    }

    @GetMapping("/viewemployeeduties")
    public ResponseEntity<List<Duty>> viewEmployeeAssingedDuties(@RequestParam Long eid,@RequestHeader("Authorization") String authHeader) {
        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body(null);
        }

        List<Duty> duties = dutyService.viewAllDutiesofEmployee(eid);
        return ResponseEntity.ok(duties);
    }

    @GetMapping("/viewassingeddutiesbymanager")
    public ResponseEntity<List<Duty>> getDutiesAssingedByManager(@RequestParam Long mid,@RequestHeader("Authorization") String authHeader) {
        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body(null);
        }
        List<Duty> duties = dutyService.viewDutiesAssignedByManager(mid);
        return ResponseEntity.ok(duties);
    }

    @GetMapping("/viewassingeddutiesbyadmin")
    public ResponseEntity<List<Duty>> getDutiesAssingedByAdmin(@RequestParam int id,@RequestHeader("Authorization") String authHeader) {
        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body(null);
        }
        List<Duty> duties = dutyService.viewDutiesAssignedByAdmin(id);
        return ResponseEntity.ok(duties);
    }

    @GetMapping("/managercount")
    public ResponseEntity<Long> getManagerCount(@RequestHeader("Authorization") String authHeader) {
        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body(null);
        }

        return ResponseEntity.ok(adminService.managercount());
    }

    @PutMapping("/approveallpending")
    public ResponseEntity<String> approveAllPending(@RequestHeader("Authorization") String authHeader) {
        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body("Access Denied! Admin privileges required");
        }

        int count = managerService.approveAllPendingEmployees();

        return ResponseEntity.ok(count + " Employee account(s) approved successfully.");
    }

    @GetMapping("/employeecount")
    public ResponseEntity<Long> getEmployeeCount(@RequestHeader("Authorization") String authHeader) {
        if(!isAuthorized(authHeader, "ADMIN")) {
            return ResponseEntity.status(403).body(null);
        }

        return ResponseEntity.ok(adminService.employeecount());
    }
}