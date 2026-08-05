package com.example.demo.controller;

import com.example.demo.entity.BlockchainEntry;
import com.example.demo.entity.GraduationCertificate;
import com.example.demo.service.BlockchainService;
import com.example.demo.service.GraduationCertificateService;
import com.example.demo.util.HashUtil;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/graduation/verify")
public class GraduationCertificateVerificationController {

    private final GraduationCertificateService service;
    private final BlockchainService blockchainService;

    public GraduationCertificateVerificationController(
            GraduationCertificateService service,
            BlockchainService blockchainService
    ) {
        this.service = service;
        this.blockchainService = blockchainService;
    }

    // ---------------------------------------------------------
    // VERIFY HASH + TOKEN
    // ---------------------------------------------------------
    @GetMapping("/{id}")
    public ResponseEntity<?> verify(
            @PathVariable Long id,
            @RequestParam(required = false) String token
    ) {
        GraduationCertificate cert = service.getById(id);
        if (cert == null)
            return ResponseEntity.badRequest().body("Certificate not found");

        byte[] pdf = cert.getPdfBytes();
        if (pdf == null)
            return ResponseEntity.badRequest().body("No PDF stored for this certificate");

        // Compute hash from stored PDF
        String computedHash = HashUtil.sha256(pdf);
        boolean matchStored = computedHash.equalsIgnoreCase(cert.getSha256Hash());
        boolean tokenMatches = token == null || token.equalsIgnoreCase(cert.getSha256Hash());

        String status = matchStored ? "REAL" : "TAMPERED";

        // Blockchain ledger
        List<BlockchainEntry> chain = blockchainService.getAllEntries();

        VerificationResponse resp = new VerificationResponse(
                cert.getId(),
                status,
                matchStored,
                cert.getSha256Hash(),
                computedHash,
                tokenMatches,
                chain
        );

        return ResponseEntity.ok(resp);
    }

    // ---------------------------------------------------------
    // STREAM PDF IF VERIFIED
    // ---------------------------------------------------------
    @GetMapping("/{id}/pdf")
    public ResponseEntity<?> viewPdf(@PathVariable Long id) {
        GraduationCertificate cert = service.getById(id);
        if (cert == null)
            return ResponseEntity.badRequest().body("Certificate not found");

        byte[] pdf = cert.getPdfBytes();
        if (pdf == null)
            return ResponseEntity.badRequest().body("No PDF stored");

        String computedHash = HashUtil.sha256(pdf);
        boolean matchStored = computedHash.equalsIgnoreCase(cert.getSha256Hash());

        if (!matchStored)
            return ResponseEntity.status(403).body("Certificate has been tampered with");

        return ResponseEntity.ok()
                .header("Content-Disposition", "inline; filename=\"graduation_" + id + ".pdf\"")
                .contentType(org.springframework.http.MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    // ---------------------------------------------------------
    // RESPONSE CLASS
    // ---------------------------------------------------------
    public static class VerificationResponse {
        public Long certificateId;
        public String status;
        public boolean hashMatchesStored;
        public String storedHash;
        public String computedHash;
        public boolean tokenMatches;
        public Object blockchainEntries;

        public VerificationResponse(
                Long certificateId,
                String status,
                boolean hashMatchesStored,
                String storedHash,
                String computedHash,
                boolean tokenMatches,
                Object blockchainEntries
        ) {
            this.certificateId = certificateId;
            this.status = status;
            this.hashMatchesStored = hashMatchesStored;
            this.storedHash = storedHash;
            this.computedHash = computedHash;
            this.tokenMatches = tokenMatches;
            this.blockchainEntries = blockchainEntries;
        }
    }
}
