package com.example.demo.repository;

import com.example.demo.entity.SemesterMarksheet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SemesterMarksheetRepository extends JpaRepository<SemesterMarksheet, Long> {
}
