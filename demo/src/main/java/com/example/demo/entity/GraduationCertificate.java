package com.example.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "graduation_certificate")
public class GraduationCertificate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String collegeName;

    private String studentName;

    private String degreeName;

    private String graduationDate;

    private String designationLeft;
    private String designationRight;

    @Column(length = 500)
    private String department;

    // base64 decoded image bytes
    @Lob
    private byte[] logoImage;

    @Lob
    private byte[] watermarkImage;

    // PDF
    @Lob
    private byte[] pdfBytes;

    private String sha256Hash;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // GETTERS + SETTERS
    public Long getId() { return id; }

    public void setId(Long id) { this.id = id; }

    public String getCollegeName() { return collegeName; }

    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }

    public String getStudentName() { return studentName; }

    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getDegreeName() { return degreeName; }

    public void setDegreeName(String degreeName) { this.degreeName = degreeName; }

    public String getGraduationDate() { return graduationDate; }

    public void setGraduationDate(String graduationDate) { this.graduationDate = graduationDate; }

    public String getDepartment() { return department; }

    public void setDepartment(String department) { this.department = department; }

    public String getDesignationLeft() { return designationLeft; }

    public void setDesignationLeft(String designationLeft) { this.designationLeft = designationLeft; }

    public String getDesignationRight() { return designationRight; }

    public void setDesignationRight(String designationRight) { this.designationRight = designationRight; }

    public byte[] getLogoImage() { return logoImage; }

    public void setLogoImage(byte[] logoImage) { this.logoImage = logoImage; }

    public byte[] getWatermarkImage() { return watermarkImage; }

    public void setWatermarkImage(byte[] watermarkImage) { this.watermarkImage = watermarkImage; }

    public byte[] getPdfBytes() { return pdfBytes; }

    public void setPdfBytes(byte[] pdfBytes) { this.pdfBytes = pdfBytes; }

    public String getSha256Hash() { return sha256Hash; }

    public void setSha256Hash(String sha256Hash) { this.sha256Hash = sha256Hash; }

    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
