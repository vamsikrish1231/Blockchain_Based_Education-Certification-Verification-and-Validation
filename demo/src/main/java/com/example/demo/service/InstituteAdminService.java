package com.example.demo.service;

import com.example.demo.entity.InstituteAdmin;
import java.util.List;

public interface InstituteAdminService {

    InstituteAdmin register(InstituteAdmin admin);

    InstituteAdmin login(String email, String password);

    List<InstituteAdmin> getAllAdmins();

    InstituteAdmin getAdminById(Long id);

    InstituteAdmin updateAdmin(Long id, InstituteAdmin updatedAdmin);

    void deleteAdmin(Long id);
}
