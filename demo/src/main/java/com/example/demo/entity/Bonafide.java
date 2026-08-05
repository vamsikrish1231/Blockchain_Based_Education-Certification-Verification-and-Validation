package com.example.demo.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

@Entity
@Table(name = "bonafide")
public class Bonafide {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // College details (filled by college management)
    private String collegeName;
    private String collegeAddress;
    private String department;
    
    @Lob
    @Column(columnDefinition = "LONGBLOB")
    private byte[] collegeLogo;

    // Student fields left blank - PDF shows underscores for manual filling
    private String studentName;
    private String registrationNo;
    private String courseName;
    private String year;

    @Column(length = 128)
    private String sha256Hash;

    @Lob
    @Column(columnDefinition = "LONGBLOB")
    private byte[] pdfBytes;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Bonafide() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }

    public String getCollegeAddress() { return collegeAddress; }
    public void setCollegeAddress(String collegeAddress) { this.collegeAddress = collegeAddress; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public byte[] getCollegeLogo() { return collegeLogo; }
    public void setCollegeLogo(byte[] collegeLogo) { this.collegeLogo = collegeLogo; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getRegistrationNo() { return registrationNo; }
    public void setRegistrationNo(String registrationNo) { this.registrationNo = registrationNo; }

    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }

    public String getYear() { return year; }
    public void setYear(String year) { this.year = year; }

    public String getSha256Hash() { return sha256Hash; }
    public void setSha256Hash(String sha256Hash) { this.sha256Hash = sha256Hash; }

    public byte[] getPdfBytes() { return pdfBytes; }
    public void setPdfBytes(byte[] pdfBytes) { this.pdfBytes = pdfBytes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
