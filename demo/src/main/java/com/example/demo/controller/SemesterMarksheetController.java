package com.example.demo.controller;

import com.example.demo.dto.SemesterMarksheetRequest;
import com.example.demo.entity.SemesterMarksheet;
import com.example.demo.service.SemesterMarksheetService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/marksheet")
public class SemesterMarksheetController {

    private final SemesterMarksheetService service;
    private final ObjectMapper mapper = new ObjectMapper();

    public SemesterMarksheetController(SemesterMarksheetService service) {
        this.service = service;
    }

    /* --------------------------------------------------------
     * CREATE MARKSHEET
     * -------------------------------------------------------- */
    @PostMapping
    public ResponseEntity<?> create(@RequestBody SemesterMarksheetRequest req) {
        try {
            SemesterMarksheet e = new SemesterMarksheet();

            e.setCollegeName(req.collegeName);
            e.setRegisterNumber(req.registerNumber);
            e.setExamMonthYear(req.examMonthYear);
            e.setFolioNumber(req.folioNumber);
            e.setCandidateName(req.candidateName);
            e.setDateOfBirth(req.dateOfBirth);
            e.setGender(req.gender);
            e.setPublicationDate(req.publicationDate);
            e.setProgrammeAndBranch(req.programmeAndBranch);

            String subjectsJson = mapper.writeValueAsString(req.subjects);
            e.setSubjectsJson(subjectsJson);

            e.setCreditsRegistered(req.creditsRegistered);
            e.setCreditsEarned(req.creditsEarned);
            e.setSgpa(req.sgpa);
            e.setTotalCreditsEarned(req.totalCreditsEarned);
            e.setCgpa(req.cgpa);
            e.setMediumInstruction(req.mediumInstruction);
            e.setSignature(req.signature);
            e.setDate(req.date);

            SemesterMarksheet saved = service.create(e, req.collegeLogoBase64);
            return ResponseEntity.ok(saved);

        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.status(500)
                    .body("Failed to create marksheet: " + ex.getMessage());
        }
    }

    /* --------------------------------------------------------
     * GET ALL MARKSHEETS
     * -------------------------------------------------------- */
    @GetMapping("/all")
    public ResponseEntity<List<SemesterMarksheet>> getAll() {
        List<SemesterMarksheet> list = service.findAll();
        return ResponseEntity.ok(list);
    }

    /* --------------------------------------------------------
     * GET ONE MARKSHEET BY ID
     * -------------------------------------------------------- */
    @GetMapping("/{id}")
    public ResponseEntity<?> get(@PathVariable Long id) {
        SemesterMarksheet e = service.findById(id);
        if (e == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(e);
    }

    /* --------------------------------------------------------
     * DOWNLOAD MARKSHEET PDF
     * -------------------------------------------------------- */
    @GetMapping("/{id}/pdf")
    public ResponseEntity<?> downloadPdf(@PathVariable Long id) {
        SemesterMarksheet e = service.findById(id);
        if (e == null) return ResponseEntity.notFound().build();

        byte[] pdf = e.getPdfBytes();
        if (pdf == null) return ResponseEntity.notFound().build();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "marksheet-" + id + ".pdf");

        return ResponseEntity.ok().headers(headers).body(pdf);
    }
}
