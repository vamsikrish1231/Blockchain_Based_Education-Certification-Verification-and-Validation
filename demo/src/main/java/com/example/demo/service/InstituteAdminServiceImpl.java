package com.example.demo.service;

import com.example.demo.entity.InstituteAdmin;
import com.example.demo.repository.InstituteAdminRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InstituteAdminServiceImpl implements InstituteAdminService {

    private final InstituteAdminRepository adminRepository;

    public InstituteAdminServiceImpl(InstituteAdminRepository adminRepository) {
        this.adminRepository = adminRepository;
    }

    @Override
    public InstituteAdmin register(InstituteAdmin admin) {
        if (adminRepository.findByInstituteEmail(admin.getInstituteEmail()) != null) {
            throw new RuntimeException("Email already exists!");
        }
        return adminRepository.save(admin);
    }

    @Override
    public InstituteAdmin login(String email, String password) {
        InstituteAdmin admin = adminRepository.findByInstituteEmail(email);
        if (admin == null || !admin.getPassword().equals(password)) {
            throw new RuntimeException("Invalid email or password!");
        }
        return admin;
    }

    @Override
    public List<InstituteAdmin> getAllAdmins() {
        return adminRepository.findAll();
    }

    @Override
    public InstituteAdmin getAdminById(Long id) {
        return adminRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Admin not found!"));
    }

    @Override
    public InstituteAdmin updateAdmin(Long id, InstituteAdmin updatedAdmin) {
        InstituteAdmin existing = getAdminById(id);

        existing.setFullName(updatedAdmin.getFullName());
        existing.setInstituteName(updatedAdmin.getInstituteName());
        existing.setInstituteEmail(updatedAdmin.getInstituteEmail());
        existing.setPassword(updatedAdmin.getPassword());

        return adminRepository.save(existing);
    }

    @Override
    public void deleteAdmin(Long id) {
        adminRepository.deleteById(id);
    }
}
