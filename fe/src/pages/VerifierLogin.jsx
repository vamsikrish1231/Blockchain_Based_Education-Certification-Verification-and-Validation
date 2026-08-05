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
import { FaShieldAlt, FaUserCheck } from "react-icons/fa";

const VerifierLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    verifierEmail: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  useEffect(() => {
    gsap.from(".verifier-card", {
      opacity: 0,
      y: 50,
      duration: 1,
      ease: "power3.out",
    });

    gsap.from(".verifier-title", {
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

    gsap.from(".login-btn", {
      opacity: 0,
      y: 20,
      delay: 0.9,
      duration: 1,
    });

    gsap.from(".right-pane", {
      opacity: 0,
      x: 50,
      duration: 1.3,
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

    if (!formData.verifierEmail || !formData.password) {
      setError("Email and password are required");
      return;
    }

    setLoading(true);

    try {
      const queryParams = new URLSearchParams({
        email: formData.verifierEmail,
        password: formData.password,
      });

      const response = await fetch(
        `http://localhost:8080/api/verifier/login?${queryParams}`,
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
      localStorage.setItem("verifierUser", JSON.stringify(data));
      setTimeout(() => {
        navigate("/verifier/dashboard");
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
        background: "linear-gradient(135deg, #0f766e 0%, #0a2540 100%)",
        display: "flex",
        alignItems: "center",
        paddingTop: "40px",
        paddingBottom: "40px",
      }}
    >
      <Container>
        <Row className="justify-content-center align-items-center">
          
          {/* LEFT SIDE LOGIN FORM */}
          <Col md={6} lg={5}>
            <Card className="p-4 rounded-4 shadow-lg verifier-card">
              <div className="text-center mb-3 verifier-title">
                <FaShieldAlt size={50} className="text-primary mb-2" />
                <h3 className="fw-bold text-dark">Verifier Login</h3>
                <p className="text-muted small">
                  Secure access for credential verifiers
                </p>
              </div>

              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleLogin}>

                <Form.Group className="mb-3 form-field">
                  <Form.Label className="fw-semibold">Verifier Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="verifierEmail"
                    value={formData.verifierEmail}
                    onChange={handleInputChange}
                    placeholder="Enter your email"
                    className="py-2"
                  />
                </Form.Group>

                <Form.Group className="mb-4 form-field">
                  <Form.Label className="fw-semibold">Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Enter your password"
                    className="py-2"
                  />
                </Form.Group>

                <Button
                  className="w-100 fw-bold login-btn"
                  size="lg"
                  variant="primary"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Logging in..." : "Login"}
                </Button>
              </Form>
              <div className="text-center mt-3">
                <a href="/verifier/register" className="text-primary fw-semibold">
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

          {/* RIGHT SIDE INFO & IMAGE */}
          <Col
            md={6}
            className="text-center text-white right-pane d-none d-md-block"
          >
            <h1 className="fw-bold mb-3">
              <FaUserCheck className="me-2 text-warning" />
              Credential Verification Portal
            </h1>

            <p className="lead" style={{ maxWidth: 420, margin: "auto" }}>
              Verify academic credentials instantly using secure, blockchain-backed verification technology.
            </p>

            <img
              src="https://images.unsplash.com/photo-1648337564744-f919c7c2fc02?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
              alt="Verification"
              className="img-fluid mt-4 rounded-4 shadow"
              style={{ maxWidth: "78%" }}
            />
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default VerifierLogin;
// End of recent edits