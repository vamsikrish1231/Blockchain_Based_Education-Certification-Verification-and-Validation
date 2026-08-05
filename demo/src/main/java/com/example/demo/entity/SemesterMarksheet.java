package com.example.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "semester_marksheet")
public class SemesterMarksheet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // basic details
    private String collegeName;

    @Lob
    @Column(columnDefinition = "LONGBLOB")
    private byte[] collegeLogo; // raw image bytes (optional)

    private String registerNumber;
    private String examMonthYear;
    private String folioNumber;
    private String candidateName;
    private String dateOfBirth;
    private String gender;
    private String publicationDate;
    private String programmeAndBranch;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String subjectsJson; // JSON array of subjects

    private String creditsRegistered;
    private String creditsEarned;
    private String sgpa;
    private String totalCreditsEarned;
    private String cgpa;
    private String mediumInstruction;
    private String signature;
    private String date;

    @Lob
    @Column(columnDefinition = "LONGBLOB")
    private byte[] pdfBytes;

    @Column(length = 128)
    private String sha256Hash;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public SemesterMarksheet() {}

    // --- Getters & Setters (only essential ones shown; add the rest) ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }

    public byte[] getCollegeLogo() { return collegeLogo; }
    public void setCollegeLogo(byte[] collegeLogo) { this.collegeLogo = collegeLogo; }

    public String getRegisterNumber() { return registerNumber; }
    public void setRegisterNumber(String registerNumber) { this.registerNumber = registerNumber; }

    public String getExamMonthYear() { return examMonthYear; }
    public void setExamMonthYear(String examMonthYear) { this.examMonthYear = examMonthYear; }

    public String getFolioNumber() { return folioNumber; }
    public void setFolioNumber(String folioNumber) { this.folioNumber = folioNumber; }

    public String getCandidateName() { return candidateName; }
    public void setCandidateName(String candidateName) { this.candidateName = candidateName; }

    public String getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(String dateOfBirth) { this.dateOfBirth = dateOfBirth; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getPublicationDate() { return publicationDate; }
    public void setPublicationDate(String publicationDate) { this.publicationDate = publicationDate; }

    public String getProgrammeAndBranch() { return programmeAndBranch; }
    public void setProgrammeAndBranch(String programmeAndBranch) { this.programmeAndBranch = programmeAndBranch; }

    public String getSubjectsJson() { return subjectsJson; }
    public void setSubjectsJson(String subjectsJson) { this.subjectsJson = subjectsJson; }

    public String getCreditsRegistered() { return creditsRegistered; }
    public void setCreditsRegistered(String creditsRegistered) { this.creditsRegistered = creditsRegistered; }

    public String getCreditsEarned() { return creditsEarned; }
    public void setCreditsEarned(String creditsEarned) { this.creditsEarned = creditsEarned; }

    public String getSgpa() { return sgpa; }
    public void setSgpa(String sgpa) { this.sgpa = sgpa; }

    public String getTotalCreditsEarned() { return totalCreditsEarned; }
    public void setTotalCreditsEarned(String totalCreditsEarned) { this.totalCreditsEarned = totalCreditsEarned; }

    public String getCgpa() { return cgpa; }
    public void setCgpa(String cgpa) { this.cgpa = cgpa; }

    public String getMediumInstruction() { return mediumInstruction; }
    public void setMediumInstruction(String mediumInstruction) { this.mediumInstruction = mediumInstruction; }

    public String getSignature() { return signature; }
    public void setSignature(String signature) { this.signature = signature; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public byte[] getPdfBytes() { return pdfBytes; }
    public void setPdfBytes(byte[] pdfBytes) { this.pdfBytes = pdfBytes; }

    public String getSha256Hash() { return sha256Hash; }
    public void setSha256Hash(String sha256Hash) { this.sha256Hash = sha256Hash; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
