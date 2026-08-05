import React, { useState, useRef } from 'react';
import jsQR from 'jsqr';
import Quagga from '@ericblade/quagga2';
import * as pdfjsLib from 'pdfjs-dist';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import 'bootstrap/dist/css/bootstrap.min.css';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

// Custom CSS for modern card-based design
const customStyles = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  @keyframes slideIn {
    from { opacity: 0; transform: translateX(-20px); }
    to { opacity: 1; transform: translateX(0); }
  }
  
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }
  
  .scan-card {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    border-radius: 16px;
    border: 1px solid rgba(0,0,0,0.08);
    background: white;
    overflow: hidden;
    animation: slideIn 0.5s ease;
  }
  
  .scan-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 24px rgba(0,0,0,0.12) !important;
  }
  
  .code-result-card {
    border-radius: 12px;
    border: 2px solid #e3f2fd;
    background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%);
    padding: 16px;
    margin-bottom: 12px;
    transition: all 0.3s ease;
    animation: fadeIn 0.5s ease;
  }
  
  .code-result-card:hover {
    transform: translateX(4px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }
  
  .stat-box {
    border-radius: 16px;
    padding: 24px;
    transition: all 0.3s ease;
    animation: fadeIn 0.6s ease;
  }
  
  .stat-box:hover {
    transform: translateY(-4px) scale(1.02);
  }
  
  .glass-navbar {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid rgba(0,0,0,0.05);
  }
  
  .upload-zone {
    border: 3px dashed #00d4ff;
    border-radius: 24px;
    padding: 60px 40px;
    text-align: center;
    background: linear-gradient(135deg, rgba(0, 212, 255, 0.05) 0%, rgba(102, 126, 234, 0.05) 100%);
    transition: all 0.3s ease;
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }
  
  .upload-zone:hover {
    border-color: #667eea;
    background: linear-gradient(135deg, rgba(0, 212, 255, 0.1) 0%, rgba(102, 126, 234, 0.1) 100%);
    transform: translateY(-4px);
    box-shadow: 0 12px 24px rgba(0, 212, 255, 0.2);
  }
  
  .upload-zone.drag-over {
    border-color: #43e97b;
    background: linear-gradient(135deg, rgba(67, 233, 123, 0.15) 0%, rgba(56, 249, 215, 0.15) 100%);
    transform: scale(1.02);
  }
  
  .upload-icon {
    font-size: 80px;
    margin-bottom: 20px;
    animation: float 3s ease-in-out infinite;
    display: inline-block;
  }
  
  .upload-zone input[type="file"] {
    position: absolute;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    opacity: 0;
    cursor: pointer;
  }
  
  .browse-btn {
    background: linear-gradient(135deg, #00d4ff 0%, #667eea 100%);
    border: none;
    color: white;
    padding: 12px 32px;
    border-radius: 24px;
    font-weight: 600;
    transition: all 0.3s ease;
    display: inline-block;
    margin-top: 16px;
    cursor: pointer;
  }
  
  .browse-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 16px rgba(0, 212, 255, 0.3);
  }
`;

const VerifierDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [scanHistory, setScanHistory] = useState([]);
  const [userName, setUserName] = useState("");

  React.useEffect(() => {
    // Inject custom styles
    const styleSheet = document.createElement("style");
    styleSheet.innerText = customStyles;
    document.head.appendChild(styleSheet);

    // Get user info from localStorage
    const userEmail = localStorage.getItem('userEmail') || localStorage.getItem('email');
    const userFullName = localStorage.getItem('userName') || localStorage.getItem('fullName');
    setUserName(userFullName || userEmail || 'Verifier');

    return () => {
      if (styleSheet.parentNode) {
        styleSheet.parentNode.removeChild(styleSheet);
      }
    };
  }, []);

  // Stats for overview
  const stats = {
    totalScans: scanHistory.length,
    qrScans: scanHistory.filter(s => s.type === 'qr').length,
    pdfScans: scanHistory.filter(s => s.type === 'pdf').length,
    codesFound: scanHistory.reduce((acc, s) => acc + (s.codesFound || 0), 0)
  };

  const addToHistory = (scanData) => {
    setScanHistory(prev => [scanData, ...prev].slice(0, 10));
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
    }}>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-light glass-navbar shadow-sm fixed-top">
        <div className="container-fluid">
          <span className="navbar-brand mb-0 h1 fw-bold" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontSize: '1.3rem'
          }}>
            🔍 Verifier Dashboard
          </span>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <button
                  className={`nav-link btn btn-link ${activeTab === 'overview' ? 'fw-bold text-primary' : ''}`}
                  onClick={() => setActiveTab('overview')}
                  style={{ transition: 'all 0.3s ease' }}
                >
                  📊 Overview
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link btn btn-link ${activeTab === 'qr' ? 'fw-bold text-primary' : ''}`}
                  onClick={() => setActiveTab('qr')}
                  style={{ transition: 'all 0.3s ease' }}
                >
                  📱 QR Code Scanning
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link btn btn-link ${activeTab === 'pdf' ? 'fw-bold text-primary' : ''}`}
                  onClick={() => setActiveTab('pdf')}
                  style={{ transition: 'all 0.3s ease' }}
                >
                  📄 PDF Scanning
                </button>
              </li>
            </ul>
            <button
              className="btn btn-outline-primary"
              onClick={() => { localStorage.clear(); window.location.href = '/'; }}
              style={{ borderRadius: '20px', padding: '6px 20px' }}
            >
              🚪 Sign Out
            </button>
          </div>
        </div>
      </nav>

      {/* Welcome Banner */}
      <div className="container-fluid" style={{ paddingTop: '88px' }}>
        <div className="alert border-0 shadow-sm" role="alert" style={{
          borderRadius: '16px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white'
        }}>
          <h4 className="alert-heading mb-2">👋 Welcome, {userName}!</h4>
          <p className="mb-0 opacity-90">Scan QR codes and PDFs to verify and extract information efficiently.</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container-fluid">
        {activeTab === 'overview' && <OverviewSection stats={stats} history={scanHistory} />}
        {activeTab === 'qr' && <QRScanningSection addToHistory={addToHistory} />}
        {activeTab === 'pdf' && <PDFScanningSection addToHistory={addToHistory} />}
      </div>
    </div>
  );
};

// Overview Section Component
const OverviewSection = ({ stats, history }) => {
  const pieData = [
    { name: 'QR Scans', value: stats.qrScans, color: '#0d6efd' },
    { name: 'PDF Scans', value: stats.pdfScans, color: '#198754' }
  ];

  const barData = [
    { name: 'Total Scans', value: stats.totalScans },
    { name: 'Codes Found', value: stats.codesFound }
  ];

  return (
    <div className="row">
      {/* Stats Cards */}
      <div className="col-md-3 mb-4">
        <div className="card text-white shadow-sm border-0 stat-box" style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}>
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <h6 className="card-title opacity-75 mb-2">Total Scans</h6>
                <h2 className="display-4 fw-bold mb-0">{stats.totalScans}</h2>
              </div>
              <div style={{ fontSize: '40px', opacity: 0.3 }}>📊</div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-md-3 mb-4">
        <div className="card text-white shadow-sm border-0 stat-box" style={{
          background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
        }}>
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <h6 className="card-title opacity-75 mb-2">QR Scans</h6>
                <h2 className="display-4 fw-bold mb-0">{stats.qrScans}</h2>
              </div>
              <div style={{ fontSize: '40px', opacity: 0.3 }}>📱</div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-md-3 mb-4">
        <div className="card text-white shadow-sm border-0 stat-box" style={{
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
        }}>
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <h6 className="card-title opacity-75 mb-2">PDF Scans</h6>
                <h2 className="display-4 fw-bold mb-0">{stats.pdfScans}</h2>
              </div>
              <div style={{ fontSize: '40px', opacity: 0.3 }}>📄</div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-md-3 mb-4">
        <div className="card text-white shadow-sm border-0 stat-box" style={{
          background: 'linear-gradient(135deg, #ffa751 0%, #ffe259 100%)'
        }}>
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <h6 className="card-title opacity-75 mb-2">Codes Found</h6>
                <h2 className="display-4 fw-bold mb-0">{stats.codesFound}</h2>
              </div>
              <div style={{ fontSize: '40px', opacity: 0.3 }}>🔍</div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="col-md-6 mb-4">
        <div className="card shadow-sm border-0" style={{ borderRadius: '16px' }}>
          <div className="card-header border-0 pt-4 px-4" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '16px 16px 0 0'
          }}>
            <h5 className="mb-0 text-white fw-bold">📊 Scan Distribution</h5>
          </div>
          <div className="card-body p-4">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="col-md-6 mb-4">
        <div className="card shadow-sm border-0" style={{ borderRadius: '16px' }}>
          <div className="card-header border-0 pt-4 px-4" style={{
            background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
            borderRadius: '16px 16px 0 0'
          }}>
            <h5 className="mb-0 text-white fw-bold">📈 Activity Overview</h5>
          </div>
          <div className="card-body p-4">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#43e97b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="col-12">
        <div className="card shadow border-0" style={{ borderRadius: '16px' }}>
          <div className="card-header border-0 pt-4 px-4" style={{
            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            borderRadius: '16px 16px 0 0'
          }}>
            <h5 className="mb-0 text-white fw-bold">📋 Recent Scan History</h5>
          </div>
          <div className="card-body p-4">
            {history.length === 0 ? (
              <div className="text-center py-5">
                <div style={{ fontSize: '64px', opacity: 0.3 }}>📊</div>
                <p className="text-muted mt-3 mb-0">No scan history yet. Start scanning!</p>
              </div>
            ) : (
              <div className="row g-3">
                {history.map((item, idx) => (
                  <div key={idx} className="col-12">
                    <div className="scan-card shadow-sm p-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center gap-3">
                          <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '12px',
                            background: item.type === 'qr'
                              ? 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
                              : 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '24px'
                          }}>
                            {item.type === 'qr' ? '📱' : '📄'}
                          </div>
                          <div>
                            <div className="fw-bold">{item.fileName}</div>
                            <small className="text-muted">
                              <span className={`badge ${item.type === 'qr' ? 'bg-success' : 'bg-info'}`} style={{ borderRadius: '8px' }}>
                                {item.type === 'qr' ? 'QR Scan' : 'PDF Scan'}
                              </span>
                              <span className="ms-2">{item.time}</span>
                            </small>
                          </div>
                        </div>
                        <div className="text-end">
                          <div className="badge bg-primary" style={{
                            borderRadius: '12px',
                            padding: '8px 16px',
                            fontSize: '14px'
                          }}>
                            {item.codesFound} {item.codesFound === 1 ? 'Code' : 'Codes'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// QR Scanning Section Component
const QRScanningSection = ({ addToHistory }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [extractedLink, setExtractedLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setExtractedLink('');
      setError('');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setExtractedLink('');
      setError('');
    } else {
      setError('Please drop a valid image file');
    }
  };

  const loadImage = (file) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load image'));
      };
      img.src = url;
    });
  };

  const getImageData = (img) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  };

  const handleScan = async () => {
    if (!selectedFile) {
      setError('Please select a QR code image first');
      return;
    }

    setLoading(true);
    setError('');
    setExtractedLink('');

    try {
      const img = await loadImage(selectedFile);
      const imageData = getImageData(img);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      });

      if (code && code.data) {
        setExtractedLink(code.data);
        addToHistory({
          time: new Date().toLocaleString(),
          type: 'qr',
          fileName: selectedFile.name,
          codesFound: 1
        });
      } else {
        setError('Could not detect or decode QR code in the image.');
      }
    } catch (err) {
      setError('Error processing image: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(extractedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isValidUrl = (string) => {
    return string.startsWith('http://') || string.startsWith('https://');
  };

  return (
    <div className="card shadow-sm border-0" style={{ borderRadius: '16px' }}>
      <div className="card-header border-0 pt-4 px-4" style={{
        background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        borderRadius: '16px 16px 0 0'
      }}>
        <h3 className="mb-0 text-white fw-bold">📱 QR Code Scanner</h3>
      </div>
      <div className="card-body p-4">
        <div className="mb-4">
          <h5 className="mb-3 fw-bold">Upload QR Code Image</h5>
          <div
            className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="upload-icon">☁️</div>
            <h5 className="mb-2" style={{ color: '#667eea' }}>
              {selectedFile ? selectedFile.name : 'Drag files to upload'}
            </h5>
            <p className="text-muted mb-0">or</p>
            <div className="browse-btn">Browse Files</div>
            <p className="text-muted mt-3 mb-0" style={{ fontSize: '0.85rem' }}>
              Max file size: 10MB<br />
              Supported formats: JPG, PNG, GIF, SVG, WEBP
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
          </div>
        </div>

        {previewUrl && (
          <div className="mb-4 text-center">
            <div className="p-3 bg-light rounded" style={{ borderRadius: '16px' }}>
              <img
                src={previewUrl}
                alt="QR Code Preview"
                style={{ maxWidth: '300px', maxHeight: '300px', borderRadius: '12px' }}
                className="shadow-sm"
              />
            </div>
          </div>
        )}

        <button
          className="btn w-100 mb-3 text-white fw-bold"
          style={{
            background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
            border: 'none',
            borderRadius: '12px',
            padding: '14px',
            fontSize: '1.1rem',
            transition: 'all 0.3s ease'
          }}
          onClick={handleScan}
          disabled={!selectedFile || loading}
          onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
          onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status"></span>
              Scanning...
            </>
          ) : (
            '🔍 Scan QR Code'
          )}
        </button>

        {error && (
          <div className="alert alert-danger" role="alert">
            ❌ {error}
          </div>
        )}

        {extractedLink && (
          <div className="alert alert-success" role="alert">
            <h4 className="alert-heading">✅ Extracted Content</h4>
            <p className="mb-2" style={{ wordBreak: 'break-all' }}>
              <strong>{extractedLink}</strong>
            </p>
            <hr />
            <div className="d-flex gap-2 flex-wrap">
              <button className="btn btn-outline-success btn-sm" onClick={copyToClipboard}>
                {copied ? '✓ Copied!' : '📋 Copy'}
              </button>
              {isValidUrl(extractedLink) && (
                <a href={extractedLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm">
                  🔗 Open Link
                </a>
              )}
            </div>
          </div>
        )}
      </div>
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
};

// PDF Scanning Section Component
const PDFScanningSection = ({ addToHistory }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [extractedCodes, setExtractedCodes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
      setExtractedCodes([]);
      setError('');
      setProgress(0);
    } else {
      setError('Please select a valid PDF file');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
      setExtractedCodes([]);
      setError('');
      setProgress(0);
    } else {
      setError('Please drop a valid PDF file');
    }
  };

  const scanImageForCodes = async (canvas) => {
    const codes = [];
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    const qrCode = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: "dontInvert",
    });

    if (qrCode && qrCode.data) {
      codes.push({
        type: 'QR Code',
        data: qrCode.data,
        location: qrCode.location
      });
    }

    const barcodeReaders = [
      'code_128_reader', 'ean_reader', 'ean_8_reader',
      'code_39_reader', 'codabar_reader', 'upc_reader'
    ];

    for (const reader of barcodeReaders) {
      try {
        const barcodeResult = await new Promise((resolve, reject) => {
          Quagga.decodeSingle({
            src: canvas.toDataURL('image/png'),
            numOfWorkers: 0,
            locate: true,
            decoder: { readers: [reader] }
          }, (result) => {
            if (result && result.codeResult) {
              resolve(result);
            } else {
              reject();
            }
          });
        });

        if (barcodeResult && barcodeResult.codeResult) {
          const isDuplicate = codes.some(c => c.data === barcodeResult.codeResult.code);
          if (!isDuplicate) {
            codes.push({
              type: `Barcode (${barcodeResult.codeResult.format})`,
              data: barcodeResult.codeResult.code,
              location: null
            });
          }
        }
      } catch (err) { }
    }

    return codes;
  };

  const processPDFPage = async (page, pageNumber) => {
    const viewport = page.getViewport({ scale: 3.0 });
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({
      canvasContext: context,
      viewport: viewport
    }).promise;

    const codes = await scanImageForCodes(canvas);

    return codes.map(code => ({
      ...code,
      page: pageNumber
    }));
  };

  const handleScan = async () => {
    if (!selectedFile) {
      setError('Please select a PDF file first');
      return;
    }

    setLoading(true);
    setError('');
    setExtractedCodes([]);
    setProgress(0);

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const numPages = pdf.numPages;
      const allCodes = [];

      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const pageCodes = await processPDFPage(page, i);
        allCodes.push(...pageCodes);
        setProgress(Math.round((i / numPages) * 100));
      }

      if (allCodes.length === 0) {
        setError('No QR codes or barcodes found in the PDF');
      } else {
        setExtractedCodes(allCodes);
        addToHistory({
          time: new Date().toLocaleString(),
          type: 'pdf',
          fileName: selectedFile.name,
          codesFound: allCodes.length
        });
      }
    } catch (err) {
      setError('Error processing PDF: ' + err.message);
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const isValidUrl = (string) => {
    return string.startsWith('http://') || string.startsWith('https://');
  };

  return (
    <div className="card shadow-sm border-0" style={{ borderRadius: '16px' }}>
      <div className="card-header border-0 pt-4 px-4" style={{
        background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        borderRadius: '16px 16px 0 0'
      }}>
        <h3 className="mb-0 text-white fw-bold">📄 PDF Scanner</h3>
      </div>
      <div className="card-body p-4">
        <div className="mb-4">
          <h5 className="mb-3 fw-bold">Upload PDF Document</h5>
          <div
            className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="upload-icon">☁️</div>
            <h5 className="mb-2" style={{ color: '#667eea' }}>
              {selectedFile ? selectedFile.name : 'Drag files to upload'}
            </h5>
            <p className="text-muted mb-0">or</p>
            <div className="browse-btn">Browse Files</div>
            <p className="text-muted mt-3 mb-0" style={{ fontSize: '0.85rem' }}>
              Max file size: 10MB<br />
              Supported formats: PDF
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
          </div>
        </div>

        {selectedFile && (
          <div className="alert border-0 shadow-sm" style={{
            background: 'linear-gradient(135deg, rgba(79, 172, 254, 0.1) 0%, rgba(0, 242, 254, 0.1) 100%)',
            borderRadius: '12px'
          }}>
            <strong>📄 Selected:</strong> {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
          </div>
        )}

        <button
          className="btn w-100 mb-3 text-white fw-bold"
          style={{
            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            border: 'none',
            borderRadius: '12px',
            padding: '14px',
            fontSize: '1.1rem',
            transition: 'all 0.3s ease'
          }}
          onClick={handleScan}
          disabled={!selectedFile || loading}
          onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
          onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status"></span>
              Scanning... {progress}%
            </>
          ) : (
            '🔍 Scan PDF'
          )}
        </button>

        {loading && (
          <div className="progress mb-3" style={{ height: '25px' }}>
            <div
              className="progress-bar progress-bar-striped progress-bar-animated"
              style={{ width: `${progress}%` }}
            >
              {progress}%
            </div>
          </div>
        )}

        {error && (
          <div className="alert alert-danger" role="alert">❌ {error}</div>
        )}

        {extractedCodes.length > 0 && (
          <div className="alert alert-success border-0 shadow-sm" role="alert" style={{ borderRadius: '16px' }}>
            <h4 className="alert-heading mb-3">✅ Found {extractedCodes.length} Code(s)</h4>
            <hr />
            <div className="row g-3 mt-3">
              {extractedCodes.map((code, index) => (
                <div key={index} className="col-12">
                  <div className="code-result-card">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div>
                        <span className={`badge ${code.type.includes('QR') ? 'bg-info' : 'bg-warning'} me-2`} style={{ borderRadius: '8px', padding: '6px 12px' }}>
                          {code.type.includes('QR') ? '📱 ' : '📊 '}{code.type}
                        </span>
                        <span className="badge bg-secondary" style={{ borderRadius: '8px', padding: '6px 12px' }}>
                          📄 Page {code.page}
                        </span>
                      </div>
                    </div>
                    <div className="p-3 bg-white rounded mb-3" style={{ border: '1px solid rgba(0,0,0,0.1)' }}>
                      <code className="d-block" style={{ wordBreak: 'break-all', fontSize: '0.9rem', color: '#333' }}>
                        {code.data}
                      </code>
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => copyToClipboard(code.data, index)}
                        style={{ borderRadius: '10px', padding: '8px 16px' }}
                      >
                        {copiedIndex === index ? '✅ Copied!' : '📋 Copy'}
                      </button>
                      {isValidUrl(code.data) && (
                        <a
                          href={code.data}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary btn-sm"
                          style={{ borderRadius: '10px', padding: '8px 16px' }}
                        >
                          🔗 Open Link
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
};

export default VerifierDashboard;