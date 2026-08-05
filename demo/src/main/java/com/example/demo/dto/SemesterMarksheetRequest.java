package com.example.demo.dto;

import java.util.List;

public class SemesterMarksheetRequest {
    public String collegeName;
    public String collegeLogoBase64; // data:[mime];base64,... or raw base64
    public String registerNumber;
    public String examMonthYear;
    public String folioNumber;
    public String candidateName;
    public String dateOfBirth;
    public String gender;
    public String publicationDate;
    public String programmeAndBranch;

    public List<SubjectEntry> subjects;

    public String creditsRegistered;
    public String creditsEarned;
    public String sgpa;
    public String totalCreditsEarned;
    public String cgpa;
    public String mediumInstruction;
    public String signature;
    public String date;

    public static class SubjectEntry {
        public String sem;
        public String subjectCode;
        public String subjectTitle;
        public String credits;
        public String grade;
        public String attCode;
        public String result;
    }
}
