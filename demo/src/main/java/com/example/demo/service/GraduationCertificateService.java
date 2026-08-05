package com.example.demo.service;

import com.example.demo.dto.GraduationCertificateRequest;
import com.example.demo.entity.GraduationCertificate;
import com.example.demo.repository.GraduationCertificateRepository;

import com.example.demo.util.HashUtil;
import com.example.demo.util.PDFGeneratorUtil;
import com.example.demo.util.QRCodeUtil;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.imageio.ImageIO;
import java.io.ByteArrayInputStream;
import java.time.LocalDateTime;
import java.util.Base64;
import java.awt.image.BufferedImage;
import java.util.List;

@Service
public class GraduationCertificateService {

    private final GraduationCertificateRepository repo;
    private final BlockchainService blockchainService;

    @Value("${graduation.verify.base-url:http://localhost:8080/api/graduation/verify}")
    private String verifyBaseUrl;

    public GraduationCertificateService(
            GraduationCertificateRepository repo,
            BlockchainService blockchainService
    ) {
        this.repo = repo;
        this.blockchainService = blockchainService;
    }

    // ---------------------------------------------------------
    // GET ONE
    // ---------------------------------------------------------
    public GraduationCertificate getById(Long id) {
        return repo.findById(id).orElse(null);
    }

    // ---------------------------------------------------------
    // GET ALL
    // ---------------------------------------------------------
    public List<GraduationCertificate> getAll() {
        return repo.findAll();
    }

    // ---------------------------------------------------------
    // CREATE GRADUATION CERTIFICATE  (MAIN FLOW)
    // ---------------------------------------------------------
    @Transactional
    public GraduationCertificate create(GraduationCertificateRequest req) throws Exception {

        GraduationCertificate cert = new GraduationCertificate();

        // --------- MAP REQUEST → ENTITY ----------
        cert.setCollegeName(req.collegeName);
        cert.setStudentName(req.studentName);
        cert.setDegreeName(req.degreeName);
        cert.setGraduationDate(req.graduationDate);
        cert.setDepartment(req.department);
        cert.setDesignationLeft(req.designationLeft);
        cert.setDesignationRight(req.designationRight);
        cert.setCreatedAt(LocalDateTime.now());

        // --------- DECODE LOGO ----------
        BufferedImage logoImg = null;
        if (req.logoBase64 != null && !req.logoBase64.isEmpty()) {
            byte[] logoBytes = decode(req.logoBase64);
            cert.setLogoImage(logoBytes);
            logoImg = ImageIO.read(new ByteArrayInputStream(logoBytes));
        }

        // --------- DECODE WATERMARK ----------
        BufferedImage watermarkImg = null;
        if (req.watermarkBase64 != null && !req.watermarkBase64.isEmpty()) {
            byte[] wm = decode(req.watermarkBase64);
            cert.setWatermarkImage(wm);
            watermarkImg = ImageIO.read(new ByteArrayInputStream(wm));
        }

        // Save once (ID required)
        GraduationCertificate saved = repo.save(cert);

        // ---------------------------------------------------------
        // GENERATE PROVISIONAL PDF (NO QR)
        // ---------------------------------------------------------
        byte[] provisional = PDFGeneratorUtil.generateGraduationCertificate(
                saved,
                logoImg,
                watermarkImg,
                null   // no QR yet
        );

        String provisionalHash = HashUtil.sha256(provisional);

        // Verification URL (temporary token)
        String verifyUrl = verifyBaseUrl + "/" + saved.getId() + "?token=" + provisionalHash;

        // ---------------------------------------------------------
        // CREATE QR
        // ---------------------------------------------------------
        BufferedImage qrImage = QRCodeUtil.generateQRCodeImage(verifyUrl, 250, 250);

        // ---------------------------------------------------------
        // FINAL PDF (WITH QR & BARCODE)
        // ---------------------------------------------------------
        byte[] finalPdf = PDFGeneratorUtil.generateGraduationCertificate(
                saved,
                logoImg,
                watermarkImg,
                qrImage
        );

        String finalHash = HashUtil.sha256(finalPdf);

        // SAVE PDF + HASH
        saved.setPdfBytes(finalPdf);
        saved.setSha256Hash(finalHash);
        saved.setUpdatedAt(LocalDateTime.now());

        saved = repo.save(saved);

        // ---------------------------------------------------------
        // ADD BLOCKCHAIN ENTRY
        // ---------------------------------------------------------
        blockchainService.addEntry(saved.getId(), finalHash);

        return saved;
    }

    // ---------------------------------------------------------
    // DELETE
    // ---------------------------------------------------------
    public void delete(Long id) {
        repo.deleteById(id);
    }

    // ---------------------------------------------------------
    // BASE64 HELPER
    // ---------------------------------------------------------
    private byte[] decode(String base64) {
        if (base64.contains(",")) {
            base64 = base64.substring(base64.indexOf(",") + 1);
        }
        return Base64.getDecoder().decode(base64);
    }
}
