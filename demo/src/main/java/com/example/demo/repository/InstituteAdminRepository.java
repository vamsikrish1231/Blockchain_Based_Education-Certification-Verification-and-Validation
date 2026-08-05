package com.example.demo.repository;

import com.example.demo.entity.InstituteAdmin;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InstituteAdminRepository extends JpaRepository<InstituteAdmin, Long> {

    InstituteAdmin findByInstituteEmail(String instituteEmail);
}
