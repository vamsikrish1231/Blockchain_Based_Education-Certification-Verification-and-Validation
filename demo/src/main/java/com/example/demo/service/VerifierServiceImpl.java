package com.example.demo.service;

import com.example.demo.entity.Verifier;
import com.example.demo.repository.VerifierRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VerifierServiceImpl implements VerifierService {

    private final VerifierRepository repo;

    public VerifierServiceImpl(VerifierRepository repo) {
        this.repo = repo;
    }

    @Override
    public Verifier register(Verifier verifier) {
        if (repo.findByVerifierEmail(verifier.getVerifierEmail()) != null)
            throw new RuntimeException("Email already exists!");

        return repo.save(verifier);
    }

    @Override
    public Verifier login(String email, String password) {
        Verifier verifier = repo.findByVerifierEmail(email);

        if (verifier == null || !verifier.getPassword().equals(password))
            throw new RuntimeException("Invalid email or password!");

        return verifier;
    }

    @Override
    public List<Verifier> getAllVerifiers() {
        return repo.findAll();
    }

    @Override
    public Verifier getVerifierById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Verifier not found!"));
    }

    @Override
    public Verifier updateVerifier(Long id, Verifier updated) {
        Verifier existing = getVerifierById(id);

        existing.setFullName(updated.getFullName());
        existing.setOrganizationName(updated.getOrganizationName());
        existing.setVerifierEmail(updated.getVerifierEmail());
        existing.setPassword(updated.getPassword());

        return repo.save(existing);
    }

    @Override
    public void deleteVerifier(Long id) {
        repo.deleteById(id);
    }
}
