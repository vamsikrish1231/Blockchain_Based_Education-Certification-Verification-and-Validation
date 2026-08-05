package com.example.demo.controller;

import com.example.demo.entity.BlockchainEntry;
import com.example.demo.entity.SemesterMarksheet;
import com.example.demo.service.BlockchainService;
import com.example.demo.service.SemesterMarksheetService;
import com.example.demo.util.HashUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/marksheet/verify")
public class MarksVerificationController {

    private final SemesterMarksheetService service;
    private final BlockchainService blockchainService;

    public MarksVerificationController(SemesterMarksheetService service, BlockchainService blockchainService) {
        this.service = service;
        this.blockchainService = blockchainService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> verify(@PathVariable Long id, @RequestParam(required = false) String token) {
        SemesterMarksheet m = service.findById(id);
        if (m == null) return ResponseEntity.badRequest().body("Document not found");

        byte[] pdf = m.getPdfBytes();
        if (pdf == null) return ResponseEntity.badRequest().body("No PDF stored for this document");

        String computed = HashUtil.sha256(pdf);
        boolean matchStored = computed.equalsIgnoreCase(m.getSha256Hash());
        boolean tokenMatches = token == null || token.equalsIgnoreCase(m.getSha256Hash());

        String status = matchStored ? "REAL" : "TAMPERED";
        List<BlockchainEntry> chain = blockchainService.getAllEntries();

        VerificationResponse resp = new VerificationResponse(m.getId(), status, matchStored, m.getSha256Hash(), computed, tokenMatches, chain);
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<?> verifyPdf(@PathVariable Long id, @RequestParam(required = false) String token) {
        SemesterMarksheet m = service.findById(id);
        if (m == null) return ResponseEntity.badRequest().body("Document not found");

        byte[] pdf = m.getPdfBytes();
        if (pdf == null) return ResponseEntity.badRequest().body("No PDF stored for this document");

        String computed = HashUtil.sha256(pdf);
        boolean matchStored = computed.equalsIgnoreCase(m.getSha256Hash());

        if (!matchStored) {
            return ResponseEntity.status(403).body("Certificate has been tampered with");
        }

        return ResponseEntity.ok()
                .header("Content-Disposition", "inline; filename=\"marksheet_" + id + ".pdf\"")
                .contentType(org.springframework.http.MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    public static class VerificationResponse {
        public Long documentId;
        public String status;
        public boolean hashMatchesStored;
        public String storedHash;
        public String computedHash;
        public boolean tokenMatches;
        public Object blockchainEntries;

        public VerificationResponse(Long documentId, String status, boolean hashMatchesStored, String storedHash, String computedHash, boolean tokenMatches, Object blockchainEntries) {
            this.documentId = documentId;
            this.status = status;
            this.hashMatchesStored = hashMatchesStored;
            this.storedHash = storedHash;
            this.computedHash = computedHash;
            this.tokenMatches = tokenMatches;
            this.blockchainEntries = blockchainEntries;
        }
    }
}
