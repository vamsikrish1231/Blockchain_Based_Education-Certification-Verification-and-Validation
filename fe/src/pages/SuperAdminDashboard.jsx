// SuperAdminDashboard.jsx
import React, { useEffect, useRef, useState } from "react";
import { Container, Navbar, Nav, Row, Col, Card, Table, Button, Badge, Spinner, Alert } from "react-bootstrap";
import { gsap } from "gsap";
import { FaShieldAlt, FaUniversity, FaUsers, FaFileAlt, FaBell, FaChartLine, FaCheckCircle, FaClock, FaCertificate } from "react-icons/fa";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, ArcElement } from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, ArcElement);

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
  
  @keyframes shimmer {
    0% { background-position: -1000px 0; }
    100% { background-position: 1000px 0; }
  }
  
  .stat-card {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    cursor: pointer;
    position: relative;
    overflow: hidden;
    border: 1px solid rgba(0,0,0,0.05);
  }
  
  .stat-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
    transition: left 0.5s;
  }
  
  .stat-card:hover::before {
    left: 100%;
  }
  
  .stat-card:hover {
    transform: translateY(-8px) scale(1.02);
    box-shadow: 0 12px 24px rgba(0,0,0,0.15) !important;
  }
  
  .chart-card {
    transition: all 0.3s ease;
    border: 1px solid rgba(0,0,0,0.05);
  }
  
  .chart-card:hover {
    box-shadow: 0 8px 16px rgba(0,0,0,0.1) !important;
  }
  
  .table-row-hover {
    transition: all 0.2s ease;
  }
  
  .table-row-hover:hover {
    background: linear-gradient(90deg, rgba(13, 110, 253, 0.05), transparent) !important;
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
    background: #0d6efd;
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
  
  .gradient-bg {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }
  
  .glass-effect {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
  }
  
  .loading-shimmer {
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 1000px 100%;
    animation: shimmer 2s infinite;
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
  
  .card-modern {
    transition: all 0.3s ease;
    border: none;
    background: white;
  }
  
  .card-modern:hover {
    transform: translateY(-2px);
  }
`;

const SuperAdminDashboard = () => {
  const heroRef = useRef(null);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    // Inject custom styles
    const styleSheet = document.createElement("style");
    styleSheet.innerText = customStyles;
    document.head.appendChild(styleSheet);

    // GSAP Animations
    const tl = gsap.timeline();
    tl.from(heroRef.current, {
      opacity: 0,
      y: -20,
      duration: 0.8,
      ease: "power3.out"
    });
    tl.from(".stat-card", {
      opacity: 0,
      y: 30,
      stagger: 0.1,
      duration: 0.6,
      ease: "back.out(1.7)"
    }, "-=0.4");
    tl.from(".chart-card", {
      opacity: 0,
      scale: 0.9,
      stagger: 0.15,
      duration: 0.7,
      ease: "power2.out"
    }, "-=0.5");

    // Get user info from localStorage
    const userEmail = localStorage.getItem('userEmail') || localStorage.getItem('email');
    const userFullName = localStorage.getItem('userName') || localStorage.getItem('fullName');
    setUserName(userFullName || userEmail || 'Super Admin');

    return () => {
      if (styleSheet.parentNode) {
        styleSheet.parentNode.removeChild(styleSheet);
      }
    };
  }, []);

  // Super admin tabs and data
  const [activeTab, setActiveTab] = useState("overview");

  // Universities (institution admins) state
  const [universities, setUniversities] = useState([]);
  const [uniLoading, setUniLoading] = useState(false);
  const [uniError, setUniError] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState(null);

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

  // Certificates state
  const [certificates, setCertificates] = useState([]);
  const [certLoading, setCertLoading] = useState(false);
  const [certError, setCertError] = useState("");
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  const fetchUniversities = async () => {
    setUniError("");
    setUniLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/admin");
      if (!res.ok) throw new Error(`Failed to fetch universities: ${res.status}`);
      const data = await res.json();
      setUniversities(data || []);
    } catch (err) {
      setUniError(err.message || "Failed to load universities");
    } finally {
      setUniLoading(false);
    }
  };

  const fetchUniversityById = async (id) => {
    setUniError("");
    setSelectedUniversity(null);
    try {
      const res = await fetch(`http://localhost:8080/api/admin/${id}`);
      if (!res.ok) throw new Error(`Failed to fetch university ${id}`);
      const data = await res.json();
      setSelectedUniversity(data);
    } catch (err) {
      setUniError(err.message || "Failed to load university details");
    }
  };

  // load data when switching tabs
  useEffect(() => {
    if (activeTab === "overview") {
      fetchUniversities();
      fetchStudents();
      fetchVerifiers();
      fetchCertificates();
    }
    if (activeTab === "universities") fetchUniversities();
    if (activeTab === "students") fetchStudents();
    if (activeTab === "verifiers") fetchVerifiers();
    if (activeTab === "certificates") fetchCertificates();
  }, [activeTab]);

  const fetchStudents = async () => {
    setStuError("");
    setStuLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/student");
      if (!res.ok) throw new Error(`Failed to fetch students: ${res.status}`);
      const data = await res.json();
      setStudents(data || []);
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

  // Verifiers fetching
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

  // Certificates fetching
  const fetchCertificates = async () => {
    setCertError("");
    setCertLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/graduation");
      if (!res.ok) throw new Error(`Failed to fetch certificates: ${res.status}`);
      const data = await res.json();
      // Normalize to array
      const list = Array.isArray(data) ? data : (data ? [data] : []);
      setCertificates(list);
    } catch (err) {
      setCertError(err.message || "Failed to load certificates");
    } finally {
      setCertLoading(false);
    }
  };

  // Generate chart data from real data
  const getTopInstitutions = () => {
    const institutionCounts = {};
    certificates.forEach(cert => {
      const college = cert.collegeName || 'Unknown';
      institutionCounts[college] = (institutionCounts[college] || 0) + 1;
    });

    const sorted = Object.entries(institutionCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      labels: sorted.map(([name]) => name),
      datasets: [{
        label: "Certificates Issued",
        data: sorted.map(([, count]) => count),
        backgroundColor: "rgba(54, 162, 235, 0.7)"
      }]
    };
  };

  const getMonthlyData = () => {
    const monthCounts = Array(7).fill(0);
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

    certificates.forEach(cert => {
      if (cert.createdAt) {
        const date = new Date(cert.createdAt);
        const month = date.getMonth();
        if (month < 7) monthCounts[month]++;
      }
    });

    return {
      labels: monthNames,
      datasets: [{
        label: "Certificates Issued",
        data: monthCounts,
        fill: false,
        borderWidth: 2,
        borderColor: "rgba(54, 162, 235, 1)",
        tension: 0.1
      }]
    };
  };

  const lineData = getMonthlyData();
  const barData = getTopInstitutions();

  // Animate tab changes
  useEffect(() => {
    gsap.from(".content-fade", {
      opacity: 0,
      y: 20,
      duration: 0.5,
      ease: "power2.out"
    });
  }, [activeTab]);

  return (
    <>
      <Navbar bg="white" expand="lg" className="shadow-sm glass-effect" fixed="top" ref={heroRef} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
        <Container>
          <Navbar.Brand className="fw-bold" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontSize: '1.3rem'
          }}>
            <FaShieldAlt className="me-2 icon-float" style={{ color: '#667eea' }} />
            ElimuChain Admin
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
              className={`me-3 ${activeTab === 'universities' ? 'fw-bold text-primary' : ''}`}
              onClick={(e) => { e.preventDefault(); setActiveTab('universities') }}
            >
              Universities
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
              className={`me-3 ${activeTab === 'certificates' ? 'fw-bold text-primary' : ''}`}
              onClick={(e) => { e.preventDefault(); setActiveTab('certificates') }}
            >
              Certificates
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
        paddingTop: "88px",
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
                    Global overview and governance controls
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
                  <Card className="p-4 stat-card shadow-sm border-0" style={{
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white'
                  }}>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <div className="small mb-2 opacity-75">Institutions</div>
                        <div className="fw-bold" style={{ fontSize: '2rem' }}>{universities.length}</div>
                        <div className="small mt-2 opacity-75">
                          <FaClock className="me-1" />Active
                        </div>
                      </div>
                      <div className="p-3 bg-white bg-opacity-25 rounded-circle">
                        <FaUniversity size={24} />
                      </div>
                    </div>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="p-4 stat-card shadow-sm border-0" style={{
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    color: 'white'
                  }}>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <div className="small mb-2 opacity-75">Students</div>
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
                  <Card className="p-4 stat-card shadow-sm border-0" style={{
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    color: 'white'
                  }}>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <div className="small mb-2 opacity-75">Certificates</div>
                        <div className="fw-bold" style={{ fontSize: '2rem' }}>{certificates.length}</div>
                        <div className="small mt-2 opacity-75">
                          <FaClock className="me-1" />Issued
                        </div>
                      </div>
                      <div className="p-3 bg-white bg-opacity-25 rounded-circle">
                        <FaFileAlt size={24} />
                      </div>
                    </div>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="p-4 stat-card shadow-sm border-0" style={{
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
                        <FaUsers size={24} />
                      </div>
                    </div>
                  </Card>
                </Col>
              </Row>

              <Row className="g-4 mb-4">
                <Col md={8}>
                  <Card className="p-4 chart-card shadow border-0" style={{ borderRadius: 16 }}>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6 className="mb-0 fw-bold">
                        <FaChartLine className="me-2 text-primary" />
                        Monthly Certificate Issuance
                      </h6>
                      <Badge bg="primary" style={{ borderRadius: '12px' }}>2025</Badge>
                    </div>
                    {certificates.length > 0 ? (
                      <Line
                        data={lineData}
                        options={{
                          maintainAspectRatio: true,
                          aspectRatio: 2.5,
                          plugins: {
                            legend: {
                              display: true,
                              position: 'bottom'
                            }
                          },
                          scales: {
                            y: {
                              beginAtZero: true,
                              grid: {
                                color: 'rgba(0,0,0,0.05)'
                              }
                            },
                            x: {
                              grid: {
                                display: false
                              }
                            }
                          }
                        }}
                      />
                    ) : (
                      <div className="text-center text-muted py-5">
                        <FaFileAlt size={48} className="mb-3 opacity-25" />
                        <p>No certificate data available</p>
                      </div>
                    )}
                  </Card>
                </Col>
                <Col md={4}>
                  <Card className="p-4 chart-card shadow border-0" style={{ borderRadius: 16 }}>
                    <h6 className="mb-3 fw-bold">
                      <FaUniversity className="me-2 text-success" />
                      Top Institutions
                    </h6>
                    {certificates.length > 0 ? (
                      <Bar
                        data={barData}
                        options={{
                          maintainAspectRatio: true,
                          aspectRatio: 1,
                          plugins: {
                            legend: {
                              display: false
                            }
                          },
                          scales: {
                            y: {
                              beginAtZero: true,
                              grid: {
                                color: 'rgba(0,0,0,0.05)'
                              }
                            },
                            x: {
                              grid: {
                                display: false
                              }
                            }
                          }
                        }}
                      />
                    ) : (
                      <div className="text-center text-muted py-5">
                        <FaUniversity size={48} className="mb-3 opacity-25" />
                        <p>No data available</p>
                      </div>
                    )}
                  </Card>
                </Col>
              </Row>

              <Row>
                <Col>
                  <Card className="shadow border-0" style={{ borderRadius: 16 }}>
                    <Card.Body className="p-4">
                      <h6 className="mb-4 fw-bold">
                        <FaUniversity className="me-2 text-primary" />
                        Recent Institutions
                      </h6>
                      <Table responsive hover className="mb-0">
                        <thead style={{ background: 'rgba(13, 110, 253, 0.05)' }}>
                          <tr>
                            <th className="border-0 py-3">#</th>
                            <th className="border-0 py-3">Institution</th>
                            <th className="border-0 py-3">Admin Name</th>
                            <th className="border-0 py-3">Email</th>
                            <th className="border-0 py-3">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {universities.length === 0 && (
                            <tr>
                              <td colSpan={5} className="text-center text-muted py-5">
                                <FaUniversity size={48} className="mb-3 opacity-25" />
                                <p>No institutions found</p>
                              </td>
                            </tr>
                          )}
                          {universities.slice(0, 5).map((u, idx) => (
                            <tr key={u.id} className="table-row-hover">
                              <td className="py-3">
                                <Badge bg="light" text="dark" style={{ borderRadius: '8px' }}>{idx + 1}</Badge>
                              </td>
                              <td className="py-3 fw-bold">{u.instituteName}</td>
                              <td className="py-3">{u.fullName}</td>
                              <td className="py-3 text-muted">{u.instituteEmail}</td>
                              <td className="py-3">
                                <Badge bg="success" style={{ borderRadius: '12px', padding: '6px 12px' }}>
                                  <FaCheckCircle className="me-1" />Active
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>
          )}

          {activeTab === 'universities' && (
            <div className="content-fade">
              <Row className="mb-4 align-items-center">
                <Col>
                  <h4 className="mb-0 fw-bold" style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    <FaUniversity className="me-2" style={{ color: '#667eea' }} />
                    Universities
                  </h4>
                  <p className="text-muted mt-2 mb-0">Manage institution admins and their details</p>
                </Col>
                <Col className="text-end">
                  <Button
                    variant="primary"
                    className="btn-modern shadow-sm"
                    onClick={fetchUniversities}
                    disabled={uniLoading}
                    style={{ borderRadius: '12px', padding: '10px 24px' }}
                  >
                    {uniLoading ? <Spinner size="sm" className="me-2" /> : <FaCheckCircle className="me-2" />}
                    Refresh
                  </Button>
                </Col>
              </Row>

              {uniError && (
                <Alert variant="danger" className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                  <strong>Error:</strong> {uniError}
                </Alert>
              )}

              {uniLoading ? (
                <Card className="border-0 shadow" style={{ borderRadius: 16 }}>
                  <Card.Body className="text-center py-5">
                    <Spinner animation="border" variant="primary" />
                    <p className="text-muted mt-3 mb-0">Loading universities...</p>
                  </Card.Body>
                </Card>
              ) : (
                <Row>
                  <Col>
                    <Card className="shadow border-0" style={{ borderRadius: 16 }}>
                      <Card.Body className="p-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                          <h6 className="mb-0 fw-bold">All Institutions ({universities.length})</h6>
                          <Badge bg="primary" style={{ borderRadius: '12px', padding: '8px 16px' }}>
                            {universities.length} Total
                          </Badge>
                        </div>
                        {universities.length === 0 ? (
                          <div className="text-center py-5">
                            <FaUniversity size={64} className="mb-3 opacity-25" />
                            <p className="text-muted mb-0">No institutions found</p>
                          </div>
                        ) : (
                          <Row className="g-3">
                            {universities.map((u) => (
                              <Col md={6} lg={4} key={u.id}>
                                <Card className="stat-card border-0 shadow-sm h-100" style={{ borderRadius: '12px' }}>
                                  <Card.Body className="p-3">
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                      <Badge bg="light" text="dark" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                                        #{u.id}
                                      </Badge>
                                      <FaUniversity className="text-primary" size={24} />
                                    </div>
                                    <h6 className="fw-bold mb-2">{u.fullName}</h6>
                                    <p className="text-muted small mb-1">
                                      <FaUniversity className="me-2" size={12} />
                                      {u.instituteName}
                                    </p>
                                    <p className="text-muted small mb-3">{u.instituteEmail}</p>
                                    <Button
                                      size="sm"
                                      variant="outline-primary"
                                      className="btn-modern w-100"
                                      onClick={() => fetchUniversityById(u.id)}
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

                        {selectedUniversity && (
                          <Card className="mt-4 border-0 shadow-sm" style={{
                            borderRadius: 16,
                            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05), rgba(118, 75, 162, 0.05))'
                          }}>
                            <Card.Body className="p-4">
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="mb-0 fw-bold">
                                  <FaUniversity className="me-2 text-primary" />
                                  Institution Details
                                </h6>
                                <Button
                                  size="sm"
                                  variant="outline-secondary"
                                  onClick={() => setSelectedUniversity(null)}
                                  style={{ borderRadius: '10px' }}
                                >
                                  Close
                                </Button>
                              </div>
                              <Row>
                                <Col md={6}>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">ID</small>
                                    <Badge bg="primary" style={{ borderRadius: '8px' }}>#{selectedUniversity.id}</Badge>
                                  </div>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Full Name</small>
                                    <strong>{selectedUniversity.fullName}</strong>
                                  </div>
                                </Col>
                                <Col md={6}>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Institute Name</small>
                                    <strong>{selectedUniversity.instituteName}</strong>
                                  </div>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Email</small>
                                    <strong>{selectedUniversity.instituteEmail}</strong>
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

          {activeTab === 'students' && (
            <div className="content-fade">
              <Row className="mb-4 align-items-center">
                <Col>
                  <h4 className="mb-0 fw-bold" style={{
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    <FaUsers className="me-2" style={{ color: '#f093fb' }} />
                    Students
                  </h4>
                  <p className="text-muted mt-2 mb-0">Manage student accounts and information</p>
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
                            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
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
                                <Card className="stat-card border-0 shadow-sm h-100" style={{ borderRadius: '12px' }}>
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
                            background: 'linear-gradient(135deg, rgba(240, 147, 251, 0.05), rgba(245, 87, 108, 0.05))'
                          }}>
                            <Card.Body className="p-4">
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="mb-0 fw-bold">
                                  <FaUsers className="me-2" style={{ color: '#f093fb' }} />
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
                                <Card className="stat-card border-0 shadow-sm h-100" style={{ borderRadius: '12px' }}>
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

          {activeTab === 'certificates' && (
            <div className="content-fade">
              <Row className="mb-4 align-items-center">
                <Col>
                  <h4 className="mb-0 fw-bold" style={{
                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    <FaCertificate className="me-2" style={{ color: '#4facfe' }} />
                    Certificates
                  </h4>
                  <p className="text-muted mt-2 mb-0">Manage graduation certificates and documents</p>
                </Col>
                <Col className="text-end">
                  <Button
                    variant="info"
                    className="btn-modern shadow-sm"
                    onClick={fetchCertificates}
                    disabled={certLoading}
                    style={{ borderRadius: '12px', padding: '10px 24px' }}
                  >
                    {certLoading ? <Spinner size="sm" className="me-2" /> : <FaCheckCircle className="me-2" />}
                    Refresh
                  </Button>
                </Col>
              </Row>
              {certError && (
                <Alert variant="danger" className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                  <strong>Error:</strong> {certError}
                </Alert>
              )}
              {certLoading ? (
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
                          <h6 className="mb-0 fw-bold">All Certificates ({certificates.length})</h6>
                          <Badge style={{
                            borderRadius: '12px',
                            padding: '8px 16px',
                            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
                          }}>
                            {certificates.length} Total
                          </Badge>
                        </div>
                        {certificates.length === 0 ? (
                          <div className="text-center py-5">
                            <FaCertificate size={64} className="mb-3 opacity-25" />
                            <p className="text-muted mb-0">No certificates found</p>
                          </div>
                        ) : (
                          <Row className="g-3">
                            {certificates.map((c) => (
                              <Col md={12} key={c.id}>
                                <Card className="stat-card border-0 shadow-sm" style={{ borderRadius: '12px' }}>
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
                                            <FaCertificate className="me-1" />
                                            <strong>Degree:</strong> {c.degreeName}
                                          </small>
                                          <small className="text-muted">
                                            <strong>College:</strong> {c.collegeName}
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
                                        <Button
                                          size="sm"
                                          variant="outline-info"
                                          className="btn-modern"
                                          onClick={() => setSelectedCertificate(c)}
                                          style={{ borderRadius: '10px', padding: '8px 16px' }}
                                        >
                                          View Details
                                        </Button>
                                      </Col>
                                    </Row>
                                  </Card.Body>
                                </Card>
                              </Col>
                            ))}
                          </Row>
                        )}
                        {selectedCertificate && (
                          <Card className="mt-4 border-0 shadow-sm" style={{
                            borderRadius: 16,
                            background: 'linear-gradient(135deg, rgba(79, 172, 254, 0.05), rgba(0, 242, 254, 0.05))'
                          }}>
                            <Card.Body className="p-4">
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="mb-0 fw-bold">
                                  <FaCertificate className="me-2 text-info" />
                                  Certificate Details
                                </h6>
                                <Button
                                  size="sm"
                                  variant="outline-secondary"
                                  onClick={() => setSelectedCertificate(null)}
                                  style={{ borderRadius: '10px' }}
                                >
                                  Close
                                </Button>
                              </div>
                              <Row>
                                <Col md={6}>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">ID</small>
                                    <Badge bg="info" style={{ borderRadius: '8px' }}>#{selectedCertificate.id}</Badge>
                                  </div>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Student Name</small>
                                    <strong>{selectedCertificate.studentName}</strong>
                                  </div>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Degree</small>
                                    <strong>{selectedCertificate.degreeName}</strong>
                                  </div>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">College</small>
                                    <strong>{selectedCertificate.collegeName}</strong>
                                  </div>
                                </Col>
                                <Col md={6}>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Department</small>
                                    <strong>{selectedCertificate.department}</strong>
                                  </div>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Graduation Date</small>
                                    <Badge bg="secondary" style={{ borderRadius: '8px' }}>
                                      {selectedCertificate.graduationDate}
                                    </Badge>
                                  </div>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Created At</small>
                                    <strong>{new Date(selectedCertificate.createdAt).toLocaleDateString()}</strong>
                                  </div>
                                  <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Updated At</small>
                                    <strong>{new Date(selectedCertificate.updatedAt).toLocaleDateString()}</strong>
                                  </div>
                                </Col>
                              </Row>
                              <div className="mt-3">
                                <small className="text-muted d-block mb-2">SHA256 Hash</small>
                                <code className="p-2 bg-light rounded d-block small">
                                  {selectedCertificate.sha256Hash || (selectedCertificate.logoImage && selectedCertificate.logoImage.sha256Hash) || "—"}
                                </code>
                              </div>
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

          {(
            activeTab !== 'overview' &&
            activeTab !== 'universities' &&
            activeTab !== 'students' &&
            activeTab !== 'verifiers' &&
            activeTab !== 'certificates'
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

export default SuperAdminDashboard;
