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
import { FaShieldAlt, FaUserPlus } from "react-icons/fa";

const VerifierRegister = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    organizationName: "",
    verifierEmail: "",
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

    gsap.from(".form-field", {
      opacity: 0,
      x: -30,
      duration: 1,
      stagger: 0.2,
      delay: 0.4,
    });

    gsap.from(".register-btn", {
      opacity: 0,
      y: 20,
      delay: 0.9,
      duration: 1,
    });

    gsap.from(".right-pane", {
      opacity: 0,
      x: 60,
      duration: 1.3,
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
    if (!formData.fullName || !formData.organizationName || !formData.verifierEmail || !formData.password) {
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
      const response = await fetch("http://localhost:8080/api/verifier/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          organizationName: formData.organizationName,
          verifierEmail: formData.verifierEmail,
          password: formData.password,
        }),
      });

      if (!response.ok) {
        throw new Error("Registration failed. Please try again.");
      }

      const data = await response.json();
      setSuccess("Registration successful! Redirecting to login...");
      setTimeout(() => {
        navigate("/verifier/login");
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
        background: "linear-gradient(135deg, #0f766e 0%, #0a2540 100%)",
        display: "flex",
        alignItems: "center",
        paddingTop: "40px",
        paddingBottom: "40px",
      }}
    >
      <Container>
        <Row className="justify-content-center align-items-center">

          {/* LEFT SIDE REGISTER FORM */}
          <Col md={6} lg={5}>
            <Card className="p-4 rounded-4 shadow-lg register-card">
              <div className="text-center mb-3 register-title">
                <FaUserPlus size={50} className="text-primary mb-2" />
                <h3 className="fw-bold text-dark">Verifier Registration</h3>
                <p className="text-muted small">
                  Create your secure verification account
                </p>
              </div>

              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleRegister}>

                <Form.Group className="mb-3 form-field">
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

                <Form.Group className="mb-3 form-field">
                  <Form.Label className="fw-semibold">Organization Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="organizationName"
                    value={formData.organizationName}
                    onChange={handleInputChange}
                    placeholder="Enter organization"
                    className="py-2"
                  />
                </Form.Group>

                <Form.Group className="mb-3 form-field">
                  <Form.Label className="fw-semibold">Verifier Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="verifierEmail"
                    value={formData.verifierEmail}
                    onChange={handleInputChange}
                    placeholder="Enter work email"
                    className="py-2"
                  />
                </Form.Group>

                <Form.Group className="mb-3 form-field">
                  <Form.Label className="fw-semibold">Create Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Create password"
                    className="py-2"
                  />
                </Form.Group>

                <Form.Group className="mb-4 form-field">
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
                  className="w-100 fw-bold register-btn"
                  size="lg"
                  variant="primary"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Registering..." : "Register"}
                </Button>
              </Form>

              <div className="text-center mt-3">
                <a href="/verifier/login" className="text-primary fw-semibold">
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

          {/* RIGHT SIDE INFO & IMAGE */}
          <Col
            md={6}
            className="text-center text-white right-pane d-none d-md-block"
          >
            <h1 className="fw-bold mb-3">
              <FaShieldAlt className="me-2 text-warning" />
              Become a Verified Partner
            </h1>

            <p className="lead" style={{ maxWidth: 420, margin: "auto" }}>
              Register to verify academic credentials securely using blockchain-backed
              authentication technology.
            </p>

            <img
              src="https://images.unsplash.com/photo-1648337564744-f919c7c2fc02?q=80&w=1200&auto=format&fit=crop"
              alt="Verification Register"
              className="img-fluid mt-4 rounded-4 shadow"
              style={{ maxWidth: "78%" }}
            />
          </Col>

        </Row>
      </Container>
    </div>
  );
};

export default VerifierRegister;
