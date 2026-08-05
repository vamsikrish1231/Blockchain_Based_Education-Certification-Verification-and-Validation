package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "verifier")
public class Verifier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String organizationName;

    @Column(nullable = false, unique = true)
    private String verifierEmail;

    @Column(nullable = false)
    private String password;

    // ===== Constructors =====
    public Verifier() {}

    public Verifier(String fullName, String organizationName, String verifierEmail, String password) {
        this.fullName = fullName;
        this.organizationName = organizationName;
        this.verifierEmail = verifierEmail;
        this.password = password;
    }

    // ===== Getters & Setters =====
    public Long getId() { return id; }

    public void setId(Long id) { this.id = id; }

    public String getFullName() { return fullName; }

    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getOrganizationName() { return organizationName; }

    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }

    public String getVerifierEmail() { return verifierEmail; }

    public void setVerifierEmail(String verifierEmail) { this.verifierEmail = verifierEmail; }

    public String getPassword() { return password; }

    public void setPassword(String password) { this.password = password; }
}
