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
import { FaUniversity, FaUserTie } from "react-icons/fa";

const InstitutionAdminLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    instituteEmail: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  useEffect(() => {
    gsap.from(".institution-card", {
      opacity: 0,
      y: 40,
      duration: 1,
      ease: "power3.out",
    });

    gsap.from(".institution-title", {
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

    gsap.from(".login-btn", {
      opacity: 0,
      y: 20,
      duration: 0.9,
      delay: 0.8,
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

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.instituteEmail || !formData.password) {
      setError("Email and password are required");
      return;
    }

    setLoading(true);

    try {
      const queryParams = new URLSearchParams({
        email: formData.instituteEmail,
        password: formData.password,
      });

      const response = await fetch(
        `http://localhost:8080/api/admin/login?${queryParams}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Invalid email or password");
      }

      const data = await response.json();
      setSuccess("Login successful! Redirecting...");
      localStorage.setItem("adminUser", JSON.stringify(data));
      setTimeout(() => {
        navigate("/institution/dashboard");
      }, 1500);
    } catch (err) {
      setError(err.message || "An error occurred during login");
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
          <Col md={6} lg={5}>
            <Card className="p-4 rounded-4 shadow-lg institution-card">
              <div className="text-center mb-3 institution-title">
                <FaUserTie size={50} className="text-primary mb-2" />
                <h3 className="fw-bold text-dark">
                  Institution Admin Login
                </h3>
                <p className="text-muted small">
                  University administrator secure access
                </p>
              </div>

              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleLogin}>
                <Form.Group className="mb-3 input-field">
                  <Form.Label className="fw-semibold">
                    Institution Email
                  </Form.Label>
                  <Form.Control
                    type="email"
                    name="instituteEmail"
                    value={formData.instituteEmail}
                    onChange={handleInputChange}
                    placeholder="Enter institution email"
                    className="py-2"
                  />
                </Form.Group>

                <Form.Group className="mb-4 input-field">
                  <Form.Label className="fw-semibold">
                    Password
                  </Form.Label>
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
                <a href="/institution-admin/register" className="text-primary fw-semibold">
                 Dont have an account? Register here!
                </a>
              </div>

              <div className="text-center mt-3">
                <a href="/" className="text-primary fw-semibold">
                  ← Back to Home
                </a>
              </div>
            </Card>
          </Col>

          <Col md={6} className="text-center text-white side-info d-none d-md-block">
            <div>
              <h1 className="fw-bold mb-3">
                <FaUniversity className="me-2 text-warning" />
                University Admin Portal
              </h1>

              <p className="lead" style={{ maxWidth: 450, margin: "auto" }}>
                Manage student records, issue secured certificates, and maintain
                academic data integrity with blockchain-grade verification.
              </p>

              <img
                src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=1200&auto=format&fit=crop"
                alt="University"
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

export default InstitutionAdminLogin;
