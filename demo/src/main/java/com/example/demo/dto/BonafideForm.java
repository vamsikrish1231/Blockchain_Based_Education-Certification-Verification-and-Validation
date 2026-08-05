package com.example.demo.dto;

/**
 * DTO representing the filled bonafide request form.
 * Keep fields simple strings/booleans so JSON is easy to send from client/Postman.
 */
public class BonafideForm {
    // College details (optional — you can leave blank or prefill)
    private String collegeName;
    private String collegeAddress;

    // Student details
    private String fullName;
    private String rollOrEnrollment;
    private String course;
    private String yearOrSemester;
    private String department;
    private String contactNumber;
    private String email;

    // Purpose checkboxes
    private boolean purposePassport;
    private boolean purposeVisa;
    private boolean purposeScholarship;
    private boolean purposeBankAccount;
    private boolean purposeInternship;
    private boolean purposeEmployment;
    private boolean purposeHostel;
    private boolean purposeOther;
    private String purposeOtherText;

    // Delivery preference
    private boolean deliveryHardCopy;
    private boolean deliveryDigitalCopy;
    private String digitalEmail; // if digital chosen

    // Declaration
    private boolean declarationAccepted;
    private String studentSignature; // optional text
    private String signatureDate; // simple string, can be ISO date

    // Office use fields (optional)
    private String receivedBy;
    private String dateOfReceipt;
    private Boolean documentsVerified; // true/false/null
    private String certificateIssuedOn;
    private String issuedByStaff;

    public BonafideForm() {}

    // getters and setters for all fields

    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }

    public String getCollegeAddress() { return collegeAddress; }
    public void setCollegeAddress(String collegeAddress) { this.collegeAddress = collegeAddress; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getRollOrEnrollment() { return rollOrEnrollment; }
    public void setRollOrEnrollment(String rollOrEnrollment) { this.rollOrEnrollment = rollOrEnrollment; }

    public String getCourse() { return course; }
    public void setCourse(String course) { this.course = course; }

    public String getYearOrSemester() { return yearOrSemester; }
    public void setYearOrSemester(String yearOrSemester) { this.yearOrSemester = yearOrSemester; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getContactNumber() { return contactNumber; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public boolean isPurposePassport() { return purposePassport; }
    public void setPurposePassport(boolean purposePassport) { this.purposePassport = purposePassport; }

    public boolean isPurposeVisa() { return purposeVisa; }
    public void setPurposeVisa(boolean purposeVisa) { this.purposeVisa = purposeVisa; }

    public boolean isPurposeScholarship() { return purposeScholarship; }
    public void setPurposeScholarship(boolean purposeScholarship) { this.purposeScholarship = purposeScholarship; }

    public boolean isPurposeBankAccount() { return purposeBankAccount; }
    public void setPurposeBankAccount(boolean purposeBankAccount) { this.purposeBankAccount = purposeBankAccount; }

    public boolean isPurposeInternship() { return purposeInternship; }
    public void setPurposeInternship(boolean purposeInternship) { this.purposeInternship = purposeInternship; }

    public boolean isPurposeEmployment() { return purposeEmployment; }
    public void setPurposeEmployment(boolean purposeEmployment) { this.purposeEmployment = purposeEmployment; }

    public boolean isPurposeHostel() { return purposeHostel; }
    public void setPurposeHostel(boolean purposeHostel) { this.purposeHostel = purposeHostel; }

    public boolean isPurposeOther() { return purposeOther; }
    public void setPurposeOther(boolean purposeOther) { this.purposeOther = purposeOther; }

    public String getPurposeOtherText() { return purposeOtherText; }
    public void setPurposeOtherText(String purposeOtherText) { this.purposeOtherText = purposeOtherText; }

    public boolean isDeliveryHardCopy() { return deliveryHardCopy; }
    public void setDeliveryHardCopy(boolean deliveryHardCopy) { this.deliveryHardCopy = deliveryHardCopy; }

    public boolean isDeliveryDigitalCopy() { return deliveryDigitalCopy; }
    public void setDeliveryDigitalCopy(boolean deliveryDigitalCopy) { this.deliveryDigitalCopy = deliveryDigitalCopy; }

    public String getDigitalEmail() { return digitalEmail; }
    public void setDigitalEmail(String digitalEmail) { this.digitalEmail = digitalEmail; }

    public boolean isDeclarationAccepted() { return declarationAccepted; }
    public void setDeclarationAccepted(boolean declarationAccepted) { this.declarationAccepted = declarationAccepted; }

    public String getStudentSignature() { return studentSignature; }
    public void setStudentSignature(String studentSignature) { this.studentSignature = studentSignature; }

    public String getSignatureDate() { return signatureDate; }
    public void setSignatureDate(String signatureDate) { this.signatureDate = signatureDate; }

    public String getReceivedBy() { return receivedBy; }
    public void setReceivedBy(String receivedBy) { this.receivedBy = receivedBy; }

    public String getDateOfReceipt() { return dateOfReceipt; }
    public void setDateOfReceipt(String dateOfReceipt) { this.dateOfReceipt = dateOfReceipt; }

    public Boolean getDocumentsVerified() { return documentsVerified; }
    public void setDocumentsVerified(Boolean documentsVerified) { this.documentsVerified = documentsVerified; }

    public String getCertificateIssuedOn() { return certificateIssuedOn; }
    public void setCertificateIssuedOn(String certificateIssuedOn) { this.certificateIssuedOn = certificateIssuedOn; }

    public String getIssuedByStaff() { return issuedByStaff; }
    public void setIssuedByStaff(String issuedByStaff) { this.issuedByStaff = issuedByStaff; }
}
