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
import { FaUniversity, FaUserPlus } from "react-icons/fa";

const InstitutionAdminRegister = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    instituteName: "",
    instituteEmail: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  useEffect(() => {
    gsap.from(".register-card", {
      opacity: 0,
      y: 40,
      duration: 1,
      ease: "power3.out",
    });

    gsap.from(".register-title", {
      opacity: 0,
      y: -20,
      duration: 1,
      delay: 0.3,
    });

    gsap.from(".input-field", {
      opacity: 0,
      x: -20,
      duration: 0.8,
      stagger: 0.2,
      delay: 0.5,
    });

    gsap.from(".register-btn", {
      opacity: 0,
      y: 20,
      duration: 0.9,
      delay: 0.9,
    });

    gsap.from(".side-info", {
      opacity: 0,
      x: 40,
      duration: 1,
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
    if (!formData.fullName || !formData.instituteName || !formData.instituteEmail || !formData.password) {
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
      const response = await fetch("http://localhost:8080/api/admin/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          instituteName: formData.instituteName,
          instituteEmail: formData.instituteEmail,
          password: formData.password,
        }),
      });

      if (!response.ok) {
        throw new Error("Registration failed. Please try again.");
      }

      const data = await response.json();
      setSuccess("Registration successful! Redirecting to login...");
      setTimeout(() => {
        navigate("/institution-admin/login");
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
        background: "linear-gradient(135deg, #0e3c7e 0%, #1c5ccf 100%)",
        display: "flex",
        alignItems: "center",
      }}
    >
      <Container>
        <Row className="justify-content-center align-items-center">
          {/* Registration Form */}
          <Col md={6} lg={5}>
            <Card className="p-4 rounded-4 shadow-lg register-card">
              <div className="text-center mb-3 register-title">
                <FaUserPlus size={50} className="text-primary mb-2" />
                <h3 className="fw-bold text-dark">Institution Admin Registration</h3>
                <p className="text-muted small">
                  Create your university administrator account
                </p>
              </div>

              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleRegister}>
                <Form.Group className="mb-3 input-field">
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

                <Form.Group className="mb-3 input-field">
                  <Form.Label className="fw-semibold">Institution Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="instituteName"
                    value={formData.instituteName}
                    onChange={handleInputChange}
                    placeholder="Enter institution name"
                    className="py-2"
                  />
                </Form.Group>

                <Form.Group className="mb-3 input-field">
                  <Form.Label className="fw-semibold">Institution Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="instituteEmail"
                    value={formData.instituteEmail}
                    onChange={handleInputChange}
                    placeholder="Enter institutional email"
                    className="py-2"
                  />
                </Form.Group>

                <Form.Group className="mb-3 input-field">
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

                <Form.Group className="mb-4 input-field">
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
                  className="w-100 register-btn fw-bold"
                  size="lg"
                  variant="primary"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Registering..." : "Register"}
                </Button>
              </Form>

              <div className="text-center mt-3">
                <a href="/institution-admin/login" className="text-primary fw-semibold">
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

          {/* Right Side Info Section */}
          <Col md={6} className="text-center text-white side-info d-none d-md-block">
            <div>
              <h1 className="fw-bold mb-3">
                <FaUniversity className="me-2 text-warning" />
                Institution Admin Registration
              </h1>

              <p className="lead" style={{ maxWidth: 450, margin: "auto" }}>
                Get access to secure certificate issuance, student record management,
                and academic verification tools powered by blockchain simulation.
              </p>

              <img
                src="https://images.unsplash.com/photo-1556761175-4b46a572b786?q=80&w=1200&auto=format&fit=crop"
                alt="University Registration"
                className="img-fluid mt-4 rounded-4 shadow"
                style={{ maxWidth: "80%" }}
              />
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default InstitutionAdminRegister;
