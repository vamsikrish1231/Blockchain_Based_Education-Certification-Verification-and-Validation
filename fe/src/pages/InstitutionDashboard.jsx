// InstitutionDashboard.jsx
import React, { useEffect, useRef, useState } from "react";
import { Container, Navbar, Nav, Row, Col, Card, Button, Table, Form, Badge, Spinner, Alert, ListGroup } from "react-bootstrap";
import { gsap } from "gsap";
import { FaUniversity, FaUpload, FaCertificate, FaUsers, FaCheckCircle, FaClock, FaChartLine, FaShieldAlt } from "react-icons/fa";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
ChartJS.register(ArcElement, Tooltip, Legend);

// Custom CSS for animations
const customStyles = `
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }
  
  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }
  
  .inst-card {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }
  
  .inst-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
    transition: left 0.5s;
  }
  
  .inst-card:hover::before {
    left: 100%;
  }
  
  .inst-card:hover {
    transform: translateY(-8px) scale(1.02);
    box-shadow: 0 12px 24px rgba(0,0,0,0.15) !important;
  }
  
  .table-row-hover {
    transition: all 0.2s ease;
  }
  
  .table-row-hover:hover {
    background: linear-gradient(90deg, rgba(102, 126, 234, 0.05), transparent) !important;
    transform: translateX(4px);
  }
  
  .nav-link {
    position: relative;
    transition: all 0.3s ease;
  }
  
  .nav-link::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 50%;
    width: 0;
    height: 2px;
    background: #667eea;
    transition: all 0.3s ease;
    transform: translateX(-50%);
  }
  
  .nav-link:hover::after {
    width: 80%;
  }
  
  .badge-pulse {
    animation: pulse 2s infinite;
  }
  
  .icon-float {
    animation: float 3s ease-in-out infinite;
  }
  
  .btn-modern {
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }
  
  .btn-modern::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    border-radius: 50%;
    background: rgba(255,255,255,0.3);
    transform: translate(-50%, -50%);
    transition: width 0.6s, height 0.6s;
  }
  
  .btn-modern:hover::before {
    width: 300px;
    height: 300px;
  }
  
  .content-fade {
    animation: fadeIn 0.5s ease;
  }
  
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  .glass-effect {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
  }
`;

const InstitutionDashboard = () => {
  const topRef = useRef(null);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    // Inject custom styles
    const styleSheet = document.createElement("style");
    styleSheet.innerText = customStyles;
    document.head.appendChild(styleSheet);

    gsap.from(topRef.current, { opacity: 0, y: -10, duration: 0.6 });
    gsap.from(".inst-card", { opacity: 0, y: 18, stagger: 0.12, duration: 0.6 });

    // Get user info from localStorage
    const userEmail = localStorage.getItem('userEmail') || localStorage.getItem('email');
    const userFullName = localStorage.getItem('userName') || localStorage.getItem('fullName');
    setUserName(userFullName || userEmail || 'Admin');

    return () => {
      if (styleSheet.parentNode) {
        styleSheet.parentNode.removeChild(styleSheet);
      }
    };
  }, []);

  // Active tab management
  const [activeTab, setActiveTab] = useState("students");

  // Students state
  const [students, setStudents] = useState([]);
  const [stuLoading, setStuLoading] = useState(false);
  const [stuError, setStuError] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Verifiers state
  const [verifiers, setVerifiers] = useState([]);
  const [verLoading, setVerLoading] = useState(false);
  const [verError, setVerError] = useState("");
  const [selectedVerifier, setSelectedVerifier] = useState(null);

  // Semester (Marksheet) state
  const [marksheets, setMarksheets] = useState([]);
  const [msLoading, setMsLoading] = useState(false);
  const [msError, setMsError] = useState("");
  const [selectedMarksheet, setSelectedMarksheet] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");


  const [marksheetForm, setMarksheetForm] = useState({
    collegeName: "",
    registerNumber: "",
    examMonthYear: "",
    folioNumber: "",
    candidateName: "",
    dateOfBirth: "",
    gender: "",
    publicationDate: "",
    programmeAndBranch: "",
    subjects: [
      { sem: "", subjectCode: "", subjectTitle: "", credits: "", grade: "", attCode: "", result: "" },
    ],
    creditsRegistered: "",
    creditsEarned: "",
    sgpa: "",
    totalCreditsEarned: "",
    cgpa: "",
    mediumInstruction: "",
    signature: "",
    date: "",
    collegeLogoBase64: "",
  });

  useEffect(() => {
    if (activeTab === "overview") {
      fetchStudents();
      fetchVerifiers();
      fetchAllMarkSheets();
      fetchGraduations();
      fetchAllBonafides();
    }
    if (activeTab === "students") fetchStudents();
    if (activeTab === "verifiers") fetchVerifiers();
    if (activeTab === "semester") fetchAllMarkSheets();
    if (activeTab === "graduation") fetchGraduations();
    if (activeTab === "bonafide") fetchAllBonafides();
  }, [activeTab]);

  const fetchStudents = async () => {
    setStuError("");
    setStuLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/student");
      if (!res.ok) throw new Error(`Failed to fetch students: ${res.status}`);
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : (data ? [data] : []));
    } catch (err) {
      setStuError(err.message || "Failed to load students");
    } finally {
      setStuLoading(false);
    }
  };

  const fetchStudentById = async (id) => {
    setStuError("");
    setSelectedStudent(null);
    try {
      const res = await fetch(`http://localhost:8080/api/student/${id}`);
      if (!res.ok) throw new Error(`Failed to fetch student ${id}`);
      const data = await res.json();
      setSelectedStudent(data);
    } catch (err) {
      setStuError(err.message || "Failed to load student details");
    }
  };

  const fetchVerifiers = async () => {
    setVerError("");
    setVerLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/verifier");
      if (!res.ok) throw new Error(`Failed to fetch verifiers: ${res.status}`);
      const data = await res.json();
      setVerifiers(Array.isArray(data) ? data : (data ? [data] : []));
    } catch (err) {
      setVerError(err.message || "Failed to load verifiers");
    } finally {
      setVerLoading(false);
    }
  };

  const fetchVerifierById = async (id) => {
    setVerError("");
    setSelectedVerifier(null);
    try {
      const res = await fetch(`http://localhost:8080/api/verifier/${id}`);
      if (!res.ok) throw new Error(`Failed to fetch verifier ${id}`);
      const data = await res.json();
      setSelectedVerifier(data);
    } catch (err) {
      setVerError(err.message || "Failed to load verifier details");
    }
  };

  // Marksheet APIs
  const fetchAllMarkSheets = async () => {
    setMsError("");
    setMsLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/marksheet/all");
      if (!res.ok) throw new Error(`Failed to fetch marksheets: ${res.status}`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data ? [data] : []);
      setMarksheets(list);
    } catch (err) {
      setMsError(err.message || "Failed to load marksheets");
    } finally {
      setMsLoading(false);
    }
  };

  const fetchMarksheetById = async (id) => {
    setMsError("");
    setSelectedMarksheet(null);
    try {
      const res = await fetch(`http://localhost:8080/api/marksheet/${id}`);
      if (!res.ok) throw new Error(`Failed to fetch marksheet ${id}`);
      const data = await res.json();
      setSelectedMarksheet(data);
    } catch (err) {
      setMsError(err.message || "Failed to load marksheet details");
    }
  };

  const verifyMarksheet = async (id) => {
    setMsError("");
    try {
      const res = await fetch(`http://localhost:8080/api/marksheet/verify/${id}`);
      if (!res.ok) throw new Error(`Failed to verify marksheet ${id}`);
      const data = await res.json();
      setVerificationResult(data);
      await fetchAllMarkSheets();
    } catch (err) {
      setMsError(err.message || "Failed to verify marksheet");
    }
  };

  const openVerifiedPdf = (id) => {
    const url = `http://localhost:8080/api/marksheet/verify/${id}/pdf`;
    window.open(url, "_blank");
  };

  const downloadMarksheetPdf = (id) => {
    const url = `http://localhost:8080/api/marksheet/${id}/pdf`;
    window.open(url, "_blank");
  };

  // Graduation APIs
  const updateGraduationField = (field, value) => {
    setGraduationForm((prev) => ({ ...prev, [field]: value }));
  };

  const fetchGraduations = async () => {
    setGradError("");
    setGradLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/graduation");
      if (!res.ok) throw new Error(`Failed to fetch graduations: ${res.status}`);
      const data = await res.json();
      setGraduations(Array.isArray(data) ? data : (data ? [data] : []));
    } catch (err) {
      setGradError(err.message || "Failed to load graduations");
    } finally {
      setGradLoading(false);
    }
  };

  const submitGraduation = async (e) => {
    e.preventDefault();
    setGradError("");
    setGradLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/graduation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(graduationForm),
      });
      if (!res.ok) throw new Error(`Failed to submit graduation: ${res.status}`);
      await fetchGraduations();
      setGraduationForm({
        collegeName: "",
        studentName: "",
        degreeName: "",
        graduationDate: "",
        designationLeft: "",
        designationRight: "",
        department: "",
        logoBase64: "",
        watermarkBase64: "",
      });
    } catch (err) {
      setGradError(err.message || "Failed to submit graduation");
    } finally {
      setGradLoading(false);
    }
  };

  const fetchGraduationById = async (id) => {
    setGradError("");
    setSelectedGraduation(null);
    try {
      const res = await fetch(`http://localhost:8080/api/graduation/${id}`);
      if (!res.ok) throw new Error(`Failed to fetch graduation ${id}`);
      const data = await res.json();
      setSelectedGraduation(data);
    } catch (err) {
      setGradError(err.message || "Failed to load graduation detail");
    }
  };

  const verifyGraduation = async (id) => {
    setGradError("");
    try {
      const res = await fetch(`http://localhost:8080/api/graduation/verify/${id}`);
      if (!res.ok) throw new Error(`Failed to verify graduation ${id}`);
      const data = await res.json();
      setGradVerificationResult(data);
      await fetchGraduations();
    } catch (err) {
      setGradError(err.message || "Failed to verify graduation");
    }
  };

  const openGraduationVerifiedPdf = (id) => {
    const url = `http://localhost:8080/api/graduation/verify/${id}/pdf`;
    window.open(url, "_blank");
  };

  const downloadGraduationPdf = (id) => {
    const url = `http://localhost:8080/api/graduation/${id}/pdf`;
    window.open(url, "_blank");
  };

  // Bonafide API functions
  const fetchAllBonafides = async () => {
    setBonError("");
    setBonLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/bonafide");
      if (!res.ok) throw new Error(`Failed to fetch bonafides: ${res.status}`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data ? [data] : []);
      setBonafides(list);
    } catch (err) {
      setBonError(err.message || "Failed to load bonafides");
    } finally {
      setBonLoading(false);
    }
  };

  const fetchBonafideById = async (id) => {
    setBonError("");
    setSelectedBonafide(null);
    try {
      const res = await fetch(`http://localhost:8080/api/bonafide/${id}`);
      if (!res.ok) throw new Error(`Failed to fetch bonafide ${id}`);
      const data = await res.json();
      setSelectedBonafide(data);
    } catch (err) {
      setBonError(err.message || "Failed to load bonafide details");
    }
  };

  const verifyBonafide = async (id) => {
    setBonError("");
    try {
      const res = await fetch(`http://localhost:8080/api/verify/${id}`);
      if (!res.ok) throw new Error(`Failed to verify bonafide ${id}`);
      const data = await res.json();
      setBonVerificationResult(data);
      await fetchAllBonafides();
    } catch (err) {
      setBonError(err.message || "Failed to verify bonafide");
    }
  };

  const openVerifiedBonafidePdf = (id) => {
    const url = `http://localhost:8080/api/verify/${id}/pdf`;
    window.open(url, "_blank");
  };

  const downloadBonafidePdf = (id) => {
    const url = `http://localhost:8080/api/bonafide/${id}/pdf`;
    window.open(url, "_blank");
  };

  const updateBonafideField = (field, value) => {
    setBonafideForm((prev) => ({ ...prev, [field]: value }));
  };

  const submitBonafide = async (e) => {
    e.preventDefault();
    setBonError("");
    setBonLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/bonafide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bonafideForm),
      });
      if (!res.ok) throw new Error(`Failed to submit bonafide: ${res.status}`);
      await fetchAllBonafides();
      setBonafideForm({
        collegeName: "",
        collegeAddress: "",
        department: "",
        collegeLogo: "",
        studentName: "",
        registrationNo: "",
        courseName: "",
        year: "",
      });
    } catch (err) {
      setBonError(err.message || "Failed to submit bonafide");
    } finally {
      setBonLoading(false);
    }
  };

  // Marksheet form helpers
  const updateFormField = (field, value) => {
    setMarksheetForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateSubjectField = (index, field, value) => {
    setMarksheetForm((prev) => {
      const subjects = [...prev.subjects];
      subjects[index] = { ...subjects[index], [field]: value };
      return { ...prev, subjects };
    });
  };

  const addSubjectRow = () => {
    setMarksheetForm((prev) => ({
      ...prev,
      subjects: [...prev.subjects, { sem: "", subjectCode: "", subjectTitle: "", credits: "", grade: "", attCode: "", result: "" }],
    }));
  };

  const removeSubjectRow = (index) => {
    setMarksheetForm((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((_, i) => i !== index),
    }));
  };

  const submitMarksheet = async (e) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");
    setSubmitLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/marksheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(marksheetForm),
      });
      if (!res.ok) throw new Error(`Failed to submit marksheet: ${res.status}`);
      const data = await res.json();
      setSubmitSuccess(`Marksheet created with ID ${data.id}`);
      await fetchAllMarkSheets();
    } catch (err) {
      setSubmitError(err.message || "Failed to submit marksheet");
    } finally {
      setSubmitLoading(false);
    }
  };

  // Verification result state
  const [verificationResult, setVerificationResult] = useState(null);
  const clearVerification = () => setVerificationResult(null);

  // Graduation Certificates state
  const [graduations, setGraduations] = useState([]);
  const [gradLoading, setGradLoading] = useState(false);
  const [gradError, setGradError] = useState("");
  const [selectedGraduation, setSelectedGraduation] = useState(null);
  const [gradVerificationResult, setGradVerificationResult] = useState(null);
  const clearGradVerification = () => setGradVerificationResult(null);

  const [graduationForm, setGraduationForm] = useState({
    collegeName: "",
    studentName: "",
    degreeName: "",
    graduationDate: "",
    designationLeft: "",
    designationRight: "",
    department: "",
    logoBase64: "",
    watermarkBase64: "",
  });

  // Bonafide state
  const [bonafides, setBonafides] = useState([]);
  const [bonLoading, setBonLoading] = useState(false);
  const [bonError, setBonError] = useState("");
  const [selectedBonafide, setSelectedBonafide] = useState(null);
  const [bonVerificationResult, setBonVerificationResult] = useState(null);
  const clearBonVerification = () => setBonVerificationResult(null);

  const [bonafideForm, setBonafideForm] = useState({
    collegeName: "",
    collegeAddress: "",
    department: "",
    collegeLogo: "",
    studentName: "",
    registrationNo: "",
    courseName: "",
    year: "",
  });

  const pieData = { labels: ["Verified", "Pending", "Rejected"], datasets: [{ data: [720, 120, 30], backgroundColor: ["#0d6efd", "#ffc107", "#dc3545"] }] };

  return (
    <>
      <Navbar bg="white" expand="lg" fixed="top" ref={topRef} className="shadow-sm glass-effect" style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
        <Container>
          <Navbar.Brand className="fw-bold" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontSize: '1.3rem'
          }}>
            <FaUniversity className="me-2 icon-float" style={{ color: '#667eea' }} />
            Institution Portal
          </Navbar.Brand>
          <Nav className="ms-auto align-items-center">
            <Nav.Link
              href="#"
              className={`me-3 ${activeTab === 'overview' ? 'fw-bold text-primary' : ''}`}
              onClick={(e) => { e.preventDefault(); setActiveTab('overview') }}
              style={{ transition: 'all 0.3s ease' }}
            >
              Overview
            </Nav.Link>
            <Nav.Link
              href="#"
              className={`me-3 ${activeTab === 'students' ? 'fw-bold text-primary' : ''}`}
              onClick={(e) => { e.preventDefault(); setActiveTab('students') }}
            >
              Students
            </Nav.Link>
            <Nav.Link
              href="#"
              className={`me-3 ${activeTab === 'verifiers' ? 'fw-bold text-primary' : ''}`}
              onClick={(e) => { e.preventDefault(); setActiveTab('verifiers') }}
            >
              Verifiers
            </Nav.Link>
            <Nav.Link
              href="#"
              className={`me-3 ${activeTab === 'semester' ? 'fw-bold text-primary' : ''}`}
              onClick={(e) => { e.preventDefault(); setActiveTab('semester') }}
            >
              Semester
            </Nav.Link>
            <Nav.Link
              href="#"
              className={`me-3 ${activeTab === 'graduation' ? 'fw-bold text-primary' : ''}`}
              onClick={(e) => { e.preventDefault(); setActiveTab('graduation') }}
            >
              Graduation
            </Nav.Link>
            <Nav.Link
              href="#"
              className={`me-3 ${activeTab === 'bonafide' ? 'fw-bold text-primary' : ''}`}
              onClick={(e) => { e.preventDefault(); setActiveTab('bonafide') }}
            >
              Bonafide
            </Nav.Link>
            <Button
              variant="outline-primary"
              className="btn-modern"
              onClick={() => { localStorage.clear(); window.location.href = '/'; }}
              style={{ borderRadius: '20px', padding: '6px 20px' }}
            >
              Sign Out
            </Button>
          </Nav>
        </Container>
      </Navbar>

      <div style={{
        paddingTop: 88,
        paddingBottom: 40,
        background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        minHeight: '100vh'
      }}>
        <Container>
          {activeTab === 'overview' && (
            <div className="content-fade">
              <Row className="mb-4">
                <Col md={8}>
                  <h3 className="mb-0 fw-bold" style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    Welcome, {userName}! 👋
                  </h3>
                  <p className="text-muted mt-2">
                    <FaChartLine className="me-2" />
                    Dashboard statistics and insights
                  </p>
                </Col>
                <Col md={4} className="text-end">
                  <Badge bg="success" className="px-3 py-2 badge-pulse" style={{ borderRadius: '20px', fontSize: '0.9rem' }}>
                    <FaCheckCircle className="me-1" /> System Live
                  </Badge>
                </Col>
              </Row>

              <Row className="g-4 mb-4">
                <Col md={3}>
                  <Card className="p-4 inst-card shadow-sm border-0" style={{
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white'
                  }}>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <div className="small mb-2 opacity-75">Total Students</div>
                        <div className="fw-bold" style={{ fontSize: '2rem' }}>{students.length}</div>
                        <div className="small mt-2 opacity-75">
                          <FaClock className="me-1" />Enrolled
                        </div>
                      </div>
                      <div className="p-3 bg-white bg-opacity-25 rounded-circle">
                        <FaUsers size={24} />
                      </div>
                    </div>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="p-4 inst-card shadow-sm border-0" style={{
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                    color: 'white'
                  }}>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <div className="small mb-2 opacity-75">Verifiers</div>
                        <div className="fw-bold" style={{ fontSize: '2rem' }}>{verifiers.length}</div>
                        <div className="small mt-2 opacity-75">
                          <FaClock className="me-1" />Active
                        </div>
                      </div>
                      <div className="p-3 bg-white bg-opacity-25 rounded-circle">
                        <FaShieldAlt size={24} />
                      </div>
                    </div>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="p-4 inst-card shadow-sm border-0" style={{
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    color: 'white'
                  }}>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <div className="small mb-2 opacity-75">Marksheets</div>
                        <div className="fw-bold" style={{ fontSize: '2rem' }}>{marksheets.length}</div>
                        <div className="small mt-2 opacity-75">
                          <FaClock className="me-1" />Issued
                        </div>
                      </div>
                      <div className="p-3 bg-white bg-opacity-25 rounded-circle">
                        <FaCertificate size={24} />
                      </div>
                    </div>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="p-4 inst-card shadow-sm border-0" style={{
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    color: 'white'
                  }}>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <div className="small mb-2 opacity-75">Certificates</div>
                        <div className="fw-bold" style={{ fontSize: '2rem' }}>{graduations.length + bonafides.length}</div>
                        <div className="small mt-2 opacity-75">
                          <FaClock className="me-1" />Total
                        </div>
                      </div>
                      <div className="p-3 bg-white bg-opacity-25 rounded-circle">
                        <FaCertificate size={24} />
                      </div>
                    </div>
                  </Card>
                </Col>
              </Row>

              <Row className="g-4 mb-4">
                <Col md={6}>
                  <Card className="p-4 shadow border-0 inst-card" style={{ borderRadius: 16 }}>
                    <h6 className="mb-4 fw-bold">
                      <FaChartLine className="me-2 text-primary" />
                      Document Distribution
                    </h6>
                    <div style={{ height: 300 }}>
                      <Pie data={pieData} options={{ maintainAspectRatio: false }} />
                    </div>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className="p-4 shadow border-0 inst-card" style={{ borderRadius: 16 }}>
                    <h6 className="mb-4 fw-bold">
                      <FaUpload className="me-2 text-success" />
                      Quick Actions
                    </h6>
                    <ListGroup variant="flush">
                      <ListGroup.Item
                        action
                        onClick={() => setActiveTab('semester')}
                        className="border-0 rounded mb-2 table-row-hover"
                        style={{ padding: '12px 16px', cursor: 'pointer' }}
                      >
                        <FaUpload className="me-3 text-primary" />
                        <strong>Create Semester Marksheet</strong>
                      </ListGroup.Item>
                      <ListGroup.Item
                        action
                        onClick={() => setActiveTab('graduation')}
                        className="border-0 rounded mb-2 table-row-hover"
                        style={{ padding: '12px 16px', cursor: 'pointer' }}
                      >
                        <FaCertificate className="me-3 text-success" />
                        <strong>Issue Graduation Certificate</strong>
                      </ListGroup.Item>
                      <ListGroup.Item
                        action
                        onClick={() => setActiveTab('bonafide')}
                        className="border-0 rounded mb-2 table-row-hover"
                        style={{ padding: '12px 16px', cursor: 'pointer' }}
                      >
                        <FaCertificate className="me-3 text-warning" />
                        <strong>Generate Bonafide Certificate</strong>
                      </ListGroup.Item>
                      <ListGroup.Item
                        action
                        onClick={() => setActiveTab('students')}
                        className="border-0 rounded mb-2 table-row-hover"
                        style={{ padding: '12px 16px', cursor: 'pointer' }}
                      >
                        <FaUsers className="me-3 text-info" />
                        <strong>Manage Students</strong>
                      </ListGroup.Item>
                      <ListGroup.Item
                        action
                        onClick={() => setActiveTab('verifiers')}
                        className="border-0 rounded table-row-hover"
                        style={{ padding: '12px 16px', cursor: 'pointer' }}
                      >
                        <FaShieldAlt className="me-3 text-secondary" />
                        <strong>Manage Verifiers</strong>
                      </ListGroup.Item>
                    </ListGroup>
                  </Card>
                </Col>
              </Row>

              <Row>
                <Col>
                  <Card className="shadow border-0 inst-card" style={{ borderRadius: 16 }}>
                    <Card.Body className="p-4">
                      <h6 className="mb-4 fw-bold">
                        <FaClock className="me-2 text-primary" />
                        Recent Activity
                      </h6>
                      <Table responsive hover className="mb-0">
                        <thead style={{ background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))' }}>
                          <tr>
                            <th className="border-0 py-3">Type</th>
                            <th className="border-0 py-3">Name</th>
                            <th className="border-0 py-3">Date</th>
                            <th className="border-0 py-3">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {marksheets.slice(0, 5).map((m) => (
                            <tr key={`ms-${m.id}`} className="table-row-hover">
                              <td className="py-3">
                                <Badge bg="primary" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                  Marksheet
                                </Badge>
                              </td>
                              <td className="py-3 fw-bold">{m.candidateName}</td>
                              <td className="py-3 text-muted">{new Date(m.createdAt).toLocaleDateString()}</td>
                              <td className="py-3">
                                <Badge bg="success" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                  <FaCheckCircle className="me-1" />Issued
                                </Badge>
                              </td>
                            </tr>
                          ))}
                          {graduations.slice(0, 3).map((g) => (
                            <tr key={`grad-${g.id}`} className="table-row-hover">
                              <td className="py-3">
                                <Badge bg="success" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                  Graduation
                                </Badge>
                              </td>
                              <td className="py-3 fw-bold">{g.studentName}</td>
                              <td className="py-3 text-muted">{new Date(g.createdAt).toLocaleDateString()}</td>
                              <td className="py-3">
                                <Badge bg="success" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                  <FaCheckCircle className="me-1" />Issued
                                </Badge>
                              </td>
                            </tr>
                          ))}
                          {bonafides.slice(0, 2).map((b) => (
                            <tr key={`bon-${b.id}`} className="table-row-hover">
                              <td className="py-3">
                                <Badge bg="warning" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                  Bonafide
                                </Badge>
                              </td>
                              <td className="py-3 fw-bold">{b.studentName || '—'}</td>
                              <td className="py-3 text-muted">{new Date(b.createdAt).toLocaleDateString()}</td>
                              <td className="py-3">
                                <Badge bg="success" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                  <FaCheckCircle className="me-1" />Issued
                                </Badge>
                              </td>
                            </tr>
                          ))}
                          {(marksheets.length === 0 && graduations.length === 0 && bonafides.length === 0) && (
                            <tr>
                              <td colSpan={4} className="text-center py-5">
                                <FaClock size={48} className="mb-3 opacity-25" />
                                <p className="text-muted mb-0">No recent activity</p>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </Table>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>
          )}

          {activeTab === 'students' && (
            <div className="content-fade">
              <Row className="mb-4 align-items-center">
                <Col>
                  <h4 className="mb-0 fw-bold" style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    <FaUsers className="me-2" style={{ color: '#667eea' }} />
                    Students
                  </h4>
                  <p className="text-muted mt-2 mb-0">Manage enrolled students and their information</p>
                </Col>
                <Col className="text-end">
                  <Button
                    variant="primary"
                    className="btn-modern shadow-sm"
                    onClick={fetchStudents}
                    disabled={stuLoading}
                    style={{ borderRadius: '12px', padding: '10px 24px' }}
                  >
                    {stuLoading ? <Spinner size="sm" className="me-2" /> : <FaCheckCircle className="me-2" />}
                    Refresh
                  </Button>
                </Col>
              </Row>

              {stuError && (
                <Alert variant="danger" className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                  <strong>Error:</strong> {stuError}
                </Alert>
              )}

              {stuLoading ? (
                <Card className="border-0 shadow" style={{ borderRadius: 16 }}>
                  <Card.Body className="text-center py-5">
                    <Spinner animation="border" variant="primary" />
                    <p className="text-muted mt-3 mb-0">Loading students...</p>
                  </Card.Body>
                </Card>
              ) : (
                <Row>
                  <Col>
                    <Card className="shadow border-0" style={{ borderRadius: 16 }}>
                      <Card.Body className="p-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                          <h6 className="mb-0 fw-bold">All Students ({students.length})</h6>
                          <Badge style={{
                            borderRadius: '12px',
                            padding: '8px 16px',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                          }}>
                            {students.length} Total
                          </Badge>
                        </div>
                        {students.length === 0 ? (
                          <div className="text-center py-5">
                            <FaUsers size={64} className="mb-3 opacity-25" />
                            <p className="text-muted mb-0">No students found</p>
                          </div>
                        ) : (
                          <Row className="g-3">
                            {students.map((s) => (
                              <Col md={6} lg={4} key={s.id}>
                                <Card className="inst-card border-0 shadow-sm h-100" style={{ borderRadius: '12px' }}>
                                  <Card.Body className="p-3">
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                      <Badge bg="light" text="dark" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                        #{s.id}
                                      </Badge>
                                      <Badge bg="info" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                        {s.studentId}
                                      </Badge>
                                    </div>
                                    <h6 className="fw-bold mb-2">{s.fullName}</h6>
                                    <p className="text-muted small mb-3">{s.emailId}</p>
                                    <Button
                                      size="sm"
                                      variant="outline-primary"
                                      className="btn-modern w-100"
                                      onClick={() => fetchStudentById(s.id)}
                                      style={{ borderRadius: '10px', padding: '8px 16px' }}
                                    >
                                      View Details
                                    </Button>
                                  </Card.Body>
                                </Card>
                              </Col>
                            ))}
                          </Row>
                        )}

                        {selectedStudent && (
                          <Card className="mt-4 border-0 shadow-sm" style={{
                            borderRadius: 16,
                            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05), rgba(118, 75, 162, 0.05))'
                          }}>
                            <Card.Body className="p-4">
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="mb-0 fw-bold">
                                  <FaUsers className="me-2" style={{ color: '#667eea' }} />
                                  Student Details
                                </h6>
                                <Button
                                  size="sm"
                                  variant="outline-secondary"
                                  onClick={() => setSelectedStudent(null)}
                                  style={{ borderRadius: '10px' }}
                                >
                                  Close
                                </Button>
                              </div>
                              <Row>
                                <Col md={6}>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">ID</small>
                                    <Badge bg="primary" style={{ borderRadius: '8px' }}>#{selectedStudent.id}</Badge>
                                  </div>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Full Name</small>
                                    <strong>{selectedStudent.fullName}</strong>
                                  </div>
                                </Col>
                                <Col md={6}>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Student ID</small>
                                    <Badge bg="info" style={{ borderRadius: '8px' }}>{selectedStudent.studentId}</Badge>
                                  </div>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Email</small>
                                    <strong>{selectedStudent.emailId}</strong>
                                  </div>
                                </Col>
                              </Row>
                            </Card.Body>
                          </Card>
                        )}
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              )}
            </div>
          )}

          {activeTab === 'verifiers' && (
            <div className="content-fade">
              <Row className="mb-4 align-items-center">
                <Col>
                  <h4 className="mb-0 fw-bold" style={{
                    background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    <FaShieldAlt className="me-2" style={{ color: '#43e97b' }} />
                    Verifiers
                  </h4>
                  <p className="text-muted mt-2 mb-0">Manage document verifiers and organizations</p>
                </Col>
                <Col className="text-end">
                  <Button
                    variant="success"
                    className="btn-modern shadow-sm"
                    onClick={fetchVerifiers}
                    disabled={verLoading}
                    style={{ borderRadius: '12px', padding: '10px 24px' }}
                  >
                    {verLoading ? <Spinner size="sm" className="me-2" /> : <FaCheckCircle className="me-2" />}
                    Refresh
                  </Button>
                </Col>
              </Row>

              {verError && (
                <Alert variant="danger" className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                  <strong>Error:</strong> {verError}
                </Alert>
              )}

              {verLoading ? (
                <Card className="border-0 shadow" style={{ borderRadius: 16 }}>
                  <Card.Body className="text-center py-5">
                    <Spinner animation="border" variant="success" />
                    <p className="text-muted mt-3 mb-0">Loading verifiers...</p>
                  </Card.Body>
                </Card>
              ) : (
                <Row>
                  <Col>
                    <Card className="shadow border-0" style={{ borderRadius: 16 }}>
                      <Card.Body className="p-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                          <h6 className="mb-0 fw-bold">All Verifiers ({verifiers.length})</h6>
                          <Badge style={{
                            borderRadius: '12px',
                            padding: '8px 16px',
                            background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
                          }}>
                            {verifiers.length} Total
                          </Badge>
                        </div>
                        {verifiers.length === 0 ? (
                          <div className="text-center py-5">
                            <FaShieldAlt size={64} className="mb-3 opacity-25" />
                            <p className="text-muted mb-0">No verifiers found</p>
                          </div>
                        ) : (
                          <Row className="g-3">
                            {verifiers.map((v) => (
                              <Col md={6} lg={4} key={v.id}>
                                <Card className="inst-card border-0 shadow-sm h-100" style={{ borderRadius: '12px' }}>
                                  <Card.Body className="p-3">
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                      <Badge bg="light" text="dark" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                        #{v.id}
                                      </Badge>
                                      <FaShieldAlt className="text-success" size={24} />
                                    </div>
                                    <h6 className="fw-bold mb-2">{v.fullName}</h6>
                                    <p className="text-muted small mb-1">
                                      <FaShieldAlt className="me-2" size={12} />
                                      {v.organizationName}
                                    </p>
                                    <p className="text-muted small mb-3">{v.verifierEmail}</p>
                                    <Button
                                      size="sm"
                                      variant="outline-success"
                                      className="btn-modern w-100"
                                      onClick={() => fetchVerifierById(v.id)}
                                      style={{ borderRadius: '10px', padding: '8px 16px' }}
                                    >
                                      View Details
                                    </Button>
                                  </Card.Body>
                                </Card>
                              </Col>
                            ))}
                          </Row>
                        )}

                        {selectedVerifier && (
                          <Card className="mt-4 border-0 shadow-sm" style={{
                            borderRadius: 16,
                            background: 'linear-gradient(135deg, rgba(67, 233, 123, 0.05), rgba(56, 249, 215, 0.05))'
                          }}>
                            <Card.Body className="p-4">
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="mb-0 fw-bold">
                                  <FaShieldAlt className="me-2 text-success" />
                                  Verifier Details
                                </h6>
                                <Button
                                  size="sm"
                                  variant="outline-secondary"
                                  onClick={() => setSelectedVerifier(null)}
                                  style={{ borderRadius: '10px' }}
                                >
                                  Close
                                </Button>
                              </div>
                              <Row>
                                <Col md={6}>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">ID</small>
                                    <Badge bg="success" style={{ borderRadius: '8px' }}>#{selectedVerifier.id}</Badge>
                                  </div>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Full Name</small>
                                    <strong>{selectedVerifier.fullName}</strong>
                                  </div>
                                </Col>
                                <Col md={6}>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Organization</small>
                                    <strong>{selectedVerifier.organizationName}</strong>
                                  </div>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Email</small>
                                    <strong>{selectedVerifier.verifierEmail}</strong>
                                  </div>
                                </Col>
                              </Row>
                            </Card.Body>
                          </Card>
                        )}
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              )}
            </div>
          )}

          {activeTab === 'semester' && (
            <div className="content-fade">
              <Row className="mb-4 align-items-center">
                <Col>
                  <h4 className="mb-0 fw-bold" style={{
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    <FaCertificate className="me-2" style={{ color: '#f093fb' }} />
                    Semester Marksheet
                  </h4>
                  <p className="text-muted mt-2 mb-0">Create and manage semester marksheets</p>
                </Col>
                <Col className="text-end">
                  <Button
                    variant="danger"
                    className="btn-modern shadow-sm"
                    onClick={fetchAllMarkSheets}
                    disabled={msLoading}
                    style={{ borderRadius: '12px', padding: '10px 24px' }}
                  >
                    {msLoading ? <Spinner size="sm" className="me-2" /> : <FaCheckCircle className="me-2" />}
                    Refresh
                  </Button>
                </Col>
              </Row>

              <Row className="g-4 mb-4">
                <Col md={6}>
                  <Card className="p-4 shadow border-0" style={{ borderRadius: 16 }}>
                    <h6 className="mb-4 fw-bold">
                      <FaUpload className="me-2 text-danger" />
                      Create Marksheet
                    </h6>
                    {submitError && (
                      <Alert variant="danger" className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                        <strong>Error:</strong> {submitError}
                      </Alert>
                    )}
                    {submitSuccess && (
                      <Alert variant="success" className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                        <strong>Success:</strong> {submitSuccess}
                      </Alert>
                    )}
                    <Form onSubmit={submitMarksheet}>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">College Name</Form.Label>
                            <Form.Control value={marksheetForm.collegeName} onChange={(e) => updateFormField('collegeName', e.target.value)} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Register Number</Form.Label>
                            <Form.Control value={marksheetForm.registerNumber} onChange={(e) => updateFormField('registerNumber', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Exam Month/Year</Form.Label>
                            <Form.Control value={marksheetForm.examMonthYear} onChange={(e) => updateFormField('examMonthYear', e.target.value)} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Folio Number</Form.Label>
                            <Form.Control value={marksheetForm.folioNumber} onChange={(e) => updateFormField('folioNumber', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Candidate Name</Form.Label>
                            <Form.Control value={marksheetForm.candidateName} onChange={(e) => updateFormField('candidateName', e.target.value)} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Date of Birth</Form.Label>
                            <Form.Control placeholder="DD-MMM-YYYY" value={marksheetForm.dateOfBirth} onChange={(e) => updateFormField('dateOfBirth', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Gender</Form.Label>
                            <Form.Control value={marksheetForm.gender} onChange={(e) => updateFormField('gender', e.target.value)} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Publication Date</Form.Label>
                            <Form.Control placeholder="DD-MMM-YYYY" value={marksheetForm.publicationDate} onChange={(e) => updateFormField('publicationDate', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={12}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Programme & Branch</Form.Label>
                            <Form.Control value={marksheetForm.programmeAndBranch} onChange={(e) => updateFormField('programmeAndBranch', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>

                      <div className="mt-3 mb-2">
                        <h6 className="mb-2">Subjects</h6>
                        <Table responsive hover size="sm">
                          <thead>
                            <tr>
                              <th>Sem</th><th>Code</th><th>Title</th><th>Credits</th><th>Grade</th><th>Att Code</th><th>Result</th><th></th>
                            </tr>
                          </thead>
                          <tbody>
                            {marksheetForm.subjects.map((subj, idx) => (
                              <tr key={idx}>
                                <td><Form.Control value={subj.sem} onChange={(e) => updateSubjectField(idx, 'sem', e.target.value)} /></td>
                                <td><Form.Control value={subj.subjectCode} onChange={(e) => updateSubjectField(idx, 'subjectCode', e.target.value)} /></td>
                                <td><Form.Control value={subj.subjectTitle} onChange={(e) => updateSubjectField(idx, 'subjectTitle', e.target.value)} /></td>
                                <td><Form.Control value={subj.credits} onChange={(e) => updateSubjectField(idx, 'credits', e.target.value)} /></td>
                                <td><Form.Control value={subj.grade} onChange={(e) => updateSubjectField(idx, 'grade', e.target.value)} /></td>
                                <td><Form.Control value={subj.attCode} onChange={(e) => updateSubjectField(idx, 'attCode', e.target.value)} /></td>
                                <td><Form.Control value={subj.result} onChange={(e) => updateSubjectField(idx, 'result', e.target.value)} /></td>
                                <td>
                                  <Button variant="outline-danger" size="sm" onClick={() => removeSubjectRow(idx)}>Remove</Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                        <Button variant="outline-primary" size="sm" onClick={addSubjectRow}>Add Subject</Button>
                      </div>

                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Credits Registered</Form.Label>
                            <Form.Control value={marksheetForm.creditsRegistered} onChange={(e) => updateFormField('creditsRegistered', e.target.value)} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Credits Earned</Form.Label>
                            <Form.Control value={marksheetForm.creditsEarned} onChange={(e) => updateFormField('creditsEarned', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">SGPA</Form.Label>
                            <Form.Control value={marksheetForm.sgpa} onChange={(e) => updateFormField('sgpa', e.target.value)} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Total Credits Earned</Form.Label>
                            <Form.Control value={marksheetForm.totalCreditsEarned} onChange={(e) => updateFormField('totalCreditsEarned', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">CGPA</Form.Label>
                            <Form.Control value={marksheetForm.cgpa} onChange={(e) => updateFormField('cgpa', e.target.value)} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Medium of Instruction</Form.Label>
                            <Form.Control value={marksheetForm.mediumInstruction} onChange={(e) => updateFormField('mediumInstruction', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Signature</Form.Label>
                            <Form.Control value={marksheetForm.signature} onChange={(e) => updateFormField('signature', e.target.value)} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Date</Form.Label>
                            <Form.Control placeholder="DD-MMM-YYYY" value={marksheetForm.date} onChange={(e) => updateFormField('date', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Form.Group className="mb-3">
                        <Form.Label className="small">College Logo (Base64)</Form.Label>
                        <Form.Control as="textarea" rows={4} value={marksheetForm.collegeLogoBase64} onChange={(e) => updateFormField('collegeLogoBase64', e.target.value)} />
                      </Form.Group>

                      <div className="d-flex justify-content-end">
                        <Button type="submit" variant="primary" disabled={submitLoading}>
                          {submitLoading ? (<><Spinner size="sm" className="me-2" />Submitting...</>) : 'Submit Marksheet'}
                        </Button>
                      </div>
                    </Form>
                  </Card>
                </Col>

                <Col md={6}>
                  <Card className="p-4 shadow border-0" style={{ borderRadius: 16 }}>
                    <h6 className="mb-4 fw-bold">
                      <FaCertificate className="me-2 text-danger" />
                      All Mark Sheets
                    </h6>
                    {msError && (
                      <Alert variant="danger" className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                        <strong>Error:</strong> {msError}
                      </Alert>
                    )}
                    {msLoading ? (
                      <div className="text-center py-5">
                        <Spinner animation="border" variant="danger" />
                        <p className="text-muted mt-3 mb-0">Loading marksheets...</p>
                      </div>
                    ) : (
                      <>
                        {marksheets.length === 0 ? (
                          <div className="text-center py-5">
                            <FaCertificate size={64} className="mb-3 opacity-25" />
                            <p className="text-muted mb-0">No marksheets found</p>
                          </div>
                        ) : (
                          <Row className="g-3">
                            {marksheets.map((m) => (
                              <Col md={12} key={m.id}>
                                <Card className="inst-card border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                                  <Card.Body className="p-3">
                                    <Row className="align-items-center">
                                      <Col md={8}>
                                        <div className="d-flex align-items-center mb-2">
                                          <Badge bg="light" text="dark" className="me-2" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                            #{m.id}
                                          </Badge>
                                          <h6 className="mb-0 fw-bold">{m.candidateName}</h6>
                                        </div>
                                        <div className="d-flex flex-wrap gap-2 mb-2">
                                          <small className="text-muted">
                                            <strong>College:</strong> {m.collegeName}
                                          </small>
                                          <small className="text-muted">
                                            <strong>Register:</strong> {m.registerNumber}
                                          </small>
                                          <small className="text-muted">
                                            <strong>SGPA:</strong> {m.sgpa}
                                          </small>
                                        </div>
                                        <small className="text-muted">
                                          <FaClock className="me-1" />
                                          {new Date(m.createdAt).toLocaleDateString()}
                                        </small>
                                      </Col>
                                      <Col md={4} className="text-end">
                                        <div className="d-flex flex-wrap gap-1 justify-content-end">
                                          <Button size="sm" variant="outline-primary" onClick={() => fetchMarksheetById(m.id)} style={{ borderRadius: '8px' }}>View</Button>
                                          <Button size="sm" variant="outline-success" onClick={() => verifyMarksheet(m.id)} style={{ borderRadius: '8px' }}>Verify</Button>
                                          <Button size="sm" variant="outline-info" onClick={() => downloadMarksheetPdf(m.id)} style={{ borderRadius: '8px' }}>Download</Button>
                                          <Button size="sm" variant="outline-secondary" onClick={() => openVerifiedPdf(m.id)} style={{ borderRadius: '8px' }}>Verified</Button>
                                        </div>
                                      </Col>
                                    </Row>
                                  </Card.Body>
                                </Card>
                              </Col>
                            ))}
                          </Row>
                        )}

                        {selectedMarksheet && (
                          <Card className="mt-3">
                            <Card.Body>
                              <h6>Marksheet Details</h6>
                              <p><strong>ID:</strong> {selectedMarksheet.id}</p>
                              <p><strong>College:</strong> {selectedMarksheet.collegeName}</p>
                              <p><strong>Candidate:</strong> {selectedMarksheet.candidateName}</p>
                              <p><strong>Register #:</strong> {selectedMarksheet.registerNumber}</p>
                              <p><strong>Exam:</strong> {selectedMarksheet.examMonthYear}</p>
                              <p><strong>SGPA:</strong> {selectedMarksheet.sgpa}</p>
                              <p><strong>CGPA:</strong> {selectedMarksheet.cgpa}</p>
                              <p><strong>Hash:</strong> {(selectedMarksheet.sha256Hash) || "—"}</p>
                              <p><strong>Created:</strong> {selectedMarksheet.createdAt}</p>
                              <p><strong>Updated:</strong> {selectedMarksheet.updatedAt}</p>
                            </Card.Body>
                          </Card>
                        )}

                        {verificationResult && (
                          <Card className="mt-3">
                            <Card.Body>
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <h6 className="mb-0">Verification Result</h6>
                                <div>
                                  <Badge bg={verificationResult.status === 'REAL' ? 'success' : 'danger'} className="me-2">{verificationResult.status}</Badge>
                                  <Button size="sm" variant="outline-secondary" onClick={clearVerification}>Clear</Button>
                                </div>
                              </div>
                              <Row className="mb-2">
                                <Col md={6}>
                                  <p className="mb-1"><strong>Document ID:</strong> {verificationResult.documentId}</p>
                                  <p className="mb-1"><strong>Hash Matches Stored:</strong> {String(verificationResult.hashMatchesStored)}</p>
                                  <p className="mb-1"><strong>Token Matches:</strong> {String(verificationResult.tokenMatches)}</p>
                                </Col>
                                <Col md={6}>
                                  <p className="mb-1"><strong>Stored Hash:</strong> {verificationResult.storedHash}</p>
                                  <p className="mb-1"><strong>Computed Hash:</strong> {verificationResult.computedHash}</p>
                                </Col>
                              </Row>
                              <h6 className="mt-3">Blockchain Entries</h6>
                              <Table responsive hover size="sm" className="mt-2">
                                <thead>
                                  <tr>
                                    <th>ID</th>
                                    <th>Doc ID</th>
                                    <th>Data Hash</th>
                                    <th>Prev Hash</th>
                                    <th>Block Hash</th>
                                    <th>Index</th>
                                    <th>Timestamp</th>
                                    <th>Nonce</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(verificationResult.blockchainEntries || []).map((b) => (
                                    <tr key={`${b.id}-${b.indexInChain}`}>
                                      <td>{b.id}</td>
                                      <td>{b.documentId}</td>
                                      <td className="text-truncate" style={{ maxWidth: 200 }}>{b.dataHash || '—'}</td>
                                      <td className="text-truncate" style={{ maxWidth: 200 }}>{b.previousHash || '—'}</td>
                                      <td className="text-truncate" style={{ maxWidth: 200 }}>{b.blockHash || '—'}</td>
                                      <td>{b.indexInChain}</td>
                                      <td className="text-truncate" style={{ maxWidth: 180 }}>{b.timestamp}</td>
                                      <td>{b.nonce}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </Table>
                            </Card.Body>
                          </Card>
                        )}
                      </>
                    )}
                  </Card>
                </Col>
              </Row>
            </div>
          )}

          {activeTab === 'graduation' && (
            <div className="content-fade">
              <Row className="mb-4 align-items-center">
                <Col>
                  <h4 className="mb-0 fw-bold" style={{
                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    <FaCertificate className="me-2" style={{ color: '#4facfe' }} />
                    Graduation Certificates
                  </h4>
                  <p className="text-muted mt-2 mb-0">Create and manage graduation certificates</p>
                </Col>
                <Col className="text-end">
                  <Button
                    variant="info"
                    className="btn-modern shadow-sm"
                    onClick={fetchGraduations}
                    disabled={gradLoading}
                    style={{ borderRadius: '12px', padding: '10px 24px' }}
                  >
                    {gradLoading ? <Spinner size="sm" className="me-2" /> : <FaCheckCircle className="me-2" />}
                    Refresh
                  </Button>
                </Col>
              </Row>

              <Row className="g-4 mb-4">
                <Col md={6}>
                  <Card className="p-4 shadow border-0" style={{ borderRadius: 16 }}>
                    <h6 className="mb-4 fw-bold">
                      <FaUpload className="me-2 text-info" />
                      Create Certificate
                    </h6>
                    {gradError && (
                      <Alert variant="danger" className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                        <strong>Error:</strong> {gradError}
                      </Alert>
                    )}
                    <Form onSubmit={submitGraduation}>
                      <Row>
                        <Col md={12}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">College Name</Form.Label>
                            <Form.Control value={graduationForm.collegeName} onChange={(e) => updateGraduationField('collegeName', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Student Name</Form.Label>
                            <Form.Control value={graduationForm.studentName} onChange={(e) => updateGraduationField('studentName', e.target.value)} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Degree Name</Form.Label>
                            <Form.Control value={graduationForm.degreeName} onChange={(e) => updateGraduationField('degreeName', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Graduation Date</Form.Label>
                            <Form.Control placeholder="e.g., 4th November 2020" value={graduationForm.graduationDate} onChange={(e) => updateGraduationField('graduationDate', e.target.value)} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Department</Form.Label>
                            <Form.Control value={graduationForm.department} onChange={(e) => updateGraduationField('department', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Designation (Left)</Form.Label>
                            <Form.Control value={graduationForm.designationLeft} onChange={(e) => updateGraduationField('designationLeft', e.target.value)} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Designation (Right)</Form.Label>
                            <Form.Control value={graduationForm.designationRight} onChange={(e) => updateGraduationField('designationRight', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Form.Group className="mb-2">
                        <Form.Label className="small">Logo (Base64)</Form.Label>
                        <Form.Control as="textarea" rows={3} placeholder="data:image/png;base64,..." value={graduationForm.logoBase64} onChange={(e) => updateGraduationField('logoBase64', e.target.value)} />
                      </Form.Group>
                      <Form.Group className="mb-3">
                        <Form.Label className="small">Watermark (Base64)</Form.Label>
                        <Form.Control as="textarea" rows={3} placeholder="data:image/png;base64,..." value={graduationForm.watermarkBase64} onChange={(e) => updateGraduationField('watermarkBase64', e.target.value)} />
                      </Form.Group>
                      <div className="d-flex justify-content-end">
                        <Button type="submit" variant="primary" disabled={gradLoading}>
                          {gradLoading ? (<><Spinner size="sm" className="me-2" />Submitting...</>) : 'Submit Certificate'}
                        </Button>
                      </div>
                    </Form>
                  </Card>
                </Col>

                <Col md={6}>
                  <Card className="p-4 shadow border-0" style={{ borderRadius: 16 }}>
                    <h6 className="mb-4 fw-bold">
                      <FaCertificate className="me-2 text-info" />
                      All Certificates
                    </h6>
                    {gradError && (
                      <Alert variant="danger" className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                        <strong>Error:</strong> {gradError}
                      </Alert>
                    )}
                    {gradLoading ? (
                      <div className="text-center py-5">
                        <Spinner animation="border" variant="info" />
                        <p className="text-muted mt-3 mb-0">Loading certificates...</p>
                      </div>
                    ) : (
                      <>
                        {graduations.length === 0 ? (
                          <div className="text-center py-5">
                            <FaCertificate size={64} className="mb-3 opacity-25" />
                            <p className="text-muted mb-0">No certificates found</p>
                          </div>
                        ) : (
                          <Row className="g-3">
                            {graduations.map((c) => (
                              <Col md={12} key={c.id}>
                                <Card className="inst-card border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                                  <Card.Body className="p-3">
                                    <Row className="align-items-center">
                                      <Col md={8}>
                                        <div className="d-flex align-items-center mb-2">
                                          <Badge bg="light" text="dark" className="me-2" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                            #{c.id}
                                          </Badge>
                                          <h6 className="mb-0 fw-bold">{c.studentName}</h6>
                                        </div>
                                        <div className="d-flex flex-wrap gap-2 mb-2">
                                          <small className="text-muted">
                                            <strong>College:</strong> {c.collegeName}
                                          </small>
                                          <small className="text-muted">
                                            <strong>Degree:</strong> {c.degreeName}
                                          </small>
                                          <small className="text-muted">
                                            <strong>Department:</strong> {c.department}
                                          </small>
                                        </div>
                                        <small className="text-muted">
                                          <FaClock className="me-1" />
                                          {c.graduationDate}
                                        </small>
                                      </Col>
                                      <Col md={4} className="text-end">
                                        <div className="d-flex flex-wrap gap-1 justify-content-end">
                                          <Button size="sm" variant="outline-primary" onClick={() => fetchGraduationById(c.id)} style={{ borderRadius: '8px' }}>View</Button>
                                          <Button size="sm" variant="outline-success" onClick={() => verifyGraduation(c.id)} style={{ borderRadius: '8px' }}>Verify</Button>
                                          <Button size="sm" variant="outline-info" onClick={() => downloadGraduationPdf(c.id)} style={{ borderRadius: '8px' }}>Download</Button>
                                          <Button size="sm" variant="outline-secondary" onClick={() => openGraduationVerifiedPdf(c.id)} style={{ borderRadius: '8px' }}>Verified</Button>
                                        </div>
                                      </Col>
                                    </Row>
                                  </Card.Body>
                                </Card>
                              </Col>
                            ))}
                          </Row>
                        )}

                        {selectedGraduation && (
                          <Card className="mt-3">
                            <Card.Body>
                              <h6>Certificate Details</h6>
                              <p><strong>ID:</strong> {selectedGraduation.id}</p>
                              <p><strong>College:</strong> {selectedGraduation.collegeName}</p>
                              <p><strong>Student:</strong> {selectedGraduation.studentName}</p>
                              <p><strong>Degree:</strong> {selectedGraduation.degreeName}</p>
                              <p><strong>Date:</strong> {selectedGraduation.graduationDate}</p>
                              <p><strong>Department:</strong> {selectedGraduation.department}</p>
                              <p><strong>Hash:</strong> {selectedGraduation.sha256Hash || '—'}</p>
                              <div className="d-flex justify-content-end">
                                <Button size="sm" variant="outline-secondary" onClick={() => setSelectedGraduation(null)}>Close</Button>
                              </div>
                            </Card.Body>
                          </Card>
                        )}

                        {gradVerificationResult && (
                          <Card className="mt-3">
                            <Card.Body>
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <h6 className="mb-0">Verification Result</h6>
                                <div>
                                  <Badge bg={gradVerificationResult.status === 'REAL' ? 'success' : 'danger'} className="me-2">{gradVerificationResult.status}</Badge>
                                  <Button size="sm" variant="outline-secondary" onClick={clearGradVerification}>Clear</Button>
                                </div>
                              </div>
                              <Row className="mb-2">
                                <Col md={6}>
                                  <p className="mb-1"><strong>Certificate ID:</strong> {gradVerificationResult.certificateId}</p>
                                  <p className="mb-1"><strong>Hash Matches Stored:</strong> {String(gradVerificationResult.hashMatchesStored)}</p>
                                  <p className="mb-1"><strong>Token Matches:</strong> {String(gradVerificationResult.tokenMatches)}</p>
                                </Col>
                                <Col md={6}>
                                  <p className="mb-1"><strong>Stored Hash:</strong> {gradVerificationResult.storedHash}</p>
                                  <p className="mb-1"><strong>Computed Hash:</strong> {gradVerificationResult.computedHash}</p>
                                </Col>
                              </Row>
                              <h6 className="mt-3">Blockchain Entries</h6>
                              <Table responsive hover size="sm" className="mt-2">
                                <thead>
                                  <tr>
                                    <th>ID</th>
                                    <th>Doc ID</th>
                                    <th>Data Hash</th>
                                    <th>Prev Hash</th>
                                    <th>Block Hash</th>
                                    <th>Index</th>
                                    <th>Timestamp</th>
                                    <th>Nonce</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(gradVerificationResult.blockchainEntries || []).map((b) => (
                                    <tr key={`${b.id}-${b.indexInChain}`}>
                                      <td>{b.id}</td>
                                      <td>{b.documentId}</td>
                                      <td className="text-truncate" style={{ maxWidth: 200 }}>{b.dataHash || '—'}</td>
                                      <td className="text-truncate" style={{ maxWidth: 200 }}>{b.previousHash || '—'}</td>
                                      <td className="text-truncate" style={{ maxWidth: 200 }}>{b.blockHash || '—'}</td>
                                      <td>{b.indexInChain}</td>
                                      <td className="text-truncate" style={{ maxWidth: 180 }}>{b.timestamp}</td>
                                      <td>{b.nonce}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </Table>
                            </Card.Body>
                          </Card>
                        )}
                      </>
                    )}
                  </Card>
                </Col>
              </Row>
            </div>
          )}

          {activeTab === 'bonafide' && (
            <div className="content-fade">
              <Row className="mb-4 align-items-center">
                <Col>
                  <h4 className="mb-0 fw-bold" style={{
                    background: 'linear-gradient(135deg, #ffa751 0%, #ffe259 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    <FaCertificate className="me-2" style={{ color: '#ffa751' }} />
                    Bonafide Certificates
                  </h4>
                  <p className="text-muted mt-2 mb-0">Create and manage bonafide certificates</p>
                </Col>
                <Col className="text-end">
                  <Button
                    variant="warning"
                    className="btn-modern shadow-sm"
                    onClick={fetchAllBonafides}
                    disabled={bonLoading}
                    style={{ borderRadius: '12px', padding: '10px 24px' }}
                  >
                    {bonLoading ? <Spinner size="sm" className="me-2" /> : <FaCheckCircle className="me-2" />}
                    Refresh
                  </Button>
                </Col>
              </Row>

              <Row className="g-4 mb-4">
                <Col md={6}>
                  <Card className="p-4 shadow border-0" style={{ borderRadius: 16 }}>
                    <h6 className="mb-4 fw-bold">
                      <FaUpload className="me-2 text-warning" />
                      Create Bonafide
                    </h6>
                    {bonError && (
                      <Alert variant="danger" className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                        <strong>Error:</strong> {bonError}
                      </Alert>
                    )}
                    <Form onSubmit={submitBonafide}>
                      <Row>
                        <Col md={12}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">College Name</Form.Label>
                            <Form.Control value={bonafideForm.collegeName} onChange={(e) => updateBonafideField('collegeName', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={12}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">College Address</Form.Label>
                            <Form.Control value={bonafideForm.collegeAddress} onChange={(e) => updateBonafideField('collegeAddress', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Department</Form.Label>
                            <Form.Control value={bonafideForm.department} onChange={(e) => updateBonafideField('department', e.target.value)} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Student Name</Form.Label>
                            <Form.Control value={bonafideForm.studentName} onChange={(e) => updateBonafideField('studentName', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Registration No</Form.Label>
                            <Form.Control value={bonafideForm.registrationNo} onChange={(e) => updateBonafideField('registrationNo', e.target.value)} />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Course Name</Form.Label>
                            <Form.Control value={bonafideForm.courseName} onChange={(e) => updateBonafideField('courseName', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Row>
                        <Col md={12}>
                          <Form.Group className="mb-2">
                            <Form.Label className="small">Year</Form.Label>
                            <Form.Control placeholder="e.g., 3rd Year / 5th Semester" value={bonafideForm.year} onChange={(e) => updateBonafideField('year', e.target.value)} />
                          </Form.Group>
                        </Col>
                      </Row>
                      <Form.Group className="mb-3">
                        <Form.Label className="small">College Logo (Base64)</Form.Label>
                        <Form.Control as="textarea" rows={3} placeholder="data:image/png;base64,..." value={bonafideForm.collegeLogo} onChange={(e) => updateBonafideField('collegeLogo', e.target.value)} />
                      </Form.Group>
                      <div className="d-flex justify-content-end">
                        <Button type="submit" variant="primary" disabled={bonLoading}>
                          {bonLoading ? (<><Spinner size="sm" className="me-2" />Submitting...</>) : 'Submit Bonafide'}
                        </Button>
                      </div>
                    </Form>
                  </Card>
                </Col>

                <Col md={6}>
                  <Card className="p-4 shadow border-0" style={{ borderRadius: 16 }}>
                    <h6 className="mb-4 fw-bold">
                      <FaCertificate className="me-2 text-warning" />
                      All Bonafides
                    </h6>
                    {bonError && (
                      <Alert variant="danger" className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                        <strong>Error:</strong> {bonError}
                      </Alert>
                    )}
                    {bonLoading ? (
                      <div className="text-center py-5">
                        <Spinner animation="border" variant="warning" />
                        <p className="text-muted mt-3 mb-0">Loading bonafides...</p>
                      </div>
                    ) : (
                      <>
                        {bonafides.length === 0 ? (
                          <div className="text-center py-5">
                            <FaCertificate size={64} className="mb-3 opacity-25" />
                            <p className="text-muted mb-0">No bonafides found</p>
                          </div>
                        ) : (
                          <Row className="g-3">
                            {bonafides.map((b) => (
                              <Col md={12} key={b.id}>
                                <Card className="inst-card border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                                  <Card.Body className="p-3">
                                    <Row className="align-items-center">
                                      <Col md={8}>

                                        <div className="d-flex flex-wrap gap-2 mb-2">
                                          <small className="text-muted">
                                            <strong>College:</strong> {b.collegeName || '—'}
                                          </small>
                                          <small className="text-muted">
                                            <strong>Department:</strong> {b.department || '—'}
                                          </small>
                                        </div>
                                      </Col>
                                      <Col md={4} className="text-end">
                                        <div className="d-flex flex-wrap gap-1 justify-content-end">
                                          <Button size="sm" variant="outline-primary" onClick={() => fetchBonafideById(b.id)} style={{ borderRadius: '8px' }}>View</Button>
                                          <Button size="sm" variant="outline-success" onClick={() => verifyBonafide(b.id)} style={{ borderRadius: '8px' }}>Verify</Button>
                                          <Button size="sm" variant="outline-info" onClick={() => downloadBonafidePdf(b.id)} style={{ borderRadius: '8px' }}>Download</Button>
                                          <Button size="sm" variant="outline-secondary" onClick={() => openVerifiedBonafidePdf(b.id)} style={{ borderRadius: '8px' }}>Verified</Button>
                                        </div>
                                      </Col>
                                    </Row>
                                  </Card.Body>
                                </Card>
                              </Col>
                            ))}
                          </Row>
                        )}

                        {selectedBonafide && (
                          <Card className="mt-3">
                            <Card.Body>
                              <h6>Bonafide Details</h6>
                              <p><strong>ID:</strong> {selectedBonafide.id}</p>
                              <p><strong>College:</strong> {selectedBonafide.collegeName || '—'}</p>
                              <p><strong>Address:</strong> {selectedBonafide.collegeAddress || '—'}</p>
                              <p><strong>Department:</strong> {selectedBonafide.department || '—'}</p>
                              <p><strong>Student:</strong> {selectedBonafide.studentName || '—'}</p>
                              <p><strong>Registration:</strong> {selectedBonafide.registrationNo || '—'}</p>
                              <p><strong>Course:</strong> {selectedBonafide.courseName || '—'}</p>
                              <p><strong>Year:</strong> {selectedBonafide.year || '—'}</p>
                              <p><strong>Hash:</strong> {selectedBonafide.sha256Hash || '—'}</p>
                              <p><strong>Created:</strong> {selectedBonafide.createdAt}</p>
                              <p><strong>Updated:</strong> {selectedBonafide.updatedAt}</p>
                              <div className="d-flex justify-content-end">
                                <Button size="sm" variant="outline-secondary" onClick={() => setSelectedBonafide(null)}>Close</Button>
                              </div>
                            </Card.Body>
                          </Card>
                        )}

                        {bonVerificationResult && (
                          <Card className="mt-3">
                            <Card.Body>
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <h6 className="mb-0">Verification Result</h6>
                                <div>
                                  <Badge bg={bonVerificationResult.status === 'REAL' ? 'success' : 'danger'} className="me-2">{bonVerificationResult.status}</Badge>
                                  <Button size="sm" variant="outline-secondary" onClick={clearBonVerification}>Clear</Button>
                                </div>
                              </div>
                              <Row className="mb-2">
                                <Col md={6}>
                                  <p className="mb-1"><strong>Document ID:</strong> {bonVerificationResult.documentId}</p>
                                  <p className="mb-1"><strong>Hash Matches Stored:</strong> {String(bonVerificationResult.hashMatchesStored)}</p>
                                  <p className="mb-1"><strong>Token Matches:</strong> {String(bonVerificationResult.tokenMatches)}</p>
                                </Col>
                                <Col md={6}>
                                  <p className="mb-1"><strong>Stored Hash:</strong> {bonVerificationResult.storedHash}</p>
                                  <p className="mb-1"><strong>Computed Hash:</strong> {bonVerificationResult.computedHash}</p>
                                </Col>
                              </Row>
                              <h6 className="mt-3">Blockchain Entries</h6>
                              <Table responsive hover size="sm" className="mt-2">
                                <thead>
                                  <tr>
                                    <th>ID</th>
                                    <th>Doc ID</th>
                                    <th>Data Hash</th>
                                    <th>Prev Hash</th>
                                    <th>Block Hash</th>
                                    <th>Index</th>
                                    <th>Timestamp</th>
                                    <th>Nonce</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(bonVerificationResult.blockchainEntries || []).map((b) => (
                                    <tr key={`${b.id}-${b.indexInChain}`}>
                                      <td>{b.id}</td>
                                      <td>{b.documentId}</td>
                                      <td className="text-truncate" style={{ maxWidth: 200 }}>{b.dataHash || '—'}</td>
                                      <td className="text-truncate" style={{ maxWidth: 200 }}>{b.previousHash || '—'}</td>
                                      <td className="text-truncate" style={{ maxWidth: 200 }}>{b.blockHash || '—'}</td>
                                      <td>{b.indexInChain}</td>
                                      <td className="text-truncate" style={{ maxWidth: 180 }}>{b.timestamp}</td>
                                      <td>{b.nonce}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </Table>
                            </Card.Body>
                          </Card>
                        )}
                      </>
                    )}
                  </Card>
                </Col>
              </Row>
            </div>
          )}

          {(
            activeTab !== 'students' &&
            activeTab !== 'verifiers' &&
            activeTab !== 'semester' &&
            activeTab !== 'graduation' &&
            activeTab !== 'bonafide' &&
            activeTab !== 'overview'
          ) && (
              <Row>
                <Col>
                  <Card className="p-4">
                    <h5 className="mb-0 text-capitalize">{activeTab}</h5>
                    <p className="text-muted">Content for {activeTab} will be implemented here.</p>
                  </Card>
                </Col>
              </Row>
            )}
        </Container>
      </div>
    </>
  );
};

export default InstitutionDashboard;
