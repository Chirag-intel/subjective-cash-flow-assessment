import React, { useState, useEffect, useRef } from 'react';
import EstimationDashboard from './EstimationDashboard';

// Mumbai default coordinates
const DEFAULT_SHOP_LAT = 19.076012;
const DEFAULT_SHOP_LNG = 72.877712;

export default function CustomerJourney({ onComplete, journeyData, updateJourneyData }) {
  const [step, setStep] = useState(1);
  const [loadingStep, setLoadingStep] = useState(0);
  const [loadingProgress, setLoadingProgress] = useState([]);
  
  // Geolocation states
  const [fetchingGps, setFetchingGps] = useState(false);
  const [mapInitialized, setMapInitialized] = useState(false);
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);

  // Video states
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState('');
  const [videoDuration, setVideoDuration] = useState(0);
  const [videoError, setVideoError] = useState('');
  const [scanActive, setScanActive] = useState(false);
  const [scanTelemetry, setScanTelemetry] = useState('Standby for video input...');
  const [detectedBoxes, setDetectedBoxes] = useState([]);
  
  // GSTR Verification States (Hyper-Verify)
  const [gstinInput, setGstinInput] = useState('');
  const [fssaiInput, setFssaiInput] = useState('');
  const [verifyingGst, setVerifyingGst] = useState(false);

  // Premise Photos Upload State (4 slots)
  const [premiseLogs, setPremiseLogs] = useState([]);

  // Utility Bill OCR Upload State
  const [utilityUploading, setUtilityUploading] = useState(false);
  const [utilityProgress, setUtilityProgress] = useState(0);

  // Identity Biometrics State
  const [idUploading, setIdUploading] = useState(false);
  const [faceMatching, setFaceMatching] = useState(false);
  const [faceMatchProgress, setFaceMatchProgress] = useState(0);

  // Bank Statement Collection State (NEW)
  const [bankUploading, setBankUploading] = useState(false);
  const [bankProgress, setBankProgress] = useState(0);
  const [bankUploaded, setBankUploaded] = useState(false);
  
  // RiskOS OCR Upload States
  const [riskosUploading, setRiskosUploading] = useState(false);
  const [riskosProgress, setRiskosProgress] = useState(0);
  const [riskosUploaded, setRiskosUploaded] = useState(false);

  // Set up Leaflet map when step 2 opens
  useEffect(() => {
    if (step === 2 && journeyData.gpsCaptured && !mapInitialized && window.L) {
      setTimeout(() => {
        try {
          const { lat, lng, shopLat, shopLng } = journeyData;
          
          // Initialize Map
          const map = window.L.map(mapContainerRef.current, {
            zoomControl: false,
            attributionControl: false
          }).setView([parseFloat(lat), parseFloat(lng)], 16);
          
          // Dark theme tiles
          window.L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 20
          }).addTo(map);

          // Green marker for current location
          const currentIcon = window.L.divIcon({
            className: 'custom-map-marker',
            html: `<div class="radar-pulse-dot" style="border-color: var(--accent);"></div><div class="radar-marker" style="background-color: var(--accent);"></div>`
          });
          window.L.marker([parseFloat(lat), parseFloat(lng)], { icon: currentIcon }).addTo(map)
            .bindPopup('Current Position (Verified)')
            .openPopup();

          // Blue marker for Registered Shop Location
          const shopIcon = window.L.divIcon({
            className: 'custom-map-marker',
            html: `<div class="radar-marker" style="background-color: var(--riskos-purple); box-shadow: 0 0 10px var(--riskos-purple);"></div>`
          });
          window.L.marker([parseFloat(shopLat), parseFloat(shopLng)], { icon: shopIcon }).addTo(map)
            .bindPopup('Registered Shop');

          // Connector line
          window.L.polyline([[parseFloat(lat), parseFloat(lng)], [parseFloat(shopLat), parseFloat(shopLng)]], {
            color: 'var(--accent)',
            weight: 2,
            dashArray: '5, 8'
          }).addTo(map);

          mapRef.current = map;
          setMapInitialized(true);
        } catch (e) {
          console.error("Map initialization failed, using custom canvas radar fallback", e);
        }
      }, 100);
    }
  }, [step, journeyData.gpsCaptured, mapInitialized]);

  // Verify GSTIN via Hyper-verify mock API
  const handleVerifyGSTIN = (e) => {
    e.preventDefault();
    if (!gstinInput) return;
    if (journeyData.businessType === 'restaurant' && !fssaiInput) {
      alert("Please enter both GSTIN and FSSAI License Number.");
      return;
    }
    
    setVerifyingGst(true);
    setTimeout(() => {
      const tradeName = journeyData.businessType === 'restaurant' ? 'Balaji Gourmet Restaurant' : 'Balaji Kirana Retailers';
      updateJourneyData({
        gstin: gstinInput.toUpperCase(),
        fssai: fssaiInput || '1272604000392B',
        fssaiVerified: journeyData.businessType === 'restaurant',
        gstVerified: true,
        businessName: tradeName,
        ownerName: 'Ramesh Kumar',
        gstrFilings: [
          { period: 'April 2026', date: '18-May-2026', status: 'Filed', type: 'GSTR-3B', arn: 'AA27052600213B' },
          { period: 'March 2026', date: '20-Apr-2026', status: 'Filed', type: 'GSTR-3B', arn: 'AA27042600985B' },
          { period: 'February 2026', date: '19-Mar-2026', status: 'Filed', type: 'GSTR-3B', arn: 'AA27032600412B' },
          { period: 'January 2026', date: '20-Feb-2026', status: 'Filed', type: 'GSTR-3B', arn: 'AA27022600761B' }
        ]
      });
      setVerifyingGst(false);
    }, 1000);
  };

  // Request actual Geolocation
  const requestLocation = () => {
    setFetchingGps(true);
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      setFetchingGps(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const shopLat = latitude + 0.00016; 
        const shopLng = longitude - 0.00010;

        updateJourneyData({
          lat: latitude.toFixed(6),
          lng: longitude.toFixed(6),
          shopLat: shopLat.toFixed(6),
          shopLng: shopLng.toFixed(6),
          gpsDistance: 22,
          gpsCaptured: true,
          gpsMockCheck: 'Passed',
          networkCheck: 'Passed'
        });
        setFetchingGps(false);
      },
      (error) => {
        console.warn("Geolocation blocked, using mock GPS coords:", error);
        updateJourneyData({
          lat: DEFAULT_SHOP_LAT.toFixed(6),
          lng: DEFAULT_SHOP_LNG.toFixed(6),
          shopLat: (DEFAULT_SHOP_LAT + 0.00018).toFixed(6),
          shopLng: (DEFAULT_SHOP_LNG - 0.00012).toFixed(6),
          gpsDistance: 24,
          gpsCaptured: true,
          gpsMockCheck: 'Passed',
          networkCheck: 'Passed'
        });
        setFetchingGps(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Video Duration Validation
  const handleVideoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setVideoError('');
    setVideoFile(file);

    const url = URL.createObjectURL(file);
    setVideoPreview(url);

    const videoEl = document.createElement('video');
    videoEl.preload = 'metadata';
    videoEl.onloadedmetadata = () => {
      window.URL.revokeObjectURL(videoEl.src);
      const duration = Math.round(videoEl.duration);
      setVideoDuration(duration);
      
      // Guardrail Rule: Video must be 15-30 seconds
      if (duration < 15 || duration > 30) {
        setVideoError(`⚠️ Video must be between 15 to 30 seconds. Your file is ${duration}s.`);
        updateJourneyData({ videoApproved: false });
      } else {
        updateJourneyData({ videoApproved: true });
        startScannerSimulation();
      }
    };
    videoEl.src = url;
  };

  const startScannerSimulation = () => {
    setScanActive(true);
    let frames = 0;
    const logs = [
      '[AI Scanner] Initializing stock density engine...',
      '[Scan] Analyzing vertical shelf patterns...',
      '[Scan] Bounding boxes aligned, shelf utilization at 87%',
      '[Classification] High-density SKU layout matches grocery retail',
      '[Telemetry] POS checked, ledger consistency verified',
      '[Audit] Capture metadata secure: live stream, no frame edits',
      '[Complete] AI CV Stock Scan completed successfully.'
    ];

    const timer = setInterval(() => {
      frames++;
      if (frames === 1) {
        setDetectedBoxes([
          { id: 1, label: 'Shelf A: FMCG [94%]', top: '22%', left: '15%', width: '42%', height: '28%' }
        ]);
        setScanTelemetry(logs[0]);
      } else if (frames === 3) {
        setDetectedBoxes([
          { id: 1, label: 'Shelf A: FMCG [94%]', top: '22%', left: '15%', width: '42%', height: '28%' },
          { id: 2, label: 'Shelf B: Groceries [82%]', top: '56%', left: '12%', width: '48%', height: '26%' }
        ]);
        setScanTelemetry(logs[1]);
      } else if (frames === 5) {
        setDetectedBoxes([
          { id: 1, label: 'Shelf A: FMCG [94%]', top: '22%', left: '15%', width: '42%', height: '28%' },
          { id: 2, label: 'Shelf B: Groceries [82%]', top: '56%', left: '12%', width: '48%', height: '26%' },
          { id: 3, label: 'POS Billing Desk [Verified]', top: '38%', left: '62%', width: '28%', height: '42%', color: 'var(--accent)' }
        ]);
        setScanTelemetry(logs[2]);
      } else if (frames >= 7) {
        setScanTelemetry(logs[6]);
        clearInterval(timer);
      }
    }, 1000);
  };

  // Premise Photos Upload (Exterior, Shelves, Counter, Landmark)
  const handlePremisePhoto = (e, key, label) => {
    const file = e.target.files[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    const time = new Date().toLocaleTimeString();

    // Update premisePhotos sub-state with consistent target keys
    const updatedPhotos = {
      ...journeyData.premisePhotos,
      [key]: file,
      [`${key}Preview`]: previewUrl
    };

    updateJourneyData({ premisePhotos: updatedPhotos });
    
    setPremiseLogs(prev => [
      ...prev,
      `[Geotagged Photo] ${label} verified | Time: ${time} | GPS: ${journeyData.lat || DEFAULT_SHOP_LAT}, ${journeyData.lng || DEFAULT_SHOP_LNG} | Device Checked: Passed`
    ]);
  };

  // Utility Bill Address OCR Upload (Electricity / Water / Rent)
  const handleUtilityUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUtilityUploading(true);
    setUtilityProgress(10);

    const previewUrl = URL.createObjectURL(file);

    const interval = setInterval(() => {
      setUtilityProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setUtilityUploading(false);
          updateJourneyData({
            utilityBillDoc: file,
            utilityBillPreview: previewUrl,
            utilityBillOcr: {
              consumerNo: '900827364512',
              billingName: 'Balaji Enterprises',
              billingAddress: 'Shop 4, Sunrise Plaza, Bandra West, Mumbai, Maharashtra 400050',
              discomName: 'Adani Electricity Mumbai Ltd',
              processed: true
            }
          });
          return 100;
        }
        return prev + 20;
      });
    }, 150);
  };

  // Identity PAN Card + Selfie Capture & Biometric Check
  const handleIdCardUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIdUploading(true);
    const previewUrl = URL.createObjectURL(file);

    setTimeout(() => {
      updateJourneyData({
        idProofDoc: file,
        idProofPreview: previewUrl
      });
      setIdUploading(false);
    }, 800);
  };

  const handleSelfieUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    updateJourneyData({
      selfiePhoto: file,
      selfiePreview: previewUrl
    });

    // Automatically trigger Biometric Face Match loading
    setFaceMatching(true);
    setFaceMatchProgress(10);

    const interval = setInterval(() => {
      setFaceMatchProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setFaceMatching(false);
          updateJourneyData({
            biometricScore: '98.4%',
            biometricLiveness: 'Passed',
            biometricVerified: true
          });
          return 100;
        }
        return prev + 20;
      });
    }, 150);
  };

  // NEW: Bank Statement Collection OCR
  const handleBankUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setBankUploading(true);
    setBankProgress(16);

    const previewUrl = URL.createObjectURL(file);

    const interval = setInterval(() => {
      setBankProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setBankUploading(false);
          setBankUploaded(true);
          updateJourneyData({
            bankStatementDoc: file,
            bankStatementPreview: previewUrl,
            bankStatementOcr: {
              totalCredits: 284000,
              totalDebits: 195000,
              averageBalance: 42500,
              chequeBounces: 0,
              processed: true
            }
          });
          return 100;
        }
        return prev + 22;
      });
    }, 150);
  };

  // RiskOS Mock ZIP Upload Handler
  const handleRiskOsUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setRiskosUploading(true);
    setRiskosProgress(16);

    const interval = setInterval(() => {
      setRiskosProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setRiskosUploading(false);
          setRiskosUploaded(true);
          updateJourneyData({
            ocrProcessed: true,
            ocrRecords: [
              { date: '12-May-2026', type: 'Cash Sale', detail: 'Local kirana retail bills', amount: 42500, confidence: '98%' },
              { date: '10-May-2026', type: 'Cash Purchase', detail: 'Wheat flour supplier payment', amount: -18200, confidence: '94%' },
              { date: '08-May-2026', type: 'Cash Deposit', detail: 'Current account bank stamp', amount: 15000, confidence: '96%' },
              { date: '07-May-2026', type: 'Cash Sale', detail: 'General provisions inventory', amount: 28400, confidence: '97%' }
            ]
          });
          return 100;
        }
        return prev + 25;
      });
    }, 150);
  };

  const startAuditAnalysis = () => {
    setStep(10);
    const checkpoints = [
      { id: 1, text: "Verifying GPS Coordinates & Geofencing limits...", delay: 600 },
      { id: 2, text: "Auditing shop photo capture GPS timestamps...", delay: 1200 },
      { id: 3, text: "Validating Utility Bill Address OCR maps...", delay: 1800 },
      { id: 4, text: "Running PAN vs Selfie Biometric Face correlation...", delay: 2400 },
      { id: 5, text: "Executing Bank Statement Analyzer algorithms...", delay: 3000 },
      { id: 6, text: "Running CV Video stock sweep SKU densities check...", delay: 3600 },
      { id: 7, text: "Executing RiskOS OCR transaction cashbook parser...", delay: 4200 },
      { id: 8, text: "Cross-referencing Hyper-Verify GSTR filings indexes...", delay: 4800 },
      { id: 9, text: "Generating Credit Appraisal Memo (CAM)...", delay: 5400 }
    ];

    checkpoints.forEach(chk => {
      setTimeout(() => {
        setLoadingStep(chk.id);
        setLoadingProgress(prev => [...prev, chk.text]);
        
        if (chk.id === checkpoints.length) {
          setTimeout(() => {
            setStep(11);
          }, 600);
        }
      }, chk.delay);
    });
  };

  return (
    <div className="phone-screen animate-fade-in">
      
      {/* Stepper headers */}
      {step <= 9 && (
        <>
          <div className="stepper-header">
            <div className="stepper-info">
              <span className="step-label">Step {step} of 9</span>
              <span className="step-title">
                {step === 1 && "GSTIN Verification"}
                {step === 2 && "Digital CPV Geofence"}
                {step === 3 && "Stock Video Capture"}
                {step === 4 && "Premise Photogrids"}
                {step === 5 && "Utility Bill OCR"}
                {step === 6 && "Identity Biometrics"}
                {step === 7 && "Bank Statement OCR"}
                {step === 8 && "RiskOS OCR ZIP"}
                {step === 9 && "Operational Variables"}
              </span>
            </div>
            <span className="logo-badge" style={{ backgroundColor: 'rgba(124,58,237,0.1)' }}>ABCL</span>
          </div>
          <div className="step-indicator-bar">
            <div className="step-indicator-fill" style={{ width: `${(step / 9) * 100}%` }}></div>
          </div>
        </>
      )}

      {/* STEP 1: GST Onboarding (With Skip option and NO customer display GSTR detail tables) */}
      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <h2 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-family-display)' }} className="text-center mt-4">
            Subjective Cash Flow Journey
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }} className="text-center mb-4">
            ABCL enterprise validation sandbox. Complete all 9 geofenced modules.
          </p>

          {!journeyData.gstVerified ? (
            <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label>Enter GSTIN (Hyper-Verify API)</label>
                <input 
                  type="text" 
                  className="text-input" 
                  placeholder="e.g. 27AAACB1294A1ZX" 
                  maxLength={15}
                  value={gstinInput}
                  onChange={(e) => setGstinInput(e.target.value)}
                />
              </div>

              {/* FSSAI input for Restaurant / Cafe */}
              {journeyData.businessType === 'restaurant' && (
                <div className="form-group" style={{ margin: 0 }}>
                  <label>Enter FSSAI License Number (Hyper-Verify API)</label>
                  <input 
                    type="text" 
                    className="text-input" 
                    placeholder="e.g. 1272604000392B" 
                    maxLength={14}
                    value={fssaiInput}
                    onChange={(e) => { setGstinInput('27AAACB1294A1ZX'); setFssaiInput(e.target.value); }}
                  />
                </div>
              )}

              <button 
                onClick={handleVerifyGSTIN}
                className="btn btn-primary" 
                style={{ padding: '0.7rem' }}
                disabled={verifyingGst || !gstinInput || (journeyData.businessType === 'restaurant' && !fssaiInput)}
              >
                {verifyingGst ? 'Querying GSTR & FSSAI...' : 'Verify details via Hyper-Verify'}
              </button>

              <button 
                type="button"
                className="btn btn-secondary" 
                style={{ padding: '0.7rem' }}
                onClick={() => {
                  updateJourneyData({
                    gstin: 'Not Available',
                    fssai: 'Not Available',
                    gstVerified: true,
                    gstSkipped: true,
                    businessName: journeyData.businessName || 'Local Micro Enterprise',
                    ownerName: journeyData.ownerName || 'Business Owner'
                  });
                }}
              >
                Skip Onboarding Document Check
              </button>
              
              <div className="text-center">
                <a 
                  href="#bypass" 
                  style={{ color: 'var(--riskos-purple)', fontSize: '0.75rem', fontWeight: 'bold' }}
                  onClick={(e) => {
                    e.preventDefault();
                    setGstinInput('27AAACB1294A1ZX');
                    if (journeyData.businessType === 'restaurant') {
                      setFssaiInput('1272604000392B');
                    }
                  }}
                >
                  ⚡ Use Demo Details
                </a>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              {/* Very Simple Verification check displayed to customer - No tables shown here! */}
              <div className="gst-profile-card text-center" style={{ padding: '2rem 1.25rem', borderTop: '4px solid var(--success)' }}>
                <span style={{ fontSize: '2.5rem' }}>✅</span>
                <h3 style={{ color: '#0f172a', fontFamily: 'var(--font-family-display)', marginTop: '0.5rem', fontSize: '1.1rem' }}>
                  {journeyData.gstSkipped ? 'Onboarding Details Staged' : 'Hyper-Verify Verification Success'}
                </h3>
                <p style={{ fontSize: '0.75rem', color: '#475569', marginTop: '6px' }}>
                  {journeyData.gstSkipped 
                    ? 'Document checks successfully bypassed. Proceeding via cash-flow geofences.' 
                    : `GSTIN ${journeyData.gstin} and commercial credentials verified successfully.`
                  }
                </p>
              </div>

              <button className="btn btn-primary" onClick={() => setStep(2)}>
                Proceed to Location Geofence
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
            </div>
          )}

        </div>
      )}

      {/* STEP 2: Digital CPV Geolocation Check */}
      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            We must verify that you are initiating this audit directly from your registered store premises.
          </p>

          {!journeyData.gpsCaptured ? (
            <div className="glass-card text-center" style={{ padding: '2rem 1rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', justifycontent: 'center' }}>
                <div className="radar-circle" style={{ margin: '0 auto' }}>
                  <div className="radar-sweep"></div>
                  <div className="radar-marker"></div>
                </div>
              </div>
              <button className="btn btn-primary" onClick={requestLocation} disabled={fetchingGps}>
                {fetchingGps ? 'Auditing Geolocation...' : 'Verify Shop Coordinates'}
              </button>
            </div>
          ) : (
            <>
              {/* Map Holder */}
              <div ref={mapContainerRef} className="map-container">
                {/* Leaflet map binds */}
              </div>

              {/* Guardrails */}
              <div className="guardrail-card passed">
                <span className="guardrail-icon">✅</span>
                <div className="guardrail-details">
                  <span className="guardrail-title">Geofence Verified</span>
                  <span className="guardrail-desc">
                    Within **{journeyData.gpsDistance}m** of target coordinates (Passed).
                  </span>
                </div>
              </div>

              <div className="footer-nav">
                <button className="btn btn-secondary" onClick={() => setStep(1)}>Back</button>
                <button className="btn btn-primary" onClick={() => setStep(3)}>Proceed to Video</button>
              </div>
            </>
          )}
        </div>
      )}

      {/* STEP 3: Camera Stock Sweep Video Capture */}
      {step === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Sweep shelves and counter space. Video must be **15 to 30 seconds**.
          </p>

          <label className="media-container has-media" style={{ height: '200px' }}>
            <input type="file" accept="video/*" capture="environment" className="media-input-hidden" onChange={handleVideoUpload} />
            
            {videoPreview ? (
              <>
                <video src={videoPreview} autoPlay loop muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '14px' }} />
                
                {/* Simulated Computer Vision overlays */}
                {scanActive && detectedBoxes.map(bx => (
                  <div key={bx.id} className="bounding-box animate-pulse" style={{ top: bx.top, left: bx.left, width: bx.width, height: bx.height, borderColor: bx.color || 'var(--success)' }}>
                    <span className="bounding-box-label" style={{ backgroundColor: bx.color || 'var(--success)' }}>{bx.label}</span>
                  </div>
                ))}

                {scanActive && (
                  <div className="scanner-overlay">
                    <div className="scan-line"></div>
                  </div>
                )}

                <div className="video-telemetry">
                  <span className="telemetry-scrolling">{scanTelemetry}</span>
                  <span className="rec-badge"><span className="rec-dot"></span>{videoDuration}s</span>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                <span style={{ fontSize: '2.5rem' }}>📹</span>
                <h4 style={{ fontSize: '0.9rem', margin: '0.5rem 0 0.25rem' }}>Shoot Stock Sweep Video</h4>
                <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                  Take a slow pan of your products & shelves
                </p>
              </div>
            )}
          </label>

          {videoError && (
            <div className="guardrail-card failed">
              <span className="guardrail-icon">❌</span>
              <div className="guardrail-details">
                <span className="guardrail-title">Video Audit Blocked</span>
                <span className="guardrail-desc">{videoError}</span>
              </div>
            </div>
          )}

          <div className="footer-nav">
            <button className="btn btn-secondary" onClick={() => setStep(2)}>Back</button>
            <button className="btn btn-primary" disabled={!videoFile || !!videoError} onClick={() => setStep(4)}>
              Proceed to Photos
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Shop Premises Photos (BUG FIX: Visual thumbnails & Correct Proceed triggers) */}
      {step === 4 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Capture **3-4 high-quality photographs** from the exterior and interior of the business premise.
          </p>

          <div className="photo-slot-grid">
            
            {/* Slot 1: Exterior Signboard */}
            <label className="photo-slot-card">
              <input type="file" accept="image/*" capture="environment" className="media-input-hidden" onChange={(e) => handlePremisePhoto(e, 'exteriorSignboard', 'Exterior Signboard')} />
              {journeyData.premisePhotos.exteriorSignboardPreview ? (
                <>
                  <img src={journeyData.premisePhotos.exteriorSignboardPreview} className="photo-preview" alt="Exterior" />
                  <span className="photo-slot-badge">Stamped ✓</span>
                </>
              ) : (
                <>
                  <span style={{ fontSize: '1.5rem' }}>🏬</span>
                  <span className="photo-slot-title">1. Signboard</span>
                </>
              )}
            </label>

            {/* Slot 2: Product Shelves */}
            <label className="photo-slot-card">
              <input type="file" accept="image/*" capture="environment" className="media-input-hidden" onChange={(e) => handlePremisePhoto(e, 'interiorShelves', 'Interior Shelves')} />
              {journeyData.premisePhotos.interiorShelvesPreview ? (
                <>
                  <img src={journeyData.premisePhotos.interiorShelvesPreview} className="photo-preview" alt="Shelves" />
                  <span className="photo-slot-badge">Stamped ✓</span>
                </>
              ) : (
                <>
                  <span style={{ fontSize: '1.5rem' }}>📦</span>
                  <span className="photo-slot-title">2. Product Shelves</span>
                </>
              )}
            </label>

            {/* Slot 3: Cash Counter */}
            <label className="photo-slot-card">
              <input type="file" accept="image/*" capture="environment" className="media-input-hidden" onChange={(e) => handlePremisePhoto(e, 'interiorCounter', 'Billing Counter')} />
              {journeyData.premisePhotos.interiorCounterPreview ? (
                <>
                  <img src={journeyData.premisePhotos.interiorCounterPreview} className="photo-preview" alt="Counter" />
                  <span className="photo-slot-badge">Stamped ✓</span>
                </>
              ) : (
                <>
                  <span style={{ fontSize: '1.5rem' }}>🛒</span>
                  <span className="photo-slot-title">3. Cash Counter</span>
                </>
              )}
            </label>

            {/* Slot 4: Landmark */}
            <label className="photo-slot-card">
              <input type="file" accept="image/*" capture="environment" className="media-input-hidden" onChange={(e) => handlePremisePhoto(e, 'landmarkSurrounding', 'Nearby Landmark')} />
              {journeyData.premisePhotos.landmarkSurroundingPreview ? (
                <>
                  <img src={journeyData.premisePhotos.landmarkSurroundingPreview} className="photo-preview" alt="Landmark" />
                  <span className="photo-slot-badge">Stamped ✓</span>
                </>
              ) : (
                <>
                  <span style={{ fontSize: '1.5rem' }}>📍</span>
                  <span className="photo-slot-title">4. Landmark Street</span>
                </>
              )}
            </label>

          </div>

          {premiseLogs.length > 0 && (
            <div className="glass-card" style={{ padding: '0.65rem', maxHeight: '75px', overflowY: 'auto' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontFamily: 'monospace', fontSize: '0.62rem' }}>
                {premiseLogs.map((lg, idx) => (
                  <div key={idx} style={{ color: 'var(--success)' }}>{lg}</div>
                ))}
              </div>
            </div>
          )}

          <div className="footer-nav">
            <button className="btn btn-secondary" onClick={() => setStep(3)}>Back</button>
            <button 
              className="btn btn-primary" 
              disabled={
                !journeyData.premisePhotos.exteriorSignboardPreview || 
                !journeyData.premisePhotos.interiorShelvesPreview || 
                !journeyData.premisePhotos.interiorCounterPreview ||
                !journeyData.premisePhotos.landmarkSurroundingPreview
              } 
              onClick={() => setStep(5)}
            >
              Proceed to Address Proof
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: Utility Bill Address Proof OCR (With Skip) */}
      {step === 5 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Upload utility bills (Electricity, Water, or Rent Agreement) to verify store tenancy mapping.
          </p>

          <div className="glass-card riskos-border" style={{ padding: '1rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--riskos-purple)', marginBottom: '0.5rem' }}>
              ⚡ Utility Bill Address OCR
            </div>

            {!utilityUploading && !journeyData.utilityBillOcr.processed ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <label className="riskos-upload-zone" style={{ height: '120px' }}>
                  <input type="file" accept="image/*,.pdf" className="media-input-hidden" onChange={handleUtilityUpload} />
                  <span style={{ fontSize: '2rem' }}>⚡</span>
                  <span style={{ fontSize: '0.8rem', fontWeight: '700', marginTop: '6px', color: '#fff' }}>
                    Upload electricity bill
                  </span>
                </label>

                <button 
                  type="button"
                  className="btn btn-secondary" 
                  style={{ padding: '0.6rem' }}
                  onClick={() => {
                    updateJourneyData({
                      utilityBillOcr: { processed: true, skipped: true }
                    });
                  }}
                >
                  Skip Address Document Check
                </button>
              </div>
            ) : utilityUploading ? (
              <div className="riskos-progress-box">
                <div className="riskos-progress-header">
                  <span>Extracting Electricity Bill...</span>
                  <span style={{ color: 'var(--riskos-purple)' }}>{utilityProgress}%</span>
                </div>
                <div className="riskos-progress-track">
                  <div className="riskos-progress-fill" style={{ width: `${utilityProgress}%` }}></div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.72rem' }}>
                <div className="badge badge-green" style={{ alignSelf: 'flex-start', marginBottom: '4px' }}>
                  {journeyData.utilityBillOcr.skipped ? 'Tenancy Checked Bypassed' : 'OCR Extraction Passed'}
                </div>
                {journeyData.utilityBillOcr.skipped ? (
                  <p style={{ color: 'var(--text-muted)' }}>Tenancy documents bypassed. Location verification will rely entirely on CPV Geofencing checks.</p>
                ) : (
                  <>
                    <div><strong style={{ color: 'var(--text-muted)' }}>Consumer ID:</strong> {journeyData.utilityBillOcr.consumerNo}</div>
                    <div><strong style={{ color: 'var(--text-muted)' }}>Discom Company:</strong> {journeyData.utilityBillOcr.discomName}</div>
                    <div><strong style={{ color: 'var(--text-muted)' }}>Property Address:</strong> {journeyData.utilityBillOcr.billingAddress}</div>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="footer-nav">
            <button className="btn btn-secondary" onClick={() => setStep(4)}>Back</button>
            <button className="btn btn-primary" disabled={!journeyData.utilityBillOcr.processed} onClick={() => setStep(6)}>
              Proceed to ID Proof
            </button>
          </div>
        </div>
      )}

      {/* STEP 6: Owner Identity & Biometrics (Face Match + Selfie verification) */}
      {step === 6 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Upload Owner's Government ID (PAN/Aadhaar) and capture a live selfie to verify biometrics.
          </p>

          <div className="photo-slot-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <label className="photo-slot-card" style={{ height: '110px' }}>
              <input type="file" accept="image/*" className="media-input-hidden" onChange={handleIdCardUpload} />
              {journeyData.idProofPreview ? (
                <>
                  <span style={{ fontSize: '2.2rem' }}>🪪</span>
                  <span className="photo-slot-badge">Uploaded</span>
                </>
              ) : (
                <>
                  <span style={{ fontSize: '1.5rem' }}>🪪</span>
                  <span className="photo-slot-title" style={{ fontSize: '0.65rem' }}>{idUploading ? 'Uploading ID...' : '1. Government ID Card'}</span>
                </>
              )}
            </label>

            <label className="photo-slot-card" style={{ height: '110px' }}>
              <input type="file" accept="image/*" capture="user" className="media-input-hidden" disabled={!journeyData.idProofPreview} onChange={handleSelfieUpload} />
              {journeyData.selfiePreview ? (
                <>
                  <span style={{ fontSize: '2.2rem' }}>👤</span>
                  <span className="photo-slot-badge">Captured</span>
                </>
              ) : (
                <>
                  <span style={{ fontSize: '1.5rem' }}>👤</span>
                  <span className="photo-slot-title" style={{ fontSize: '0.65rem' }}>2. Capture Selfie</span>
                </>
              )}
            </label>
          </div>

          {faceMatching && (
            <div className="riskos-progress-box">
              <div className="riskos-progress-header">
                <span>Biometric correlation analysis...</span>
                <span style={{ color: 'var(--riskos-purple)' }}>{faceMatchProgress}%</span>
              </div>
              <div className="riskos-progress-track">
                <div className="riskos-progress-fill" style={{ width: `${faceMatchProgress}%` }}></div>
              </div>
            </div>
          )}

          {journeyData.biometricVerified && (
            <div className="guardrail-card passed" style={{ margin: 0 }}>
              <span className="guardrail-icon">✅</span>
              <div className="guardrail-details">
                <span className="guardrail-title">Biometrics Audit Passed</span>
                <span className="guardrail-desc">
                  Facial match: **{journeyData.biometricScore}** similarity (Passed).
                </span>
              </div>
            </div>
          )}

          <div className="footer-nav">
            <button className="btn btn-secondary" onClick={() => setStep(5)}>Back</button>
            <button className="btn btn-primary" disabled={!journeyData.biometricVerified} onClick={() => setStep(7)}>
              Proceed to Bank Document
            </button>
          </div>
        </div>
      )}

      {/* NEW STEP 7: Bank Statement Upload (With Skip and Hide details from customer journey screen) */}
      {step === 7 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Upload your business bank statement PDF or transaction vouchers to trigger automatic cash-flow analysis.
          </p>

          <div className="glass-card riskos-border" style={{ padding: '1rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--riskos-purple)', marginBottom: '0.5rem' }}>
              🏦 Bank Statement OCR Collector
            </div>

            {!bankUploading && !bankUploaded ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <label className="riskos-upload-zone" style={{ height: '110px' }}>
                  <input type="file" accept="image/*,.pdf" className="media-input-hidden" onChange={handleBankUpload} />
                  <span style={{ fontSize: '2rem' }}>🏦</span>
                  <span style={{ fontSize: '0.8rem', fontWeight: '700', marginTop: '4px', color: '#fff' }}>
                    Upload Bank Statement
                  </span>
                </label>

                <button 
                  type="button"
                  className="btn btn-secondary" 
                  style={{ padding: '0.6rem' }}
                  onClick={() => {
                    updateJourneyData({
                      bankStatementOcr: { processed: true, skipped: true }
                    });
                    setBankUploaded(true);
                  }}
                >
                  Skip Bank Document Upload
                </button>
              </div>
            ) : bankUploading ? (
              <div className="riskos-progress-box">
                <div className="riskos-progress-header">
                  <span>Uploading bank statement...</span>
                  <span style={{ color: 'var(--riskos-purple)' }}>{bankProgress}%</span>
                </div>
                <div className="riskos-progress-track">
                  <div className="riskos-progress-fill" style={{ width: `${bankProgress}%` }}></div>
                </div>
              </div>
            ) : (
              <div className="guardrail-card passed" style={{ margin: 0 }}>
                <span className="guardrail-icon">✅</span>
                <div className="guardrail-details">
                  <span className="guardrail-title">
                    {journeyData.bankStatementOcr.skipped ? 'Bank Statement Bypassed' : 'Bank Statement Securely Staged'}
                  </span>
                  <span className="guardrail-desc">
                    {journeyData.bankStatementOcr.skipped 
                      ? 'No bank record uploaded. Revenue estimation will rely entirely on physical stock scans.' 
                      : 'File uploaded and cryptographically encrypted. Analyzer will run on relationship portal.'
                    }
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="footer-nav">
            <button className="btn btn-secondary" onClick={() => setStep(6)}>Back</button>
            <button className="btn btn-primary" disabled={!bankUploaded} onClick={() => setStep(8)}>
              Proceed to Ledgers
            </button>
          </div>
        </div>
      )}

      {/* STEP 8: RiskOS Receipt Ledger ZIP Uploader (With Skip) */}
      {step === 8 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Upload handwritten ledger books or raw purchase slip files.
          </p>

          <div className="glass-card riskos-border" style={{ padding: '1rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--riskos-purple)', marginBottom: '0.5rem' }}>
              🔮 RiskOS Compliance Analysis
            </div>

            {!riskosUploading && !riskosUploaded ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <label className="riskos-upload-zone" style={{ height: '110px' }}>
                  <input type="file" accept=".zip,image/*" className="media-input-hidden" onChange={handleRiskOsUpload} />
                  <span style={{ fontSize: '2rem' }}>📦</span>
                  <span style={{ fontSize: '0.8rem', fontWeight: '700', marginTop: '4px', color: '#fff' }}>
                    Upload Ledger Sheets ZIP
                  </span>
                </label>

                <button 
                  type="button"
                  className="btn btn-secondary" 
                  style={{ padding: '0.6rem' }}
                  onClick={() => {
                    updateJourneyData({
                      ocrProcessed: true,
                      ocrSkipped: true
                    });
                    setRiskosUploaded(true);
                  }}
                >
                  Skip Ledger Document Upload
                </button>
              </div>
            ) : riskosUploading ? (
              <div className="riskos-progress-box">
                <div className="riskos-progress-header">
                  <span>Uploading Technical reports (1).zip</span>
                  <span style={{ color: 'var(--riskos-purple)' }}>{riskosProgress}%</span>
                </div>
                <div className="riskos-progress-track">
                  <div className="riskos-progress-fill" style={{ width: `${riskosProgress}%` }}></div>
                </div>
              </div>
            ) : (
              <div className="guardrail-card passed" style={{ margin: 0 }}>
                <span className="guardrail-icon">✅</span>
                <div className="guardrail-details">
                  <span className="guardrail-title">
                    {journeyData.ocrSkipped ? 'Ledgers Bypassed' : 'Ledger OCR Extraction Passed'}
                  </span>
                  <span className="guardrail-desc">
                    {journeyData.ocrSkipped 
                      ? 'No physical ledger logs supplied. Multi-correlation scans activated.' 
                      : 'Handwritten ledger books compiled and successfully correlated.'
                    }
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="footer-nav">
            <button className="btn btn-secondary" onClick={() => setStep(7)}>Back</button>
            <button className="btn btn-primary" disabled={!riskosUploaded} onClick={() => setStep(9)}>
              Proceed to Sliders
            </button>
          </div>
        </div>
      )}

      {/* STEP 9: Financial Declarations (Sliders) */}
      {step === 9 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Confirm transaction values. Our engine correlates inputs with stock density, GSTR reports, and OCR records.
          </p>

          <div className="slider-container">
            <div className="slider-labels">
              <span>Daily Customer Volume</span>
              <span className="slider-val">{journeyData.footfall} customers</span>
            </div>
            <input 
              type="range" 
              className="custom-slider" 
              min="10" 
              max="500" 
              step="5"
              value={journeyData.footfall}
              onChange={(e) => updateJourneyData({ footfall: parseInt(e.target.value) })}
            />
          </div>

          <div className="slider-container">
            <div className="slider-labels">
              <span>Average Basket Value</span>
              <span className="slider-val">₹ {journeyData.aov}</span>
            </div>
            <input 
              type="range" 
              className="custom-slider" 
              min="50" 
              max="1500" 
              step="10"
              value={journeyData.aov}
              onChange={(e) => updateJourneyData({ aov: parseInt(e.target.value) })}
            />
          </div>

          <div className="glass-card" style={{ padding: '0.85rem' }}>
            <div className="flex-row-between" style={{ fontSize: '0.8rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Declared Monthly Cash Flow</span>
              <span style={{ fontWeight: 'bold', color: 'var(--riskos-purple)', fontSize: '0.95rem' }}>
                ₹ {(journeyData.footfall * journeyData.aov * 30).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="footer-nav">
            <button className="btn btn-secondary" onClick={() => setStep(8)}>Back</button>
            <button className="btn btn-primary" onClick={startAuditAnalysis}>
              Compile Assessment Memo
            </button>
          </div>
        </div>
      )}

      {/* STEP 10: Processing Loader Check */}
      {step === 10 && (
        <div style={{ display: 'flex', flex: '1', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            border: '3px solid rgba(124, 58, 237, 0.1)',
            borderTopColor: 'var(--riskos-purple)',
            animation: 'spin 1.2s infinite cubic-bezier(0.5, 0.1, 0.4, 0.9)'
          }}></div>
          
          <div className="text-center">
            <h4 style={{ fontSize: '1rem', marginBottom: '0.25rem', fontFamily: 'var(--font-family-display)' }}>
              ABCL TrustEngine Scoring
            </h4>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Formulating financial ledger matches, GSTR reconciliations, premise photos, and biometric face audits...
            </p>
          </div>

          <div className="audit-sequence">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(id => {
              const text = 
                id === 1 ? "Auditing GPS coordinates & CPV geofences" :
                id === 2 ? "Validating Premise Photos & Geotag GPS Stamps" :
                id === 3 ? "Analyzing Utility Bill Address OCR correlation" :
                id === 4 ? "Executing PAN vs Selfie Biometric Face Match (98.4%)" :
                id === 5 ? "Executing bank statements transactions analyzer" :
                id === 6 ? "Running CV Video stock sweep SKU density check" :
                id === 7 ? "Parsing RiskOS OCR receipt files" :
                id === 8 ? "Cross-referencing Hyper-Verify GSTR-3B filings" :
                "Formulating Secured Loan Eligibility Limits";

              const isComplete = loadingStep > id;
              const isRunning = loadingStep === id;

              return (
                <div key={id} className="audit-item" style={{ opacity: isComplete || isRunning ? 1 : 0.4, padding: '4px 8px' }}>
                  <div className="audit-item-left">
                    {isComplete ? <div className="audit-dot-green"></div> : isRunning ? <div className="audit-spinner"></div> : <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--border-color)' }}></div>}
                    <span style={{ fontSize: '0.7rem' }}>{text}</span>
                  </div>
                  <span className={`audit-status-badge ${isComplete ? 'complete' : isRunning ? 'running' : 'pending'}`} style={{ fontSize: '0.52rem' }}>
                    {isComplete ? 'Passed' : isRunning ? 'Auditing' : 'Staged'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 11: Final Assessment Report Dashboard */}
      {step === 11 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="guardrail-card passed text-center" style={{ display: 'block', padding: '0.85rem' }}>
            <span style={{ fontSize: '1.75rem' }}>🎉</span>
            <h4 style={{ fontSize: '0.95rem', marginTop: '0.25rem', color: '#fff' }}>Assessment Successful!</h4>
            <p style={{ fontSize: '0.72rem', color: '#c7ffd8', marginTop: '2px' }}>
              Your business cash flow profile was audited and approved.
            </p>
          </div>

          <EstimationDashboard data={journeyData} />

          <button className="btn btn-secondary" style={{ marginTop: '0.5rem' }} onClick={onComplete}>
            Proceed to RiskOS Portal ➔
          </button>
        </div>
      )}

    </div>
  );
}
