package com.example.demo.service;

import com.example.demo.entity.BlockchainEntry;
import com.example.demo.repository.BlockchainRepository;
import com.example.demo.util.HashUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BlockchainService {

    private final BlockchainRepository repository;

    public BlockchainService(BlockchainRepository repository) {
        this.repository = repository;
    }

    /* --------------------------------------------------
     * CREATE A NEW BLOCK
     * -------------------------------------------------- */
    @Transactional
    public BlockchainEntry addEntry(Long documentId, String documentHash) {

        BlockchainEntry previous = repository.findTopByOrderByIndexInChainDesc();

        BlockchainEntry entry = new BlockchainEntry();
        entry.setDocumentId(documentId);
        entry.setDataHash(documentHash);
        entry.setTimestamp(LocalDateTime.now());

        if (previous == null) {
            entry.setIndexInChain(0L);
            entry.setPreviousHash("GENESIS");
        } else {
            entry.setIndexInChain(previous.getIndexInChain() + 1);
            entry.setPreviousHash(previous.getBlockHash());
        }

        // Optional PoW: difficulty = 1
        mineBlock(entry, 1);

        return repository.save(entry);
    }

    /* --------------------------------------------------
     * BLOCK HASHING LOGIC
     * -------------------------------------------------- */
    private String computeBlockHash(BlockchainEntry entry) {
        String blockData =
                entry.getIndexInChain() + "|" +
                entry.getDocumentId() + "|" +
                entry.getDataHash() + "|" +
                entry.getPreviousHash() + "|" +
                entry.getTimestamp().toString() + "|" +
                entry.getNonce();

        return HashUtil.sha256(blockData);
    }

    /* --------------------------------------------------
     * OPTIONAL PROOF OF WORK
     * -------------------------------------------------- */
    private void mineBlock(BlockchainEntry entry, int difficulty) {
        String prefix = "0".repeat(difficulty);
        long nonce = 0;

        entry.setNonce(nonce);
        String hash = computeBlockHash(entry);

        while (!hash.startsWith(prefix)) {
            nonce++;
            entry.setNonce(nonce);
            hash = computeBlockHash(entry);
        }

        entry.setBlockHash(hash);
    }

    /* --------------------------------------------------
     * VALIDATE ENTIRE CHAIN
     * -------------------------------------------------- */
    public boolean isChainValid() {
        List<BlockchainEntry> chain = repository.findAllByOrderByIndexInChainAsc();

        for (int i = 1; i < chain.size(); i++) {
            BlockchainEntry current = chain.get(i);
            BlockchainEntry previous = chain.get(i - 1);

            // 1. Check link consistency
            if (!current.getPreviousHash().equals(previous.getBlockHash())) {
                return false;
            }

            // 2. Recompute current block hash
            if (!computeBlockHash(current).equals(current.getBlockHash())) {
                return false;
            }
        }
        return true;
    }

    /* --------------------------------------------------
     * VIEW ENTIRE CHAIN
     * -------------------------------------------------- */
    public List<BlockchainEntry> getAllEntries() {
        return repository.findAllByOrderByIndexInChainAsc();
    }
}
