package com.example.demo.repository;

import com.example.demo.entity.Verifier;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VerifierRepository extends JpaRepository<Verifier, Long> {

    Verifier findByVerifierEmail(String verifierEmail);
}
