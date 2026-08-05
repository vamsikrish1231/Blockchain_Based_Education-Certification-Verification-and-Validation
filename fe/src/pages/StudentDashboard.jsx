// StudentDashboard.jsx
import React, { useEffect, useRef, useState } from "react";
import { Container, Navbar, Nav, Row, Col, Card, Button, Badge, ListGroup, Table, Spinner, Alert } from "react-bootstrap";
import { gsap } from "gsap";
import { FaUserCircle, FaDownload, FaQrcode, FaCertificate, FaFileAlt, FaCheckCircle, FaClock, FaChartLine, FaShieldAlt } from "react-icons/fa";
import { Pie, Bar } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from "chart.js";
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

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
  
  .student-widget {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }
  
  .student-widget::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
    transition: left 0.5s;
  }
  
  .student-widget:hover::before {
    left: 100%;
  }
  
  .student-widget:hover {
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

const StudentDashboard = () => {
  const navRef = useRef(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [userName, setUserName] = useState("");

  // Marksheet state
  const [marksheets, setMarksheets] = useState([]);
  const [msLoading, setMsLoading] = useState(false);
  const [msError, setMsError] = useState("");
  const [selectedMarksheet, setSelectedMarksheet] = useState(null);
  const [verificationResult, setVerificationResult] = useState(null);

  // Graduation state
  const [graduations, setGraduations] = useState([]);
  const [gradLoading, setGradLoading] = useState(false);
  const [gradError, setGradError] = useState("");
  const [selectedGraduation, setSelectedGraduation] = useState(null);
  const [gradVerificationResult, setGradVerificationResult] = useState(null);

  // Bonafide state
  const [bonafides, setBonafides] = useState([]);
  const [bonLoading, setBonLoading] = useState(false);
  const [bonError, setBonError] = useState("");
  const [selectedBonafide, setSelectedBonafide] = useState(null);
  const [bonVerificationResult, setBonVerificationResult] = useState(null);

  // Search states
  const [marksheetSearch, setMarksheetSearch] = useState("");
  const [graduationSearch, setGraduationSearch] = useState("");
  const [bonafideSearch, setBonafideSearch] = useState("");

  useEffect(() => {
    // Inject custom styles
    const styleSheet = document.createElement("style");
    styleSheet.innerText = customStyles;
    document.head.appendChild(styleSheet);

    gsap.from(navRef.current, { opacity: 0, y: -10, duration: 0.6 });
    gsap.from(".student-widget", { opacity: 0, y: 20, duration: 0.6, stagger: 0.12 });

    // Get user info from localStorage
    const userEmail = localStorage.getItem('userEmail') || localStorage.getItem('email');
    const userFullName = localStorage.getItem('userName') || localStorage.getItem('fullName');
    setUserName(userFullName || userEmail || 'Student');

    return () => {
      if (styleSheet.parentNode) {
        styleSheet.parentNode.removeChild(styleSheet);
      }
    };
  }, []);

  useEffect(() => {
    if (activeTab === "overview") {
      fetchAllMarksheets();
      fetchAllGraduations();
      fetchAllBonafides();
    }
    if (activeTab === "marksheets") fetchAllMarksheets();
    if (activeTab === "graduation") fetchAllGraduations();
    if (activeTab === "bonafides") fetchAllBonafides();
  }, [activeTab]);

  // Marksheet API functions
  const fetchAllMarksheets = async () => {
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
    } catch (err) {
      setMsError(err.message || "Failed to verify marksheet");
    }
  };

  const downloadMarksheetPdf = (id) => {
    const url = `http://localhost:8080/api/marksheet/${id}/pdf`;
    window.open(url, "_blank");
  };

  const openVerifiedMarksheetPdf = (id) => {
    const url = `http://localhost:8080/api/marksheet/verify/${id}/pdf`;
    window.open(url, "_blank");
  };

  const clearVerification = () => setVerificationResult(null);

  // Graduation API functions
  const fetchAllGraduations = async () => {
    setGradError("");
    setGradLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/graduation");
      if (!res.ok) throw new Error(`Failed to fetch graduations: ${res.status}`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data ? [data] : []);
      setGraduations(list);
    } catch (err) {
      setGradError(err.message || "Failed to load graduations");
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
      setGradError(err.message || "Failed to load graduation details");
    }
  };

  const verifyGraduation = async (id) => {
    setGradError("");
    try {
      const res = await fetch(`http://localhost:8080/api/graduation/verify/${id}`);
      if (!res.ok) throw new Error(`Failed to verify graduation ${id}`);
      const data = await res.json();
      setGradVerificationResult(data);
    } catch (err) {
      setGradError(err.message || "Failed to verify graduation");
    }
  };

  const downloadGraduationPdf = (id) => {
    const url = `http://localhost:8080/api/graduation/${id}/pdf`;
    window.open(url, "_blank");
  };

  const openVerifiedGraduationPdf = (id) => {
    const url = `http://localhost:8080/api/graduation/verify/${id}/pdf`;
    window.open(url, "_blank");
  };

  const clearGradVerification = () => setGradVerificationResult(null);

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
    } catch (err) {
      setBonError(err.message || "Failed to verify bonafide");
    }
  };

  const downloadBonafidePdf = (id) => {
    const url = `http://localhost:8080/api/bonafide/${id}/pdf`;
    window.open(url, "_blank");
  };

  const openVerifiedBonafidePdf = (id) => {
    const url = `http://localhost:8080/api/verify/${id}/pdf`;
    window.open(url, "_blank");
  };

  const clearBonVerification = () => setBonVerificationResult(null);

  // Filter functions
  const filteredMarksheets = marksheets.filter(m => {
    const searchLower = marksheetSearch.toLowerCase();
    return (
      m.candidateName?.toLowerCase().includes(searchLower) ||
      m.collegeName?.toLowerCase().includes(searchLower) ||
      m.registerNumber?.toLowerCase().includes(searchLower) ||
      m.examMonthYear?.toLowerCase().includes(searchLower) ||
      m.sgpa?.toString().includes(searchLower) ||
      m.cgpa?.toString().includes(searchLower)
    );
  });

  const filteredGraduations = graduations.filter(g => {
    const searchLower = graduationSearch.toLowerCase();
    return (
      g.studentName?.toLowerCase().includes(searchLower) ||
      g.collegeName?.toLowerCase().includes(searchLower) ||
      g.degreeName?.toLowerCase().includes(searchLower) ||
      g.department?.toLowerCase().includes(searchLower) ||
      g.graduationDate?.toLowerCase().includes(searchLower)
    );
  });

  const filteredBonafides = bonafides.filter(b => {
    const searchLower = bonafideSearch.toLowerCase();
    return (
      b.studentName?.toLowerCase().includes(searchLower) ||
      b.collegeName?.toLowerCase().includes(searchLower) ||
      b.department?.toLowerCase().includes(searchLower) ||
      b.registrationNo?.toLowerCase().includes(searchLower) ||
      b.courseName?.toLowerCase().includes(searchLower) ||
      b.year?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <>
      <Navbar bg="white" fixed="top" ref={navRef} className="shadow-sm glass-effect" style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
        <Container>
          <Navbar.Brand className="fw-bold" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontSize: '1.3rem'
          }}>
            <FaUserCircle className="me-2 icon-float" style={{ color: '#667eea' }} />
            Student Portal
          </Navbar.Brand>
          <Nav className="ms-auto align-items-center">
            <Nav.Link
              href="#"
              className={`me-3 ${activeTab === 'overview' ? 'fw-bold text-primary' : ''}`}
              onClick={(e) => { e.preventDefault(); setActiveTab('overview'); }}
              style={{ transition: 'all 0.3s ease' }}
            >
              Overview
            </Nav.Link>
            <Nav.Link
              href="#"
              className={`me-3 ${activeTab === 'marksheets' ? 'fw-bold text-primary' : ''}`}
              onClick={(e) => { e.preventDefault(); setActiveTab('marksheets'); }}
            >
              Semester Marksheets
            </Nav.Link>
            <Nav.Link
              href="#"
              className={`me-3 ${activeTab === 'bonafides' ? 'fw-bold text-primary' : ''}`}
              onClick={(e) => { e.preventDefault(); setActiveTab('bonafides'); }}
            >
              Bonafides
            </Nav.Link>
            <Nav.Link
              href="#"
              className={`me-3 ${activeTab === 'graduation' ? 'fw-bold text-primary' : ''}`}
              onClick={(e) => { e.preventDefault(); setActiveTab('graduation'); }}
            >
              Graduation Certificate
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
        <Container className="py-4">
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
                    Your academic documents and certificates
                  </p>
                </Col>
                <Col md={4} className="text-end">
                  <Badge bg="success" className="px-3 py-2 badge-pulse" style={{ borderRadius: '20px', fontSize: '0.9rem' }}>
                    <FaCheckCircle className="me-1" /> Verified Student
                  </Badge>
                </Col>
              </Row>

              <Row className="g-4 mb-4">
                <Col md={4}>
                  <Card className="p-4 student-widget shadow-sm border-0" style={{
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    color: 'white'
                  }}>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <div className="small mb-2 opacity-75">Marksheets</div>
                        <div className="fw-bold" style={{ fontSize: '2rem' }}>{marksheets.length}</div>
                        <div className="small mt-2 opacity-75">
                          <FaClock className="me-1" />Semester Records
                        </div>
                      </div>
                      <div className="p-3 bg-white bg-opacity-25 rounded-circle">
                        <FaFileAlt size={24} />
                      </div>
                    </div>
                  </Card>
                </Col>
                <Col md={4}>
                  <Card className="p-4 student-widget shadow-sm border-0" style={{
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    color: 'white'
                  }}>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <div className="small mb-2 opacity-75">Graduations</div>
                        <div className="fw-bold" style={{ fontSize: '2rem' }}>{graduations.length}</div>
                        <div className="small mt-2 opacity-75">
                          <FaClock className="me-1" />Certificates
                        </div>
                      </div>
                      <div className="p-3 bg-white bg-opacity-25 rounded-circle">
                        <FaCertificate size={24} />
                      </div>
                    </div>
                  </Card>
                </Col>
                <Col md={4}>
                  <Card className="p-4 student-widget shadow-sm border-0" style={{
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #ffa751 0%, #ffe259 100%)',
                    color: 'white'
                  }}>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <div className="small mb-2 opacity-75">Bonafides</div>
                        <div className="fw-bold" style={{ fontSize: '2rem' }}>{bonafides.length}</div>
                        <div className="small mt-2 opacity-75">
                          <FaClock className="me-1" />Documents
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
                  <Card className="p-4 student-widget shadow border-0" style={{ borderRadius: 16 }}>
                    <h6 className="mb-4 fw-bold">
                      <FaChartLine className="me-2 text-primary" />
                      Document Distribution
                    </h6>
                    <div style={{ height: 250 }}>
                      <Pie
                        data={{
                          labels: ['Marksheets', 'Graduations', 'Bonafides'],
                          datasets: [{
                            data: [marksheets.length, graduations.length, bonafides.length],
                            backgroundColor: ['#f093fb', '#4facfe', '#ffa751']
                          }]
                        }}
                        options={{ maintainAspectRatio: false }}
                      />
                    </div>
                  </Card>
                </Col>

                <Col md={6}>
                  <Card className="p-4 student-widget shadow border-0" style={{ borderRadius: 16 }}>
                    <h6 className="mb-4 fw-bold">
                      <FaQrcode className="me-2 text-success" />
                      Quick Access
                    </h6>
                    <ListGroup variant="flush">
                      <ListGroup.Item
                        action
                        onClick={() => setActiveTab('marksheets')}
                        className="border-0 rounded mb-2 table-row-hover"
                        style={{ padding: '12px 16px', cursor: 'pointer' }}
                      >
                        <FaFileAlt className="me-3 text-danger" />
                        <strong>View Semester Marksheets ({marksheets.length})</strong>
                      </ListGroup.Item>
                      <ListGroup.Item
                        action
                        onClick={() => setActiveTab('graduation')}
                        className="border-0 rounded mb-2 table-row-hover"
                        style={{ padding: '12px 16px', cursor: 'pointer' }}
                      >
                        <FaCertificate className="me-3 text-info" />
                        <strong>View Graduation Certificates ({graduations.length})</strong>
                      </ListGroup.Item>
                      <ListGroup.Item
                        action
                        onClick={() => setActiveTab('bonafides')}
                        className="border-0 rounded mb-2 table-row-hover"
                        style={{ padding: '12px 16px', cursor: 'pointer' }}
                      >
                        <FaCertificate className="me-3 text-warning" />
                        <strong>View Bonafide Certificates ({bonafides.length})</strong>
                      </ListGroup.Item>
                      <ListGroup.Item
                        action
                        className="border-0 rounded table-row-hover"
                        style={{ padding: '12px 16px', cursor: 'pointer' }}
                      >
                        <FaShieldAlt className="me-3 text-success" />
                        <strong>Verify Documents</strong>
                      </ListGroup.Item>
                    </ListGroup>
                  </Card>
                </Col>
              </Row>

              <Row>
                <Col>
                  <Card className="shadow border-0 student-widget" style={{ borderRadius: 16 }}>
                    <Card.Body className="p-4">
                      <h6 className="mb-4 fw-bold">
                        <FaClock className="me-2 text-primary" />
                        Recent Documents
                      </h6>
                      <Table responsive hover className="mb-0">
                        <thead style={{ background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))' }}>
                          <tr>
                            <th className="border-0 py-3">Type</th>
                            <th className="border-0 py-3">Details</th>
                            <th className="border-0 py-3">Date</th>
                            <th className="border-0 py-3 text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {marksheets.slice(0, 3).map((m) => (
                            <tr key={`ms-${m.id}`} className="table-row-hover">
                              <td className="py-3">
                                <Badge bg="danger" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                  Marksheet
                                </Badge>
                              </td>
                              <td className="py-3 fw-bold">{m.examMonthYear} - SGPA: {m.sgpa}</td>
                              <td className="py-3 text-muted">{new Date(m.createdAt).toLocaleDateString()}</td>
                              <td className="py-3 text-center">
                                <Button
                                  size="sm"
                                  variant="outline-danger"
                                  className="btn-modern"
                                  onClick={() => { setActiveTab('marksheets'); fetchMarksheetById(m.id); }}
                                  style={{ borderRadius: '10px', padding: '6px 16px' }}
                                >
                                  View
                                </Button>
                              </td>
                            </tr>
                          ))}
                          {graduations.slice(0, 2).map((g) => (
                            <tr key={`grad-${g.id}`} className="table-row-hover">
                              <td className="py-3">
                                <Badge bg="info" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                  Graduation
                                </Badge>
                              </td>
                              <td className="py-3 fw-bold">{g.degreeName}</td>
                              <td className="py-3 text-muted">{new Date(g.createdAt).toLocaleDateString()}</td>
                              <td className="py-3 text-center">
                                <Button
                                  size="sm"
                                  variant="outline-info"
                                  className="btn-modern"
                                  onClick={() => { setActiveTab('graduation'); fetchGraduationById(g.id); }}
                                  style={{ borderRadius: '10px', padding: '6px 16px' }}
                                >
                                  View
                                </Button>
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
                              <td className="py-3 fw-bold">{b.courseName} - {b.year}</td>
                              <td className="py-3 text-muted">{new Date(b.createdAt).toLocaleDateString()}</td>
                              <td className="py-3 text-center">
                                <Button
                                  size="sm"
                                  variant="outline-warning"
                                  className="btn-modern"
                                  onClick={() => { setActiveTab('bonafides'); fetchBonafideById(b.id); }}
                                  style={{ borderRadius: '10px', padding: '6px 16px' }}
                                >
                                  View
                                </Button>
                              </td>
                            </tr>
                          ))}
                          {(marksheets.length === 0 && graduations.length === 0 && bonafides.length === 0) && (
                            <tr>
                              <td colSpan={4} className="text-center py-5">
                                <FaFileAlt size={48} className="mb-3 opacity-25" />
                                <p className="text-muted mb-0">No documents available</p>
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

          {activeTab === 'marksheets' && (
            <div className="content-fade">
              <Row className="mb-4 align-items-center">
                <Col md={6}>
                  <h4 className="mb-0 fw-bold" style={{
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    <FaFileAlt className="me-2" style={{ color: '#f093fb' }} />
                    Semester Marksheets
                  </h4>
                  <p className="text-muted mt-2 mb-0">View and verify your semester marksheets</p>
                </Col>
                <Col md={6} className="text-end">
                  <Button
                    variant="danger"
                    className="btn-modern shadow-sm"
                    onClick={fetchAllMarksheets}
                    disabled={msLoading}
                    style={{ borderRadius: '12px', padding: '10px 24px' }}
                  >
                    {msLoading ? <Spinner size="sm" className="me-2" /> : <FaCheckCircle className="me-2" />}
                    Refresh
                  </Button>
                </Col>
              </Row>

              <Row className="mb-4">
                <Col>
                  <div className="position-relative">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="🔍 Search by name, college, register number, exam, SGPA, or CGPA..."
                      value={marksheetSearch}
                      onChange={(e) => setMarksheetSearch(e.target.value)}
                      style={{
                        borderRadius: '12px',
                        padding: '12px 20px',
                        border: '2px solid rgba(240, 147, 251, 0.3)',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>
                </Col>
              </Row>

              {msError && (
                <Alert variant="danger" className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                  <strong>Error:</strong> {msError}
                </Alert>
              )}

              {msLoading ? (
                <Card className="border-0 shadow" style={{ borderRadius: 16 }}>
                  <Card.Body className="text-center py-5">
                    <Spinner animation="border" variant="danger" />
                    <p className="text-muted mt-3 mb-0">Loading marksheets...</p>
                  </Card.Body>
                </Card>
              ) : (
                <Row>
                  <Col>
                    <Card className="shadow border-0" style={{ borderRadius: 16 }}>
                      <Card.Body className="p-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                          <h6 className="mb-0 fw-bold">All Marksheets ({filteredMarksheets.length})</h6>
                          <Badge style={{
                            borderRadius: '12px',
                            padding: '8px 16px',
                            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
                          }}>
                            {filteredMarksheets.length} {marksheetSearch ? 'Found' : 'Total'}
                          </Badge>
                        </div>
                        {filteredMarksheets.length === 0 ? (
                          <div className="text-center py-5">
                            <FaFileAlt size={64} className="mb-3 opacity-25" />
                            <p className="text-muted mb-0">
                              {marksheetSearch ? 'No marksheets match your search' : 'No marksheets found'}
                            </p>
                          </div>
                        ) : (
                          <Row className="g-3">
                            {filteredMarksheets.map((m) => (
                              <Col md={12} key={m.id}>
                                <Card className="student-widget border-0 shadow-sm" style={{ borderRadius: '12px' }}>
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
                                            <strong>Exam:</strong> {m.examMonthYear}
                                          </small>
                                          <small className="text-muted">
                                            <strong>SGPA:</strong> {m.sgpa}
                                          </small>
                                          <small className="text-muted">
                                            <strong>CGPA:</strong> {m.cgpa}
                                          </small>
                                        </div>
                                      </Col>
                                      <Col md={4} className="text-end">
                                        <div className="d-flex flex-wrap gap-1 justify-content-end">
                                          <Button size="sm" variant="outline-primary" onClick={() => fetchMarksheetById(m.id)} style={{ borderRadius: '8px' }}>View</Button>
                                          <Button size="sm" variant="outline-success" onClick={() => verifyMarksheet(m.id)} style={{ borderRadius: '8px' }}>Verify</Button>
                                          <Button size="sm" variant="outline-info" onClick={() => downloadMarksheetPdf(m.id)} style={{ borderRadius: '8px' }}>Download</Button>
                                          <Button size="sm" variant="outline-secondary" onClick={() => openVerifiedMarksheetPdf(m.id)} style={{ borderRadius: '8px' }}>Verified</Button>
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
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="mb-0">Marksheet Details</h6>
                                <Button size="sm" variant="outline-secondary" onClick={() => setSelectedMarksheet(null)}>Close</Button>
                              </div>
                              <Row>
                                <Col md={6}>
                                  <p className="mb-2"><strong>ID:</strong> {selectedMarksheet.id}</p>
                                  <p className="mb-2"><strong>College:</strong> {selectedMarksheet.collegeName}</p>
                                  <p className="mb-2"><strong>Candidate:</strong> {selectedMarksheet.candidateName}</p>
                                  <p className="mb-2"><strong>Register #:</strong> {selectedMarksheet.registerNumber}</p>
                                  <p className="mb-2"><strong>Folio #:</strong> {selectedMarksheet.folioNumber}</p>
                                  <p className="mb-2"><strong>DOB:</strong> {selectedMarksheet.dateOfBirth}</p>
                                  <p className="mb-2"><strong>Gender:</strong> {selectedMarksheet.gender}</p>
                                </Col>
                                <Col md={6}>
                                  <p className="mb-2"><strong>Exam:</strong> {selectedMarksheet.examMonthYear}</p>
                                  <p className="mb-2"><strong>Programme:</strong> {selectedMarksheet.programmeAndBranch}</p>
                                  <p className="mb-2"><strong>SGPA:</strong> {selectedMarksheet.sgpa}</p>
                                  <p className="mb-2"><strong>CGPA:</strong> {selectedMarksheet.cgpa}</p>
                                  <p className="mb-2"><strong>Credits Earned:</strong> {selectedMarksheet.creditsEarned}</p>
                                  <p className="mb-2"><strong>Publication Date:</strong> {selectedMarksheet.publicationDate}</p>
                                  <p className="mb-2"><strong>Hash:</strong> <span className="text-truncate d-inline-block" style={{ maxWidth: 200 }}>{selectedMarksheet.sha256Hash || "—"}</span></p>
                                </Col>
                              </Row>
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
                                  <p className="mb-1"><strong>Stored Hash:</strong> <span className="text-truncate d-inline-block" style={{ maxWidth: 250 }}>{verificationResult.storedHash}</span></p>
                                  <p className="mb-1"><strong>Computed Hash:</strong> <span className="text-truncate d-inline-block" style={{ maxWidth: 250 }}>{verificationResult.computedHash}</span></p>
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
                                      <td className="text-truncate" style={{ maxWidth: 150 }}>{b.dataHash || '—'}</td>
                                      <td className="text-truncate" style={{ maxWidth: 150 }}>{b.previousHash || '—'}</td>
                                      <td className="text-truncate" style={{ maxWidth: 150 }}>{b.blockHash || '—'}</td>
                                      <td>{b.indexInChain}</td>
                                      <td className="text-truncate" style={{ maxWidth: 150 }}>{b.timestamp}</td>
                                      <td>{b.nonce}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </Table>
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

          {activeTab === 'graduation' && (
            <div className="content-fade">
              <Row className="mb-4 align-items-center">
                <Col md={6}>
                  <h4 className="mb-0 fw-bold" style={{
                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    <FaCertificate className="me-2" style={{ color: '#4facfe' }} />
                    Graduation Certificates
                  </h4>
                  <p className="text-muted mt-2 mb-0">View and verify your graduation certificates</p>
                </Col>
                <Col md={6} className="text-end">
                  <Button
                    variant="info"
                    className="btn-modern shadow-sm"
                    onClick={fetchAllGraduations}
                    disabled={gradLoading}
                    style={{ borderRadius: '12px', padding: '10px 24px' }}
                  >
                    {gradLoading ? <Spinner size="sm" className="me-2" /> : <FaCheckCircle className="me-2" />}
                    Refresh
                  </Button>
                </Col>
              </Row>

              <Row className="mb-4">
                <Col>
                  <div className="position-relative">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="🔍 Search by student name, college, degree, department, or date..."
                      value={graduationSearch}
                      onChange={(e) => setGraduationSearch(e.target.value)}
                      style={{
                        borderRadius: '12px',
                        padding: '12px 20px',
                        border: '2px solid rgba(79, 172, 254, 0.3)',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>
                </Col>
              </Row>

              {gradError && (
                <Alert variant="danger" className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                  <strong>Error:</strong> {gradError}
                </Alert>
              )}

              {gradLoading ? (
                <Card className="border-0 shadow" style={{ borderRadius: 16 }}>
                  <Card.Body className="text-center py-5">
                    <Spinner animation="border" variant="info" />
                    <p className="text-muted mt-3 mb-0">Loading certificates...</p>
                  </Card.Body>
                </Card>
              ) : (
                <Row>
                  <Col>
                    <Card className="shadow border-0" style={{ borderRadius: 16 }}>
                      <Card.Body className="p-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                          <h6 className="mb-0 fw-bold">All Certificates ({filteredGraduations.length})</h6>
                          <Badge style={{
                            borderRadius: '12px',
                            padding: '8px 16px',
                            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
                          }}>
                            {filteredGraduations.length} {graduationSearch ? 'Found' : 'Total'}
                          </Badge>
                        </div>
                        {filteredGraduations.length === 0 ? (
                          <div className="text-center py-5">
                            <FaCertificate size={64} className="mb-3 opacity-25" />
                            <p className="text-muted mb-0">
                              {graduationSearch ? 'No certificates match your search' : 'No graduation certificates found'}
                            </p>
                          </div>
                        ) : (
                          <Row className="g-3">
                            {filteredGraduations.map((g) => (
                              <Col md={12} key={g.id}>
                                <Card className="student-widget border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                                  <Card.Body className="p-3">
                                    <Row className="align-items-center">
                                      <Col md={8}>
                                        <div className="d-flex align-items-center mb-2">
                                          <Badge bg="light" text="dark" className="me-2" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                            #{g.id}
                                          </Badge>
                                          <h6 className="mb-0 fw-bold">{g.studentName}</h6>
                                        </div>
                                        <div className="d-flex flex-wrap gap-2 mb-2">
                                          <small className="text-muted">
                                            <strong>College:</strong> {g.collegeName}
                                          </small>
                                          <small className="text-muted">
                                            <strong>Degree:</strong> {g.degreeName}
                                          </small>
                                          <small className="text-muted">
                                            <strong>Department:</strong> {g.department}
                                          </small>
                                        </div>
                                        <small className="text-muted">
                                          <FaClock className="me-1" />
                                          {g.graduationDate}
                                        </small>
                                      </Col>
                                      <Col md={4} className="text-end">
                                        <div className="d-flex flex-wrap gap-1 justify-content-end">
                                          <Button size="sm" variant="outline-primary" onClick={() => fetchGraduationById(g.id)} style={{ borderRadius: '8px' }}>View</Button>
                                          <Button size="sm" variant="outline-success" onClick={() => verifyGraduation(g.id)} style={{ borderRadius: '8px' }}>Verify</Button>
                                          <Button size="sm" variant="outline-info" onClick={() => downloadGraduationPdf(g.id)} style={{ borderRadius: '8px' }}>Download</Button>
                                          <Button size="sm" variant="outline-secondary" onClick={() => openVerifiedGraduationPdf(g.id)} style={{ borderRadius: '8px' }}>Verified</Button>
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
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="mb-0">Certificate Details</h6>
                                <Button size="sm" variant="outline-secondary" onClick={() => setSelectedGraduation(null)}>Close</Button>
                              </div>
                              <Row>
                                <Col md={6}>
                                  <p className="mb-2"><strong>ID:</strong> {selectedGraduation.id}</p>
                                  <p className="mb-2"><strong>College:</strong> {selectedGraduation.collegeName}</p>
                                  <p className="mb-2"><strong>Student:</strong> {selectedGraduation.studentName}</p>
                                  <p className="mb-2"><strong>Degree:</strong> {selectedGraduation.degreeName}</p>
                                </Col>
                                <Col md={6}>
                                  <p className="mb-2"><strong>Graduation Date:</strong> {selectedGraduation.graduationDate}</p>
                                  <p className="mb-2"><strong>Department:</strong> {selectedGraduation.department}</p>
                                  <p className="mb-2"><strong>Designation (Left):</strong> {selectedGraduation.designationLeft}</p>
                                  <p className="mb-2"><strong>Designation (Right):</strong> {selectedGraduation.designationRight}</p>
                                </Col>
                              </Row>
                              <p className="mb-2"><strong>Hash:</strong> <span className="text-truncate d-inline-block" style={{ maxWidth: 400 }}>{selectedGraduation.sha256Hash || "—"}</span></p>
                              <p className="mb-2"><strong>Created:</strong> {selectedGraduation.createdAt}</p>
                              <p className="mb-2"><strong>Updated:</strong> {selectedGraduation.updatedAt}</p>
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
                                  <p className="mb-1"><strong>Stored Hash:</strong> <span className="text-truncate d-inline-block" style={{ maxWidth: 250 }}>{gradVerificationResult.storedHash}</span></p>
                                  <p className="mb-1"><strong>Computed Hash:</strong> <span className="text-truncate d-inline-block" style={{ maxWidth: 250 }}>{gradVerificationResult.computedHash}</span></p>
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
                                      <td className="text-truncate" style={{ maxWidth: 150 }}>{b.dataHash || '—'}</td>
                                      <td className="text-truncate" style={{ maxWidth: 150 }}>{b.previousHash || '—'}</td>
                                      <td className="text-truncate" style={{ maxWidth: 150 }}>{b.blockHash || '—'}</td>
                                      <td>{b.indexInChain}</td>
                                      <td className="text-truncate" style={{ maxWidth: 150 }}>{b.timestamp}</td>
                                      <td>{b.nonce}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </Table>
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

          {activeTab === 'bonafides' && (
            <div className="content-fade">
              <Row className="mb-4 align-items-center">
                <Col md={6}>
                  <h4 className="mb-0 fw-bold" style={{
                    background: 'linear-gradient(135deg, #ffa751 0%, #ffe259 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    <FaCertificate className="me-2" style={{ color: '#ffa751' }} />
                    Bonafide Certificates
                  </h4>
                  <p className="text-muted mt-2 mb-0">View and verify your bonafide certificates</p>
                </Col>
                <Col md={6} className="text-end">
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

              <Row className="mb-4">
                <Col>
                  <div className="position-relative">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="🔍 Search by student name, college, department, registration, course, or year..."
                      value={bonafideSearch}
                      onChange={(e) => setBonafideSearch(e.target.value)}
                      style={{
                        borderRadius: '12px',
                        padding: '12px 20px',
                        border: '2px solid rgba(255, 167, 81, 0.3)',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>
                </Col>
              </Row>

              {bonError && (
                <Alert variant="danger" className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                  <strong>Error:</strong> {bonError}
                </Alert>
              )}

              {bonLoading ? (
                <Card className="border-0 shadow" style={{ borderRadius: 16 }}>
                  <Card.Body className="text-center py-5">
                    <Spinner animation="border" variant="warning" />
                    <p className="text-muted mt-3 mb-0">Loading bonafides...</p>
                  </Card.Body>
                </Card>
              ) : (
                <Row>
                  <Col>
                    <Card className="shadow border-0" style={{ borderRadius: 16 }}>
                      <Card.Body className="p-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                          <h6 className="mb-0 fw-bold">All Bonafides ({filteredBonafides.length})</h6>
                          <Badge style={{
                            borderRadius: '12px',
                            padding: '8px 16px',
                            background: 'linear-gradient(135deg, #ffa751 0%, #ffe259 100%)'
                          }}>
                            {filteredBonafides.length} {bonafideSearch ? 'Found' : 'Total'}
                          </Badge>
                        </div>
                        {filteredBonafides.length === 0 ? (
                          <div className="text-center py-5">
                            <FaCertificate size={64} className="mb-3 opacity-25" />
                            <p className="text-muted mb-0">
                              {bonafideSearch ? 'No bonafide certificates match your search' : 'No bonafide certificates found'}
                            </p>
                          </div>
                        ) : (
                          <Row className="g-3">
                            {filteredBonafides.map((b) => (
                              <Col md={12} key={b.id}>
                                <Card className="student-widget border-0 shadow-sm" style={{ borderRadius: '12px' }}>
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
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="mb-0">Bonafide Details</h6>
                                <Button size="sm" variant="outline-secondary" onClick={() => setSelectedBonafide(null)}>Close</Button>
                              </div>
                              <Row>
                                <Col md={6}>
                                  <p className="mb-2"><strong>ID:</strong> {selectedBonafide.id}</p>
                                  <p className="mb-2"><strong>College:</strong> {selectedBonafide.collegeName || '—'}</p>
                                  <p className="mb-2"><strong>Address:</strong> {selectedBonafide.collegeAddress || '—'}</p>
                                  <p className="mb-2"><strong>Department:</strong> {selectedBonafide.department || '—'}</p>
                                </Col>
                                <Col md={6}>
                                  <p className="mb-2"><strong>Student:</strong> {selectedBonafide.studentName || '—'}</p>
                                  <p className="mb-2"><strong>Registration:</strong> {selectedBonafide.registrationNo || '—'}</p>
                                  <p className="mb-2"><strong>Course:</strong> {selectedBonafide.courseName || '—'}</p>
                                  <p className="mb-2"><strong>Year:</strong> {selectedBonafide.year || '—'}</p>
                                </Col>
                              </Row>
                              <p className="mb-2"><strong>Hash:</strong> <span className="text-truncate d-inline-block" style={{ maxWidth: 400 }}>{selectedBonafide.sha256Hash || "—"}</span></p>
                              <p className="mb-2"><strong>Created:</strong> {selectedBonafide.createdAt}</p>
                              <p className="mb-2"><strong>Updated:</strong> {selectedBonafide.updatedAt}</p>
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
                                  <p className="mb-1"><strong>Stored Hash:</strong> <span className="text-truncate d-inline-block" style={{ maxWidth: 250 }}>{bonVerificationResult.storedHash}</span></p>
                                  <p className="mb-1"><strong>Computed Hash:</strong> <span className="text-truncate d-inline-block" style={{ maxWidth: 250 }}>{bonVerificationResult.computedHash}</span></p>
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
                                      <td className="text-truncate" style={{ maxWidth: 150 }}>{b.dataHash || '—'}</td>
                                      <td className="text-truncate" style={{ maxWidth: 150 }}>{b.previousHash || '—'}</td>
                                      <td className="text-truncate" style={{ maxWidth: 150 }}>{b.blockHash || '—'}</td>
                                      <td>{b.indexInChain}</td>
                                      <td className="text-truncate" style={{ maxWidth: 150 }}>{b.timestamp}</td>
                                      <td>{b.nonce}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </Table>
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
        </Container>
      </div>
    </>
  );
};

export default StudentDashboard;
