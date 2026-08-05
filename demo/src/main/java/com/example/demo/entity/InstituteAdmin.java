package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "institute_admin")
public class InstituteAdmin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String instituteName;

    @Column(nullable = false, unique = true)
    private String instituteEmail;

    @Column(nullable = false)
    private String password;

    // ===== Constructors =====
    public InstituteAdmin() {}

    public InstituteAdmin(String fullName, String instituteName, String instituteEmail, String password) {
        this.fullName = fullName;
        this.instituteName = instituteName;
        this.instituteEmail = instituteEmail;
        this.password = password;
    }

    // ===== Getters/Setters =====
    public Long getId() { return id; }

    public void setId(Long id) { this.id = id; }

    public String getFullName() { return fullName; }

    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getInstituteName() { return instituteName; }

    public void setInstituteName(String instituteName) { this.instituteName = instituteName; }

    public String getInstituteEmail() { return instituteEmail; }

    public void setInstituteEmail(String instituteEmail) { this.instituteEmail = instituteEmail; }

    public String getPassword() { return password; }

    public void setPassword(String password) { this.password = password; }
}
