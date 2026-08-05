package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "student")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;  // Auto-increment DB ID

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String studentId; // Unique student ID

    @Column(nullable = false, unique = true)
    private String emailId;

    @Column(nullable = false)
    private String password;

    // ===== Constructors =====
    public Student() {}

    public Student(String fullName, String studentId, String emailId, String password) {
        this.fullName = fullName;
        this.studentId = studentId;
        this.emailId = emailId;
        this.password = password;
    }

    // ===== Getters & Setters =====
    public Long getId() { return id; }

    public void setId(Long id) { this.id = id; }

    public String getFullName() { return fullName; }

    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getStudentId() { return studentId; }

    public void setStudentId(String studentId) { this.studentId = studentId; }

    public String getEmailId() { return emailId; }

    public void setEmailId(String emailId) { this.emailId = emailId; }

    public String getPassword() { return password; }

    public void setPassword(String password) { this.password = password; }
}
