package com.example.demo.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.BlockchainEntry;
import com.example.demo.entity.Bonafide;
import com.example.demo.service.BlockchainService;
import com.example.demo.service.BonafideService;
import com.example.demo.util.HashUtil;

@RestController
@RequestMapping("/api/verify")
public class VerificationController {
    private final BonafideService bonafideService;
    private final BlockchainService blockchainService;

    public VerificationController(BonafideService bonafideService, BlockchainService blockchainService) {
        this.bonafideService = bonafideService;
        this.blockchainService = blockchainService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> verify(@PathVariable Long id, @RequestParam(required = false) String token) {
        Optional<Bonafide> opt = bonafideService.findById(id);
        if (!opt.isPresent()) {
            return ResponseEntity.badRequest().body("Document not found");
        }
        Bonafide b = opt.get();
        byte[] pdf = b.getPdfBytes();
        if (pdf == null) {
            return ResponseEntity.badRequest().body("No PDF stored for this document");
        }

        String computed = HashUtil.sha256(pdf);
        boolean matchStored = computed.equalsIgnoreCase(b.getSha256Hash());
        boolean tokenMatches = token == null || token.equalsIgnoreCase(b.getSha256Hash());

        String status = matchStored ? "REAL" : "TAMPERED";

        // return chain entries for visibility
        List<BlockchainEntry> chain = blockchainService.getAllEntries();

        VerificationResponse resp = new VerificationResponse(
                b.getId(), status, matchStored, b.getSha256Hash(), computed, tokenMatches, chain
        );
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<?> verifyPdf(@PathVariable Long id, @RequestParam(required = false) String token) {
        Optional<Bonafide> opt = bonafideService.findById(id);
        if (!opt.isPresent()) {
            return ResponseEntity.badRequest().body("Document not found");
        }
        Bonafide b = opt.get();
        byte[] pdf = b.getPdfBytes();
        if (pdf == null) {
            return ResponseEntity.badRequest().body("No PDF stored for this document");
        }

        String computed = HashUtil.sha256(pdf);
        boolean matchStored = computed.equalsIgnoreCase(b.getSha256Hash());

        if (!matchStored) {
            return ResponseEntity.status(403).body("Certificate has been tampered with");
        }

        // Return PDF with proper headers
        return ResponseEntity.ok()
                .header("Content-Disposition", "inline; filename=\"bonafide_" + id + ".pdf\"")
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
