package com.example.demo.service;

import com.example.demo.entity.Verifier;
import java.util.List;

public interface VerifierService {

    Verifier register(Verifier verifier);

    Verifier login(String email, String password);

    List<Verifier> getAllVerifiers();

    Verifier getVerifierById(Long id);

    Verifier updateVerifier(Long id, Verifier updatedVerifier);

    void deleteVerifier(Long id);
}
