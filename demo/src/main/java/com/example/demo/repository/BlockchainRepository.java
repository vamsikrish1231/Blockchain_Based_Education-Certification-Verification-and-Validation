package com.example.demo.repository;

import com.example.demo.entity.BlockchainEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BlockchainRepository extends JpaRepository<BlockchainEntry, Long> {

    // Get last block (highest index)
    BlockchainEntry findTopByOrderByIndexInChainDesc();

    // Get chain from start (index ASC)
    List<BlockchainEntry> findAllByOrderByIndexInChainAsc();
}
