# 🎓 Blockchain-Based Academic Document & Certificate Verification System

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5%2B-brightgreen.svg?logo=springboot)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-17-orange.svg?logo=openjdk)](https://www.oracle.com/java/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB.svg?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.2-646CFF.svg?logo=vite)](https://vitejs.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1.svg?logo=mysql)](https://www.mysql.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A full-stack, enterprise-grade, tamper-evident platform designed for secure academic document issuance, cryptographic storage, and instant verification. The system combines a custom **Proof-of-Work (PoW) Blockchain Ledger**, **SHA-256 Hashing**, **Dynamic PDF Generation (OpenPDF)**, and **QR Code Embedding (ZXing)** with role-based web portals for Super Admins, Institution Administrators, Students, and Third-Party Verifiers.

---

## 📌 Key Features

### 🛡️ Core Blockchain & Cryptographic Security
- **Proof-of-Work (PoW) Ledger**: Built-in block mining with customizable difficulty, genesis block generation, cryptographic nonce calculation, and block chaining.
- **SHA-256 Document Hashing**: Every issued certificate/marksheet's raw byte contents are hashed using SHA-256. The hash is immutably linked to the block ledger.
- **Tamper Detection & Verification**: Real-time validation algorithm (`isChainValid()`) that recomputes block hashes and checks chain integrity to detect document tampering immediately.
- **QR Code Authentication**: Automated QR code generation containing verification links and cryptographic tokens embedded directly onto output PDF documents.

### 📄 Academic Document Management
- **Bonafide Certificates**: Issuance, PDF rendering, student identity association, and status tracking.
- **Semester Marksheets**: Subject-wise grade recording, credit calculation, GPA/CGPA management, and formatted PDF generation.
- **Graduation Certificates**: Official degree document issuance with cryptographic tamper verification.

### 👥 Role-Based Web Portals
1. **Super Admin Portal**:
   - Manage educational institutions and system users.
   - Global analytical dashboards powered by Chart.js and Recharts.
   - Real-time blockchain ledger auditor and tamper monitoring panel.

2. **Institution Admin Portal**:
   - Student onboarding and course/marksheet registration.
   - Automated certificate generation with live PDF preview.
   - One-click blockchain block mining upon document release.

3. **Student Portal**:
   - Secure student dashboard to view academic history.
   - Instant PDF document download with embedded QR signatures.
   - Real-time verification status tracker.

4. **Verifier / Employer Portal**:
   - Public/Employer document verification interface.
   - Integrated camera QR scanner (`Quagga2` / `jsQR`) for instant barcode/QR scanning.
   - Direct PDF file upload verification with SHA-256 payload checksum matching.
   - Detailed verification audit reports (Status: `REAL` vs. `TAMPERED`).

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Frontend ["Frontend (React 19 + Vite)"]
        LP[Landing Page]
        SA[Super Admin Dashboard]
        IA[Institution Admin Dashboard]
        SD[Student Dashboard]
        VD[Verifier Dashboard + Camera QR Scanner]
    end

    subgraph Backend ["Backend (Spring Boot 3.5 / Java 17)"]
        API[REST API Controllers]
        GEN[PDF Generation Engine (OpenPDF)]
        QR[QR Code Generator (ZXing)]
        HASH[SHA-256 Cryptographic Engine]
        BC[Blockchain Service (PoW & Chain Validation)]
    end

    subgraph Storage ["Data Layer"]
        DB[(MySQL Database)]
        LEDGER[(Immutable Block Chain Ledger)]
    end

    IA -->|Issue Document| API
    API --> GEN
    API --> QR
    GEN --> HASH
    HASH --> BC
    BC -->|Mine Block & Link Hash| LEDGER
    API --> DB

    VD -->|Scan QR / Upload PDF| API
    API -->|Compare SHA-256 Hash| BC
    BC -->|Valid / Tampered Result| VD
```

---

## 🛠️ Tech Stack & Dependencies

### **Backend (`/BACKEND/demo`)**
- **Framework**: Spring Boot 3.5.7, Java 17
- **Database**: MySQL 8.0 with Spring Data JPA & Hibernate
- **PDF Generation**: LibrePDF (`com.github.librepdf:openpdf`)
- **QR Code Engine**: Google ZXing (`com.google.zxing:core`, `javase`)
- **Security & Utilities**: SHA-256 Hashing, Spring DevTools

### **Frontend (`/FRONTEND/fe`)**
- **Framework**: React 19.2, Vite 7.2
- **Routing**: React Router DOM v7
- **Styling**: Tailwind CSS v4, Bootstrap 5 (`react-bootstrap`), Lucide Icons, React Icons
- **Data Visualization**: Chart.js, Recharts, `react-chartjs-2`
- **Scanning & PDF**: Quagga2 (`@ericblade/quagga2`), jsQR, PDF.js (`pdfjs-dist`)
- **Animations**: GSAP, AOS (Animate on Scroll)

---

## 📁 Repository Structure

```
CODE/
├── BACKEND/
│   ├── demo/                      # Main Spring Boot Application
│   │   ├── src/main/java/com/example/demo/
│   │   │   ├── controller/        # REST Controllers (Verification, Bonafide, Marksheets, Admins)
│   │   │   ├── entity/            # JPA Entities (BlockchainEntry, Student, Certificates)
│   │   │   ├── repository/        # Spring Data JPA Repositories
│   │   │   ├── service/           # Business Logic & Blockchain PoW Mining Service
│   │   │   └── util/              # Cryptographic Hash & QR Utilities
│   │   ├── src/main/resources/
│   │   │   └── application.properties # Database & Server Configuration
│   │   └── pom.xml                # Maven Dependencies
│   └── SpringBoot/                # Secondary / Reference Spring Boot Module
├── FRONTEND/
│   └── fe/                        # React Frontend Application
│       ├── src/
│       │   ├── pages/             # Portal Views (SuperAdmin, Institution, Student, Verifier)
│       │   ├── App.jsx            # Application Router & Page Layouts
│       │   └── main.jsx           # React Root Entrypoint
│       ├── package.json           # Frontend Dependencies
│       └── vite.config.js         # Vite Configuration
└── README.md                      # Project Documentation
```

---

## 🚀 Getting Started

### Prerequisites
Before running the project, ensure you have the following installed:
- **Java Development Kit (JDK 17 or higher)**
- **Apache Maven 3.8+**
- **Node.js (v18+ or v20+)** & **npm**
- **MySQL Server 8.0+**

---

### 🗄️ 1. Database Setup

1. Start your local MySQL server.
2. Create a database named `bc30`:
   ```sql
   CREATE DATABASE bc30;
   ```
3. Update database credentials in `BACKEND/demo/src/main/resources/application.properties` if necessary:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/bc30?allowPublicKeyRetrieval=true&useSSL=false
   spring.datasource.username=root
   spring.datasource.password=YOUR_MYSQL_PASSWORD
   ```

---

### ⚙️ 2. Backend Setup & Launch

1. Navigate to the backend directory:
   ```bash
   cd BACKEND/demo
   ```
2. Build and package the Spring Boot application using Maven:
   ```bash
   ./mvnw clean install
   ```
   *(On Windows Command Prompt, use `mvnw.cmd clean install`)*
3. Run the application:
   ```bash
   ./mvnw spring-boot:run
   ```
   The backend API server will start on **`http://localhost:8080`**.

---

### 💻 3. Frontend Setup & Launch

1. Navigate to the frontend directory:
   ```bash
   cd FRONTEND/fe
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the application:
   ```
   http://localhost:5173
   ```

---

## 📡 API Endpoints Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/verify/{id}` | Verify document hash against stored hash and return blockchain audit trail |
| `GET` | `/api/verify/{id}/pdf` | Retrieve and stream verified PDF document (returns HTTP 403 if tampered) |
| `POST` | `/api/bonafide` | Create & issue a new Bonafide certificate and mine a new block |
| `POST` | `/api/marksheet` | Issue semester marksheet PDF & update blockchain state |
| `POST` | `/api/graduation` | Issue graduation certificate and attach cryptographic signature |
| `GET` | `/api/blockchain/chain` | Fetch the entire blockchain ledger history |
| `GET` | `/api/blockchain/validate` | Re-evaluate all block hashes & check chain integrity |

---

## 🔒 Security & Verification Workflow

1. **Document Generation**: When an institution administrator creates a document (e.g., Bonafide or Marksheet), the backend generates the official PDF using OpenPDF.
2. **SHA-256 Hashing**: The raw binary contents of the PDF are processed through SHA-256 to create a unique 64-character hash digest.
3. **Block Mining**: The hash digest is committed to the blockchain network. The service computes a Proof-of-Work nonce, attaches the previous block's hash, and saves the block.
4. **QR Code Embedding**: A QR code containing the document ID and SHA-256 token is dynamically rendered and stamped on the document.
5. **Instant Verification**: When a verifier scans the QR code or uploads the PDF:
   - The server re-computes the SHA-256 hash of the target file.
   - It compares the computed hash against the stored hash in the database and the cryptographic record in the blockchain block.
   - If even a single byte or character in the document has been altered, the hashes will fail to match, marking the document as **`TAMPERED`**.

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.
