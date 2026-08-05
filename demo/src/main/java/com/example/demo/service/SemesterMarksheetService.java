package com.example.demo.service;

import com.example.demo.entity.SemesterMarksheet;
import com.example.demo.repository.SemesterMarksheetRepository;
import com.example.demo.util.HashUtil;
import com.example.demo.util.PDFGeneratorUtil;
import com.example.demo.util.QRCodeUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.image.BufferedImage;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;

import java.io.ByteArrayInputStream;
import javax.imageio.ImageIO;

@Service
public class SemesterMarksheetService {

    private final SemesterMarksheetRepository repository;
    private final BlockchainService blockchainService;

    @Value("${marksheet.verification.base-url:http://localhost:8080/api/marksheet/verify}")
    private String verificationBaseUrl;

    public SemesterMarksheetService(
            SemesterMarksheetRepository repository,
            BlockchainService blockchainService
    ) {
        this.repository = repository;
        this.blockchainService = blockchainService;
    }

    /* =====================================================
     * FIND ALL MARKSHEETS
     * ===================================================== */
    public List<SemesterMarksheet> findAll() {
        return repository.findAll();
    }

    /* =====================================================
     * FIND BY ID
     * ===================================================== */
    public SemesterMarksheet findById(Long id) {
        return repository.findById(id).orElse(null);
    }

    /* =====================================================
     * CREATE NEW MARKSHEET (PDF + QR + HASH + BLOCKCHAIN)
     * ===================================================== */
    @Transactional
    public SemesterMarksheet create(SemesterMarksheet input, String collegeLogoBase64) throws Exception {

        input.setCreatedAt(LocalDateTime.now());

        // Decode and store logo bytes (if provided)
        if (collegeLogoBase64 != null && !collegeLogoBase64.trim().isEmpty()) {
            byte[] logoBytes = decodeBase64Image(collegeLogoBase64);
            input.setCollegeLogo(logoBytes);
        }

        // Save initial record
        SemesterMarksheet saved = repository.save(input);

        /* ===============================
         * Build logo image for PDF
         * =============================== */
        BufferedImage logoImage = null;
        if (saved.getCollegeLogo() != null) {
            logoImage = ImageIO.read(new ByteArrayInputStream(saved.getCollegeLogo()));
        }

        /* ===============================
         * 1) PROVISIONAL PDF (no QR)
         * =============================== */
        byte[] provisionalPdf =
                PDFGeneratorUtil.generateSemesterMarksheet(saved, logoImage, null);

        String provisionalHash = HashUtil.sha256(provisionalPdf);

        /* ===============================
         * 2) VERIFICATION URL
         * =============================== */
        String verificationUrl =
                verificationBaseUrl + "/" + saved.getId() + "?token=" + provisionalHash;

        /* ===============================
         * 3) QR IMAGE
         * =============================== */
        BufferedImage qrImage = QRCodeUtil.generateQRCodeImage(verificationUrl, 250, 250);

        /* ===============================
         * 4) FINAL PDF (with QR)
         * =============================== */
        byte[] finalPdf =
                PDFGeneratorUtil.generateSemesterMarksheet(saved, logoImage, qrImage);

        String finalHash = HashUtil.sha256(finalPdf);

        /* ===============================
         * 5) STORE PDF + FINAL HASH
         * =============================== */
        saved.setPdfBytes(finalPdf);
        saved.setSha256Hash(finalHash);
        saved.setUpdatedAt(LocalDateTime.now());
        saved = repository.save(saved);

        /* ===============================
         * 6) BLOCKCHAIN ENTRY
         * =============================== */
        blockchainService.addEntry(saved.getId(), finalHash);

        return saved;
    }

    /* =====================================================
     * DELETE
     * ===================================================== */
    public void delete(Long id) {
        repository.deleteById(id);
    }

    /* =====================================================
     * Base64 → byte[] (logo support)
     * ===================================================== */
    private byte[] decodeBase64Image(String base64) {

        String pureBase64 = base64;

        // Handles formats like:
        // data:image/png;base64,iVBORw0KGgoAAA...
        if (base64.contains(",")) {
            pureBase64 = base64.substring(base64.indexOf(',') + 1);
        }

        return Base64.getDecoder().decode(pureBase64);
    }
}
