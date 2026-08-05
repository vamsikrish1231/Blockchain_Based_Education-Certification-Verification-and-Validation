package com.example.demo.service;

import com.example.demo.entity.Bonafide;
import com.example.demo.repository.BonafideRepository;
import com.example.demo.util.HashUtil;
import com.example.demo.util.PDFGeneratorUtil;
import com.example.demo.util.QRCodeUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.image.BufferedImage;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class BonafideService {

    private final BonafideRepository bonafideRepository;
    private final BlockchainService blockchainService;

    @Value("${bonafide.verification.base-url:http://localhost:8080/api/verify}")
    private String verificationBaseUrl;

    public BonafideService(BonafideRepository bonafideRepository, BlockchainService blockchainService) {
        this.bonafideRepository = bonafideRepository;
        this.blockchainService = blockchainService;
    }

    public List<Bonafide> listAll() {
        return bonafideRepository.findAll();
    }

    public Optional<Bonafide> findById(Long id) {
        return bonafideRepository.findById(id);
    }

    @Transactional
    public Bonafide create(Bonafide dto) throws Exception {
        dto.setCreatedAt(LocalDateTime.now());
        Bonafide saved = bonafideRepository.save(dto);
        return generateAndAttachPdf(saved);
    }

    @Transactional
    public Bonafide update(Long id, Bonafide dto) throws Exception {
        Bonafide existing = bonafideRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Not found"));

        existing.setCollegeName(dto.getCollegeName());
        existing.setCollegeAddress(dto.getCollegeAddress());
        existing.setDepartment(dto.getDepartment());
        existing.setUpdatedAt(LocalDateTime.now());

        bonafideRepository.save(existing);

        return generateAndAttachPdf(existing);
    }

    /** 🔥 CENTRALIZED PDF + QR + HASH LOGIC (removes all duplication) */
    private Bonafide generateAndAttachPdf(Bonafide saved) throws Exception {

    	// Generate provisional PDF without QR
    	byte[] provisionalPdf = PDFGeneratorUtil.generateCertificatePdf(saved, null);
    	String provisionalHash = HashUtil.sha256(provisionalPdf);

    	// Build verification URL
    	String verificationUrl =
    	        verificationBaseUrl + "/" + saved.getId() + "?token=" + provisionalHash;

    	// Generate QR
    	BufferedImage qrImage = QRCodeUtil.generateQRCodeImage(verificationUrl, 250, 250);

    	// Generate FINAL PDF with QR
    	byte[] finalPdf = PDFGeneratorUtil.generateCertificatePdf(saved, qrImage);
    	String finalHash = HashUtil.sha256(finalPdf);


        saved.setPdfBytes(finalPdf);
        saved.setSha256Hash(finalHash);
        saved.setUpdatedAt(LocalDateTime.now());
        Bonafide updated = bonafideRepository.save(saved);

        // Add to blockchain
        blockchainService.addEntry(updated.getId(), finalHash);

        return updated;
    }

    public void delete(Long id) {
        bonafideRepository.deleteById(id);
    }
}
