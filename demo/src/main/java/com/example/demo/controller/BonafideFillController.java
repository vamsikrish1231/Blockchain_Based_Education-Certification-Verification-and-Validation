package com.example.demo.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.BonafideForm;
import com.example.demo.entity.Bonafide;
import com.example.demo.service.BonafideService;

@RestController
@CrossOrigin("*")
@RequestMapping("/api/bonafide")
public class BonafideFillController {

    private final BonafideService bonafideService;

    public BonafideFillController(BonafideService bonafideService) {
        this.bonafideService = bonafideService;
    }

    @PostMapping("/fill")
    public ResponseEntity<?> fillAndCreate(@RequestBody BonafideForm form) {
        try {
            Bonafide b = new Bonafide();

            // map required fields
            b.setCollegeName(form.getCollegeName());
            b.setCollegeAddress(form.getCollegeAddress());
            b.setDepartment(form.getDepartment());

            // student details intentionally blank (as per your template)
            b.setStudentName(null);
            b.setRegistrationNo(null);
            b.setCourseName(null);
            b.setYear(null);

            Bonafide saved = bonafideService.create(b);
            return ResponseEntity.ok(saved);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .body("Error generating bonafide certificate: " + e.getMessage());
        }
    }
}
