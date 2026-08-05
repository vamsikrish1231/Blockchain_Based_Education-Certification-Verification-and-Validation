package com.example.demo.controller;

import com.example.demo.entity.Bonafide;
import com.example.demo.service.BonafideService;
import com.example.demo.service.BlockchainService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/bonafide")
public class BonafideController {
    private final BonafideService bonafideService;
    private final BlockchainService blockchainService;

    public BonafideController(BonafideService bonafideService, BlockchainService blockchainService) {
        this.bonafideService = bonafideService;
        this.blockchainService = blockchainService;
    }

    @GetMapping
    public List<Bonafide> list() {
        return bonafideService.listAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Bonafide> get(@PathVariable Long id) {
        return bonafideService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Bonafide> create(@RequestBody Bonafide dto) throws Exception {
        Bonafide created = bonafideService.create(dto);
        return ResponseEntity.ok(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Bonafide> update(@PathVariable Long id, @RequestBody Bonafide dto) throws Exception {
        Bonafide updated = bonafideService.update(id, dto);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        bonafideService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> downloadPdf(@PathVariable Long id) {
        Optional<Bonafide> optional = bonafideService.findById(id);

        if (!optional.isPresent()) {
            return ResponseEntity.notFound().build();
        }

        Bonafide b = optional.get();
        byte[] pdf = b.getPdfBytes();

        if (pdf == null) {
            return ResponseEntity.notFound().build();
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "bonafide-" + b.getId() + ".pdf");

        return ResponseEntity
                .ok()
                .headers(headers)
                .body(pdf);
    }


    @GetMapping("/ledger")
    public ResponseEntity<?> ledger() {
        return ResponseEntity.ok(blockchainService.getAllEntries());
    }
}
