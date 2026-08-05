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
import { FaShieldAlt, FaUserShield } from "react-icons/fa";

const SuperAdminLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  useEffect(() => {
    gsap.from(".login-card", {
      opacity: 0,
      y: 40,
      duration: 1,
      ease: "power3.out",
    });

    gsap.from(".login-title", {
      opacity: 0,
      y: -20,
      duration: 1,
      delay: 0.3,
    });

    gsap.from(".login-input", {
      opacity: 0,
      x: -20,
      duration: 0.8,
      stagger: 0.2,
      delay: 0.5,
    });

    gsap.from(".login-btn", {
      opacity: 0,
      y: 20,
      duration: 0.9,
      delay: 0.8,
    });
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setError("");
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validate inputs
    if (!formData.username || !formData.password) {
      setError("Username and password are required");
      return;
    }

    // Check hardcoded credentials
    if (formData.username === "admin" && formData.password === "admin") {
      setSuccess("Login successful! Redirecting to dashboard...");
      setLoading(true);
      setTimeout(() => {
        navigate("/super-admin/dashboard");
      }, 1500);
    } else {
      setError("Invalid username or password");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #1e5e72 0%, #2a5298 100%)",
        display: "flex",
        alignItems: "center",
      }}
    >
      <Container>
        <Row className="justify-content-center">
          <Col md={6} lg={5}>
            <Card className="p-4 rounded-4 shadow-lg login-card">
              <div className="text-center mb-3 login-title">
                <FaUserShield size={50} className="text-primary mb-2" />
                <h3 className="fw-bold text-dark">Super Admin Login</h3>
                <p className="text-muted small">
                  Secure access to administrative controls
                </p>
              </div>

              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleLogin}>
                <Form.Group className="mb-3 login-input">
                  <Form.Label className="fw-semibold">Username</Form.Label>
                  <Form.Control
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    placeholder="Enter username"
                    className="py-2"
                  />
                </Form.Group>

                <Form.Group className="mb-4 login-input">
                  <Form.Label className="fw-semibold">Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Enter password"
                    className="py-2"
                  />
                </Form.Group>

                <Button
                  className="w-100 login-btn fw-bold"
                  size="lg"
                  variant="primary"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Logging in..." : "Login"}
                </Button>
              </Form>

              <div className="text-center mt-3">
                <a href="/" className="text-primary fw-semibold">
                  ← Back to Home
                </a>
              </div>
            </Card>
          </Col>

          <Col md={6} className="text-center text-white d-none d-md-block">
            <div>
              <h1 className="fw-bold mb-3">
                <FaShieldAlt className="me-2 text-warning" />
                ElimuChain Super Admin
              </h1>
              <p className="lead" style={{ maxWidth: 450, margin: "auto" }}>
                Manage institutions, validate system activity, and ensure secure certificate issuance using blockchain-grade protection.
              </p>

              <img
                src="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=1000&auto=format&fit=crop"
                alt="Admin Security"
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

export default SuperAdminLogin;
