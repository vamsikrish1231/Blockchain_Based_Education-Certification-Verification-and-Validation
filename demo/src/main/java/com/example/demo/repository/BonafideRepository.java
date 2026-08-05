package com.example.demo.repository;

import com.example.demo.entity.Bonafide;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BonafideRepository extends JpaRepository<Bonafide, Long> {
}
