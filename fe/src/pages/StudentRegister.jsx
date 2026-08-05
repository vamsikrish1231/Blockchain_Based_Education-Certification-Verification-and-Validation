import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Card,
  Alert,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import { gsap } from "gsap";
import { FaUserGraduate, FaRegIdCard } from "react-icons/fa";

const StudentRegister = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    studentId: "",
    emailId: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  useEffect(() => {
    gsap.from(".register-card", {
      opacity: 0,
      y: 50,
      duration: 1,
      ease: "power3.out",
    });

    gsap.from(".register-title", {
      opacity: 0,
      y: -20,
      duration: 1,
      delay: 0.3,
    });

    gsap.from(".input-animate", {
      opacity: 0,
      x: -30,
      duration: 1,
      stagger: 0.2,
      delay: 0.4,
    });

    gsap.from(".register-button", {
      opacity: 0,
      y: 15,
      duration: 1,
      delay: 0.9,
    });

    gsap.from(".right-section", {
      opacity: 0,
      x: 50,
      duration: 1.2,
    });
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setError("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validation
    if (!formData.fullName || !formData.studentId || !formData.emailId || !formData.password) {
      setError("All fields are required");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 5) {
      setError("Password must be at least 5 characters");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://localhost:8080/api/student/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          studentId: formData.studentId,
          emailId: formData.emailId,
          password: formData.password,
        }),
      });

      if (!response.ok) {
        throw new Error("Registration failed. Please try again.");
      }

      const data = await response.json();
      setSuccess("Registration successful! Redirecting to login...");
      setTimeout(() => {
        navigate("/student/login");
      }, 2000);
    } catch (err) {
      setError(err.message || "An error occurred during registration");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #188b9aff 0%, #1d7ed8ff 100%)",
        display: "flex",
        alignItems: "center",
        paddingTop: "40px",
        paddingBottom: "40px",
      }}
    >
      <Container>
        <Row className="align-items-center justify-content-center">
          {/* REGISTRATION FORM */}
          <Col md={6} lg={5}>
            <Card className="p-4 rounded-4 shadow-lg register-card">
              <div className="text-center mb-3 register-title">
                <FaRegIdCard size={50} className="text-primary mb-2" />
                <h3 className="fw-bold text-dark">Student Registration</h3>
                <p className="text-muted small">
                  Create your digital academic identity
                </p>
              </div>

              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleRegister}>
                <Form.Group className="mb-3 input-animate">
                  <Form.Label className="fw-semibold">Full Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Enter full name"
                    className="py-2"
                  />
                </Form.Group>

                <Form.Group className="mb-3 input-animate">
                  <Form.Label className="fw-semibold">Email Address</Form.Label>
                  <Form.Control
                    type="email"
                    name="emailId"
                    value={formData.emailId}
                    onChange={handleInputChange}
                    placeholder="Enter your email"
                    className="py-2"
                  />
                </Form.Group>

                <Form.Group className="mb-3 input-animate">
                  <Form.Label className="fw-semibold">Student ID / Registration No.</Form.Label>
                  <Form.Control
                    type="text"
                    name="studentId"
                    value={formData.studentId}
                    onChange={handleInputChange}
                    placeholder="Enter your student ID"
                    className="py-2"
                  />
                </Form.Group>

                <Form.Group className="mb-3 input-animate">
                  <Form.Label className="fw-semibold">Create Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Enter password"
                    className="py-2"
                  />
                </Form.Group>

                <Form.Group className="mb-4 input-animate">
                  <Form.Label className="fw-semibold">Confirm Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Confirm password"
                    className="py-2"
                  />
                </Form.Group>

                <Button
                  className="w-100 fw-bold register-button"
                  size="lg"
                  variant="primary"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Registering..." : "Register"}
                </Button>
              </Form>

              <div className="text-center mt-3">
                <a href="/student/login" className="text-primary fw-semibold">
                  Already have an account? Login here
                </a>
              </div>

              <div className="text-center mt-3">
                <a href="/" className="text-primary fw-semibold">
                  ← Back to Home
                </a>
              </div>
            </Card>
          </Col>

          {/* RIGHT SIDE INFO */}
          <Col
            md={6}
            className="text-center text-white right-section d-none d-md-block"
          >
            <h1 className="fw-bold mb-3">
              <FaUserGraduate className="me-2 text-warning" />
              Join ElimuChain Today!
            </h1>

            <p className="lead" style={{ maxWidth: 420, margin: "auto" }}>
              Register to access verified certificates, track your academic achievements,
              and secure your credentials with blockchain-grade protection.
            </p>

            <img
              src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=1200&auto=format&fit=crop"
              alt="Student Registration"
              className="img-fluid mt-4 rounded-4 shadow"
              style={{ maxWidth: "75%" }}
            />
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default StudentRegister;
