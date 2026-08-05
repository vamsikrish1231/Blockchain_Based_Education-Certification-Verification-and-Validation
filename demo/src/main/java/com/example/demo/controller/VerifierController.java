package com.example.demo.controller;

import com.example.demo.entity.Verifier;
import com.example.demo.service.VerifierService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/verifier")
public class VerifierController {

    private final VerifierService service;

    public VerifierController(VerifierService service) {
        this.service = service;
    }

    // ===== REGISTER =====
    @PostMapping("/register")
    public Verifier register(@RequestBody Verifier verifier) {
        return service.register(verifier);
    }

    // ===== LOGIN =====
    @PostMapping("/login")
    public Verifier login(@RequestParam String email, @RequestParam String password) {
        return service.login(email, password);
    }

    // ===== CRUD =====
    @GetMapping
    public List<Verifier> getAll() {
        return service.getAllVerifiers();
    }

    @GetMapping("/{id}")
    public Verifier getById(@PathVariable Long id) {
        return service.getVerifierById(id);
    }

    @PutMapping("/{id}")
    public Verifier update(@PathVariable Long id, @RequestBody Verifier verifier) {
        return service.updateVerifier(id, verifier);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable Long id) {
        service.deleteVerifier(id);
        return "Verifier deleted successfully!";
    }
}
