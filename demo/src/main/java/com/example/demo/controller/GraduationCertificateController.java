package com.example.demo.controller;

import com.example.demo.dto.GraduationCertificateRequest;
import com.example.demo.entity.GraduationCertificate;
import com.example.demo.service.GraduationCertificateService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/graduation")
public class GraduationCertificateController {

    private final GraduationCertificateService service;

    public GraduationCertificateController(GraduationCertificateService service) {
        this.service = service;
    }

    // ---------------------------------------------------------
    // CREATE CERTIFICATE
    // ---------------------------------------------------------
    @PostMapping
    public ResponseEntity<?> create(@RequestBody GraduationCertificateRequest req) {
        try {
            GraduationCertificate saved = service.create(req);
            return ResponseEntity.ok(saved);
        } catch (Exception ex) {
            ex.printStackTrace();
            return ResponseEntity.status(500)
                    .body("Failed to create certificate: " + ex.getMessage());
        }
    }

    // ---------------------------------------------------------
    // GET ALL CERTIFICATES
    // ---------------------------------------------------------
    @GetMapping
    public ResponseEntity<List<GraduationCertificate>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    // ---------------------------------------------------------
    // GET SINGLE CERTIFICATE
    // ---------------------------------------------------------
    @GetMapping("/{id}")
    public ResponseEntity<?> getOne(@PathVariable Long id) {
        GraduationCertificate c = service.getById(id);
        if (c == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(c);
    }

    // ---------------------------------------------------------
    // DOWNLOAD PDF
    // ---------------------------------------------------------
    @GetMapping("/{id}/pdf")
    public ResponseEntity<?> downloadPdf(@PathVariable Long id) {
        GraduationCertificate c = service.getById(id);
        if (c == null) return ResponseEntity.notFound().build();

        if (c.getPdfBytes() == null)
            return ResponseEntity.badRequest().body("PDF not generated");

        HttpHeaders h = new HttpHeaders();
        h.setContentType(MediaType.APPLICATION_PDF);
        h.setContentDispositionFormData(
                "attachment",
                "graduation-certificate-" + id + ".pdf"
        );

        return ResponseEntity.ok().headers(h).body(c.getPdfBytes());
    }

    // ---------------------------------------------------------
    // DELETE CERTIFICATE
    // ---------------------------------------------------------
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
