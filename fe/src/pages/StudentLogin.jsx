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
import { FaUserGraduate, FaGraduationCap } from "react-icons/fa";

const StudentLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    emailId: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  useEffect(() => {
    gsap.from(".student-card", {
      opacity: 0,
      y: 50,
      duration: 1,
      ease: "power3.out",
    });

    gsap.from(".student-title", {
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

    gsap.from(".login-button", {
      opacity: 0,
      y: 15,
      duration: 1,
      delay: 0.8,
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

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.emailId || !formData.password) {
      setError("Email and password are required");
      return;
    }

    setLoading(true);

    try {
      const queryParams = new URLSearchParams({
        email: formData.emailId,
        password: formData.password,
      });

      const response = await fetch(
        `http://localhost:8080/api/student/login?${queryParams}`,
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
      localStorage.setItem("studentUser", JSON.stringify(data));
      setTimeout(() => {
        navigate("/student/dashboard");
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
        background: "linear-gradient(135deg, #188b9aff 0%, #1d7ed8ff 100%)",
        display: "flex",
        alignItems: "center",
        paddingTop: "40px",
        paddingBottom: "40px",
      }}
    >
      <Container>
        <Row className="align-items-center justify-content-center">
          {/* LOGIN FORM */}
          <Col md={6} lg={5}>
            <Card className="p-4 rounded-4 shadow-lg student-card">
              <div className="text-center mb-3 student-title">
                <FaUserGraduate size={50} className="text-primary mb-2" />
                <h3 className="fw-bold text-dark">Student / Graduate Login</h3>
                <p className="text-muted small">Access your digital credentials</p>
              </div>

              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleLogin}>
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

                <Form.Group className="mb-4 input-animate">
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
                  className="w-100 fw-bold login-button"
                  size="lg"
                  variant="primary"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Logging in..." : "Login"}
                </Button>
              </Form>
               <div className="text-center mt-3">
                <a href="/student/register" className="text-primary fw-semibold">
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

          {/* RIGHT SIDE INFO */}
          <Col
            md={6}
            className="text-center text-white right-section d-none d-md-block"
          >
            <h1 className="fw-bold mb-3">
              <FaGraduationCap className="me-2 text-warning" />
              Welcome Student!
            </h1>
            <p className="lead" style={{ maxWidth: 400, margin: "auto" }}>
              Access your verified certificates, manage your digital academic
              identity, and verify credentials instantly.
            </p>

            <img
              src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
              alt="Student"
              className="img-fluid mt-4 rounded-4 shadow"
              style={{ maxWidth: "75%" }}
            />
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default StudentLogin;
