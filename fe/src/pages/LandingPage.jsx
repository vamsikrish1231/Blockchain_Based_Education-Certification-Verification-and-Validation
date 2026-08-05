import React, { useEffect } from "react";
import { useNavigate } from 'react-router-dom';

import { gsap } from "gsap";
import {
  Container,
  Navbar,
  Nav,
  Button,
  Row,
  Col,
  Card,
  Carousel,
  Form,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import AOS from "aos";
import "aos/dist/aos.css";
import { Dropdown } from "react-bootstrap";
import {
  FaShieldAlt,
  FaCheckCircle,
  FaLock,
  FaUniversity,
  FaQrcode,
  FaStar,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaGlobe,
  FaBolt,
  FaUsers,
} from "react-icons/fa";


const LandingPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    AOS.init({ duration: 900, once: true });

    // HERO text animation
    gsap.from(".hero-title", {
      opacity: 0,
      y: 40,
      duration: 1,
      ease: "power3.out",
    });

    gsap.from(".hero-subtext", {
      opacity: 0,
      y: 30,
      duration: 1.2,
      delay: 0.2,
      ease: "power3.out",
    });

    gsap.from(".hero-buttons", {
      opacity: 0,
      y: 20,
      duration: 1,
      delay: 0.4,
    });

    // HERO image animation
    gsap.from(".hero-image", {
      opacity: 0,
      scale: 0.8,
      duration: 1.2,
      delay: 0.3,
      ease: "power2.out",
    });

    // Cards animation
    gsap.from(".why-card", {
      opacity: 0,
      y: 50,
      duration: 0.9,
      stagger: 0.2,
      ease: "power2.out",
    });

    // Testimonials animation
    gsap.from(".test-card", {
      opacity: 0,
      y: 40,
      duration: 1,
      stagger: 0.2,
    });

    // Navbar fade-in
    gsap.from(".navbar", {
      opacity: 0,
      y: -20,
      duration: 0.8,
    });
  }, []);

  return (
    <>
      {/* NAVBAR */}
      <Navbar
        bg="light"
        expand="lg"
        fixed="top"
        data-bs-theme="light"
        className="shadow-sm py-3 navbar z-[3000]"
      >
        <Container>
          <Navbar.Brand className="fw-bold text-primary fs-3">
            <FaShieldAlt className="me-2 text-success" />
            ElimuChain
          </Navbar.Brand>

          <Navbar.Toggle aria-controls="main-nav" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon" />
          </Navbar.Toggle>
          <Navbar.Collapse id="main-nav" style={{ overflow: 'visible' }}>
            <Nav className="ms-auto">
              <Nav.Link href="#home" className="mx-2 fw-semibold">
                Home
              </Nav.Link>
              <Nav.Link href="#about" className="mx-2 fw-semibold">
                About
              </Nav.Link>
              <Nav.Link href="#why" className="mx-2 fw-semibold">
                Why Us
              </Nav.Link>
              <Nav.Link href="#testimonials" className="mx-2 fw-semibold">
                Testimonials
              </Nav.Link>
              <Nav.Link href="#contact" className="mx-2 fw-semibold">
                Contact
              </Nav.Link>
              <Dropdown align="end" className="mx-2">
                  <Dropdown.Toggle
                    variant="outline-primary"
                    id="login-dropdown"
                    className="fw-semibold px-3"
                  >
                    Login
                  </Dropdown.Toggle>

                  <Dropdown.Menu
                    className="shadow-sm z-[2000]"
                    renderOnMount
                    popperConfig={{
                      strategy: 'fixed',
                      modifiers: [
                        { name: 'preventOverflow', options: { boundary: 'viewport' } },
                        { name: 'computeStyles', options: { adaptive: false } },
                      ],
                    }}
                  >
                    <Dropdown.Item
                      onClick={() => navigate("/super-admin/login")}
                    >
                      Super Admin
                    </Dropdown.Item>

                    <Dropdown.Item
                      onClick={() => navigate("/institution-admin/login")}
                    >
                      Institution Admin
                    </Dropdown.Item>

                    <Dropdown.Item onClick={() => navigate("/student/login")}>
                      Student / Graduate
                    </Dropdown.Item>

                    <Dropdown.Item onClick={() => navigate("/verifier/login")}>
                      Verifier
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* HERO SECTION */}
      <section
        id="home"
        className="text-white d-flex align-items-center"
        style={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #1e5e72ff 0%, #2a5298 100%)",
          paddingTop: "80px",
        }}
      >
        <Container>
          <Row className="align-items-center">
            <Col lg={6} data-aos="fade-right">
              <h1 className="display-3 fw-bold hero-title">
                Secure Educational Certificates With{" "}
                <span className="text-warning">Blockchain Simulation</span>
              </h1>

              <p className="lead mt-3 mb-4 hero-subtext">
                A modern certificate verification platform using SHA-256
                hashing...
              </p>

              <div className="hero-buttons">
                <Button size="lg" variant="warning" className="fw-bold me-3">
                  <FaQrcode className="me-2" /> Verify Certificate
                </Button>
                <Button size="lg" variant="outline-light" className="fw-bold">
                  <FaBolt className="me-2" /> Learn More
                </Button>
              </div>
            </Col>

            <Col lg={6} data-aos="fade-left">
              <img
                src="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                alt="Blockchain Verification"
                className="img-fluid rounded-4 shadow-lg hero-image"
              />
            </Col>
          </Row>
        </Container>
      </section>

      {/* ABOUT US */}
      <section id="about" className="py-5 bg-light">
        <Container>
          <Row className="align-items-center">
            <Col lg={6} data-aos="fade-right">
              <img
                src="https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=800&q=80"
                alt="About"
                className="img-fluid rounded-4 shadow"
              />
            </Col>

            <Col lg={6} data-aos="fade-left">
              <h2 className="fw-bold text-primary">About ElimuChain</h2>
              <p className="lead text-muted mt-3">
                ElimuChain is a blockchain-inspired educational certificate
                verification system developed as a simulation for secure
                academic record management.
              </p>

              {[
                "Tamper-proof SHA-256 hash chaining",
                "Unified certificate management",
                "Institution-friendly dashboard",
                "Instant verification with QR codes",
                "Decentralized architecture simulation",
              ].map((item, i) => (
                <p className="d-flex" key={i}>
                  <FaCheckCircle className="text-success me-3 mt-1" />
                  {item}
                </p>
              ))}

              <Button variant="primary" className="fw-semibold mt-3">
                Explore Full System
              </Button>
            </Col>
          </Row>
        </Container>
      </section>

      {/* WHY CHOOSE US */}
      <section id="why" className="py-5">
        <Container className="text-center">
          <h2 className="fw-bold mb-4">Why Choose ElimuChain?</h2>
          <p className="text-muted mb-5">
            Designed for reliability, security, and transparency.
          </p>

          <Row>
            {[
              {
                icon: <FaShieldAlt size={40} />,
                title: "Tamper-Proof",
                desc: "SHA-256 chaining ensures permanent data integrity.",
              },
              {
                icon: <FaUniversity size={40} />,
                title: "Institution-Ready",
                desc: "Universities & schools can issue secure certificates.",
              },
              {
                icon: <FaQrcode size={40} />,
                title: "Instant Verification",
                desc: "Scan QR codes for real-time authenticity checks.",
              },
              {
                icon: <FaLock size={40} />,
                title: "High Security",
                desc: "Decentralized simulation with encrypted records.",
              },
            ].map((item, i) => (
              <Col md={6} lg={3} className="mb-4" key={i} data-aos="zoom-in">
                <Card className="h-100 shadow-lg border-0 p-4 hover-shadow why-card">
                  <div className="text-primary mb-3">{item.icon}</div>
                  <h5 className="fw-bold">{item.title}</h5>
                  <p className="text-muted">{item.desc}</p>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* AD SECTION */}
      <section className="py-5 bg-primary text-white">
        <Container>
          <Row className="align-items-center">
            <Col lg={8} data-aos="fade-right">
              <h3 className="fw-bold">
                Join the Movement Against Certificate Forgery
              </h3>
              <p className="lead">
                Over 10,000 fake certificates discovered annually. Help
                eliminate forgery with blockchain-grade verification.
              </p>
            </Col>
            <Col lg={4} data-aos="fade-left" className="text-lg-end">
              <Button size="lg" variant="warning" className="fw-bold text-dark">
                Start Verifying Now
              </Button>
            </Col>
          </Row>
        </Container>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-5 bg-light">
        <Container>
          <h2 className="fw-bold text-center mb-4">What Users Say</h2>

          <Row className="g-4" data-aos="zoom-in">
            {[
              {
                text: "ElimuChain reduced our certificate verification from 5 days to 20 seconds!",
                name: "Dr. Amina Hassan",
                role: "HR Director, NMB Bank",
              },
              {
                text: "A unified and secure verification system—exactly what Tanzania needs.",
                name: "Prof. John Mkude",
                role: "Vice Chancellor, UDSM",
              },
              {
                text: "Now I can prove my academic achievements instantly. A life-changer.",
                name: "Fatima Ali",
                role: "Graduate",
              },
            ].map((t, i) => (
              <Col md={6} lg={4} key={i}>
                <Card className="border-0 shadow h-100 text-center p-4 hover-shadow test-card">
                  <div className="mb-3">
                    {[...Array(5)].map((_, s) => (
                      <FaStar key={s} className="text-warning" />
                    ))}
                  </div>

                  <p className="lead italic">"{t.text}"</p>

                  <h6 className="fw-bold mt-3">{t.name}</h6>
                  <p className="text-muted small">{t.role}</p>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* CONTACT US */}
      <section id="contact" className="py-5">
        <Container>
          <Row>
            <Col lg={6} data-aos="fade-right">
              <h2 className="fw-bold mb-4">Contact Us</h2>

              <p className="d-flex">
                <FaMapMarkerAlt className="text-primary me-3 mt-1" />
                Nelson Mandela African Institution of Science and Technology,
                Arusha, Tanzania
              </p>

              <p className="d-flex">
                <FaPhone className="text-primary me-3 mt-1" /> +255 712 345 678
              </p>

              <p className="d-flex">
                <FaEnvelope className="text-primary me-3 mt-1" />
                info@elimuchain.ac.tz
              </p>
            </Col>

            <Col lg={6} data-aos="fade-left">
              <Form className="shadow p-4 rounded bg-light">
                <Form.Control
                  className="mb-3"
                  type="text"
                  placeholder="Full Name"
                />
                <Form.Control
                  className="mb-3"
                  type="email"
                  placeholder="Email Address"
                />
                <Form.Control
                  className="mb-3"
                  as="textarea"
                  rows={4}
                  placeholder="Your Message"
                />
                <Button variant="primary" className="w-100 fw-bold">
                  Send Message
                </Button>
              </Form>
            </Col>
          </Row>
        </Container>
      </section>

      {/* FOOTER */}
      <footer className="bg-dark text-white py-4">
        <Container className="text-center">
          <h5 className="fw-bold mb-2">
            <FaShieldAlt className="me-2 text-success" />
            ElimuChain
          </h5>
          <p className="text-muted small">
            © 2025 ElimuChain — Secure Certificate Verification for Tanzania
          </p>
        </Container>
      </footer>
    </>
  );
};

export default LandingPage;
