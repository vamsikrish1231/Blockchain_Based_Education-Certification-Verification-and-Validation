package com.example.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "bonafide_blockchain_entry")
public class BlockchainEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Which bonafide document this block belongs to */
    private Long documentId;

    /** SHA-256 hash of the block data (PDF hash) */
    @Column(length = 128)
    private String dataHash;

    /** Hash of the previous block */
    @Column(length = 128)
    private String previousHash;

    /** Hash of this block (dataHash + previousHash + timestamp + index + nonce) */
    @Column(length = 128)
    private String blockHash;

    private Long indexInChain;

    private LocalDateTime timestamp;

    /** Basic proof-of-work (optional) */
    private long nonce;

    public BlockchainEntry() {}

    // Getters / Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getDocumentId() { return documentId; }
    public void setDocumentId(Long documentId) { this.documentId = documentId; }

    public String getDataHash() { return dataHash; }
    public void setDataHash(String dataHash) { this.dataHash = dataHash; }

    public String getPreviousHash() { return previousHash; }
    public void setPreviousHash(String previousHash) { this.previousHash = previousHash; }

    public String getBlockHash() { return blockHash; }
    public void setBlockHash(String blockHash) { this.blockHash = blockHash; }

    public Long getIndexInChain() { return indexInChain; }
    public void setIndexInChain(Long indexInChain) { this.indexInChain = indexInChain; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }

    public long getNonce() { return nonce; }
    public void setNonce(long nonce) { this.nonce = nonce; }
}
