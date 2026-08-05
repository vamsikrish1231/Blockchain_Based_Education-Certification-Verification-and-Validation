package com.example.demo.controller;

import com.example.demo.entity.InstituteAdmin;
import com.example.demo.service.InstituteAdminService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/admin")
public class InstituteAdminController {

    private final InstituteAdminService adminService;

    public InstituteAdminController(InstituteAdminService adminService) {
        this.adminService = adminService;
    }

    // ===== REGISTER =====
    @PostMapping("/register")
    public InstituteAdmin register(@RequestBody InstituteAdmin admin) {
        return adminService.register(admin);
    }

    // ===== LOGIN =====
    @PostMapping("/login")
    public InstituteAdmin login(@RequestParam String email, @RequestParam String password) {
        return adminService.login(email, password);
    }

    // ===== CRUD =====
    @GetMapping
    public List<InstituteAdmin> getAll() {
        return adminService.getAllAdmins();
    }

    @GetMapping("/{id}")
    public InstituteAdmin getById(@PathVariable Long id) {
        return adminService.getAdminById(id);
    }

    @PutMapping("/{id}")
    public InstituteAdmin update(@PathVariable Long id, @RequestBody InstituteAdmin admin) {
        return adminService.updateAdmin(id, admin);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable Long id) {
        adminService.deleteAdmin(id);
        return "Deleted successfully!";
    }
}
