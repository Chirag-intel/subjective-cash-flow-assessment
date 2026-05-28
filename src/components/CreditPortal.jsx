import React, { useState, useEffect, useRef } from 'react';
import EstimationDashboard from './EstimationDashboard';

export default function CreditPortal({ data, updateData, onApproved, onRejected }) {
  const {
    businessName = 'Balaji Kirana Retailers',
    businessType = 'kirana',
    ownerName = 'Ramesh Kumar',
    clientMobile = '9876543210',
    shareWith = 'owner',
    gstin = '27AAACB1294A1ZX',
    footfall = 180,
    aov = 240,
    lat = 19.076012,
    lng = 72.877712,
    shopLat = 19.076195,
    shopLng = 72.877524,
    gpsDistance = 22,
    gpsMockCheck = 'Passed',
    exifCheck = 'Passed',
    networkCheck = 'Passed',
    // Modifiers
    assessedRevenueModifier = 100,
    assessedMarginModifier = 100,
    assessedExpenseModifier = 100,
    videoApproved = true,
    photoApproved = true,
    gstrFilings = [
      { period: 'April 2026', date: '18-May-2026', status: 'Filed', type: 'GSTR-3B', arn: 'AA27052600213B' },
      { period: 'March 2026', date: '20-Apr-2026', status: 'Filed', type: 'GSTR-3B', arn: 'AA27042600985B' },
      { period: 'February 2026', date: '19-Mar-2026', status: 'Filed', type: 'GSTR-3B', arn: 'AA27032600412B' },
      { period: 'January 2026', date: '20-Feb-2026', status: 'Filed', type: 'GSTR-3B', arn: 'AA27022600761B' }
    ],
    ocrRecords = [
      { date: '12-May-2026', type: 'Cash Sale', detail: 'Local kirana retail bills', amount: 42500, confidence: '98%' },
      { date: '10-May-2026', type: 'Cash Purchase', detail: 'Wheat flour supplier payment', amount: -18200, confidence: '94%' },
      { date: '08-May-2026', type: 'Cash Deposit', detail: 'Current account bank stamp', amount: 15000, confidence: '96%' },
      { date: '07-May-2026', type: 'Cash Sale', detail: 'General provisions inventory', amount: 28400, confidence: '97%' }
    ],
    premisePhotos = {
      exteriorSignboardPreview: '',
      interiorShelvesPreview: '',
      interiorCounterPreview: '',
      landmarkSurroundingPreview: ''
    },
    utilityBillOcr = {
      consumerNo: '900827364512',
      billingName: 'Balaji Enterprises',
      billingAddress: 'Shop 4, Sunrise Plaza, Bandra West, Mumbai, 400050',
      discomName: 'Adani Electricity Mumbai Ltd',
      processed: true
    },
    idProofPreview = '',
    selfiePreview = '',
    biometricScore = '98.4%',
    biometricLiveness = 'Passed',
    biometricVerified = true,
    bankStatementPreview = '',
    bankStatementOcr = {
      totalCredits: 0,
      totalDebits: 0,
      averageBalance: 0,
      chequeBounces: 0,
      processed: false,
      skipped: false
    }
  } = data;

  const [activeMediaTab, setActiveMediaTab] = useState('video');
  const [mapLoaded, setMapLoaded] = useState(false);
  const portalMapRef = useRef(null);
  const portalMapContainerRef = useRef(null);

  // Initialize Leaflet map in Credit Portal review view
  useEffect(() => {
    if (activeMediaTab === 'map' && !mapLoaded && window.L) {
      setTimeout(() => {
        try {
          const map = window.L.map(portalMapContainerRef.current, {
            zoomControl: true,
            attributionControl: false
          }).setView([parseFloat(lat), parseFloat(lng)], 16);

          window.L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 20
          }).addTo(map);

          // Applicant marker
          const customerIcon = window.L.divIcon({
            className: 'custom-map-marker',
            html: `<div class="radar-pulse-dot" style="border-color: var(--accent);"></div><div class="radar-marker" style="background-color: var(--accent);"></div>`
          });
          window.L.marker([parseFloat(lat), parseFloat(lng)], { icon: customerIcon }).addTo(map)
            .bindPopup('Applicant coordinates');

          // Target shop coordinates
          const shopIcon = window.L.divIcon({
            className: 'custom-map-marker',
            html: `<div class="radar-marker" style="background-color: var(--riskos-purple); box-shadow: 0 0 10px var(--riskos-purple);"></div>`
          });
          window.L.marker([parseFloat(shopLat), parseFloat(shopLng)], { icon: shopIcon }).addTo(map)
            .bindPopup('Registered Shop');

          // Connector line
          window.L.polyline([[parseFloat(lat), parseFloat(lng)], [parseFloat(shopLat), parseFloat(shopLng)]], {
            color: 'var(--accent)',
            weight: 3,
            dashArray: '5, 8'
          }).addTo(map);

          portalMapRef.current = map;
          setMapLoaded(true);
        } catch (err) {
          console.error("Leaflet loading error in Portal:", err);
        }
      }, 100);
    }
  }, [activeMediaTab, mapLoaded, lat, lng, shopLat, shopLng]);

  const getRecipientLabel = () => {
    switch(shareWith) {
      case 'dsa': return 'DSA Agent / Relationship Exec';
      case 'credit': return 'Credit Auditor / Manager';
      default: return 'Business Owner (Self-service)';
    }
  };

  return (
    <div className="desktop-portal-wrapper animate-fade-in">
      
      {/* LEFT COLUMN: Risk Audit Sidebar & Sliders */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        
        {/* Profile Card */}
        <div className="glass-card riskos-border" style={{ padding: '1.15rem' }}>
          <span className="badge badge-purple mb-4" style={{ textTransform: 'capitalize' }}>
            {businessType} CAM Review
          </span>
          <h2 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-family-display)' }}>{businessName}</h2>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Proprietor: {ownerName}</p>
          
          <div className="audit-log-section" style={{ marginTop: '0.75rem' }}>
            <div className="audit-log-row">
              <span>GSTIN Code</span>
              <span style={{ fontFamily: 'monospace' }}>{gstin}</span>
            </div>
            {businessType === 'restaurant' && (
              <div className="audit-log-row">
                <span>FSSAI License</span>
                <span style={{ fontFamily: 'monospace', color: 'var(--success)', fontWeight: 'bold' }}>{data.fssai || '1272604000392B'} (Verified)</span>
              </div>
            )}
            <div className="audit-log-row">
              <span>Journey Executed By</span>
              <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{getRecipientLabel()}</span>
            </div>
            <div className="audit-log-row">
              <span>Contact Mobile</span>
              <span>+91 {clientMobile}</span>
            </div>
            <div className="audit-log-row">
              <span>Self-Declared Cashflow</span>
              <span>₹ {(footfall * aov * 30).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* GPS Geofence & Hardware Auditing Logs */}
        <div className="glass-card" style={{ padding: '1.15rem' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.65rem', textTransform: 'uppercase' }}>
            Triangulated Audit checklist
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div className="flex-row-between" style={{ fontSize: '0.78rem' }}>
              <span>Geofencing site match</span>
              <span className={`badge ${gpsDistance <= 100 ? 'badge-green' : 'badge-amber'}`}>
                {gpsDistance}m ({gpsMockCheck})
              </span>
            </div>
            <div className="flex-row-between" style={{ fontSize: '0.78rem' }}>
              <span>Utility Bill OCR match</span>
              <span className="badge badge-green">{utilityBillOcr.processed ? 'Matched Verified' : 'Pending'}</span>
            </div>
            <div className="flex-row-between" style={{ fontSize: '0.78rem' }}>
              <span>Biometric Face Match</span>
              <span className="badge badge-green">{biometricVerified ? `Matched (${biometricScore})` : 'Pending'}</span>
            </div>
            <div className="flex-row-between" style={{ fontSize: '0.78rem' }}>
              <span>Liveness verification</span>
              <span className="badge badge-green">{biometricLiveness}</span>
            </div>
            <div className="flex-row-between" style={{ fontSize: '0.78rem' }}>
              <span>device anti-spoof</span>
              <span className="badge badge-green">Passed</span>
            </div>
          </div>
        </div>

        {/* Credit Adjuster Panel */}
        <div className="glass-card" style={{ padding: '1.15rem' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.85rem', textTransform: 'uppercase' }}>
            Risk Management Modifiers
          </h3>

          <div className="slider-container">
            <div className="slider-labels">
              <span>Assessed Revenue Ratio</span>
              <span className="slider-val">{assessedRevenueModifier}%</span>
            </div>
            <input 
              type="range" 
              className="custom-slider" 
              min="50" 
              max="150" 
              step="5"
              value={assessedRevenueModifier}
              onChange={(e) => updateData({ assessedRevenueModifier: parseInt(e.target.value) })}
            />
          </div>

          <div className="slider-container">
            <div className="slider-labels">
              <span>Assessed Margin Buffer</span>
              <span className="slider-val">{assessedMarginModifier}%</span>
            </div>
            <input 
              type="range" 
              className="custom-slider" 
              min="50" 
              max="150" 
              step="5"
              value={assessedMarginModifier}
              onChange={(e) => updateData({ assessedMarginModifier: parseInt(e.target.value) })}
            />
          </div>

          <div className="slider-container">
            <div className="slider-labels">
              <span>Operating Expense Ratio</span>
              <span className="slider-val">{assessedExpenseModifier}%</span>
            </div>
            <input 
              type="range" 
              className="custom-slider" 
              min="50" 
              max="150" 
              step="5"
              value={assessedExpenseModifier}
              onChange={(e) => updateData({ assessedExpenseModifier: parseInt(e.target.value) })}
            />
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: Tab Panel review sheets & Final estimation Dashboard */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        
        {/* Media Tabs Selection */}
        <div className="glass-card" style={{ padding: '0.4rem', display: 'flex', gap: '0.4rem', overflowX: 'auto' }}>
          <button 
            className={`switch-btn ${activeMediaTab === 'video' ? 'active' : ''}`}
            onClick={() => setActiveMediaTab('video')}
            style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
          >
            🎥 Video Stock CV
          </button>
          <button 
            className={`switch-btn ${activeMediaTab === 'photos' ? 'active' : ''}`}
            onClick={() => setActiveMediaTab('photos')}
            style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
          >
            📸 Premise Photos
          </button>
          <button 
            className={`switch-btn ${activeMediaTab === 'ocr-biometrics' ? 'active' : ''}`}
            onClick={() => setActiveMediaTab('ocr-biometrics')}
            style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
          >
            🪪 OCR & Biometrics
          </button>
          <button 
            className={`switch-btn ${activeMediaTab === 'bank' ? 'active' : ''}`}
            onClick={() => setActiveMediaTab('bank')}
            style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
          >
            🏦 Bank Audit
          </button>
          <button 
            className={`switch-btn ${activeMediaTab === 'gstr' ? 'active' : ''}`}
            onClick={() => setActiveMediaTab('gstr')}
            style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
          >
            🏢 GSTR Audited
          </button>
          <button 
            className={`switch-btn ${activeMediaTab === 'ocr' ? 'active' : ''}`}
            onClick={() => setActiveMediaTab('ocr')}
            style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
          >
            📄 RiskOS OCR Ledgers
          </button>
          <button 
            className={`switch-btn ${activeMediaTab === 'map' ? 'active' : ''}`}
            onClick={() => {
              setMapLoaded(false);
              setActiveMediaTab('map');
            }}
            style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
          >
            🗺️ Geofencing Map
          </button>
        </div>

        {/* Media Tab Contents */}
        <div className="glass-card" style={{ padding: '1rem', flexShrink: 0 }}>
          
          {/* TAB 1: Stock Sweep Video CV frame */}
          {activeMediaTab === 'video' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div className="media-container has-media" style={{ margin: 0, height: '220px', width: '100%' }}>
                <div style={{ width: '100%', height: '100%', background: '#02060c', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  <span style={{ fontSize: '3rem' }}>📹</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    Stock Sweep Video Playback - Bounding Box Overlays
                  </span>
                  
                  {/* Bounding box simulators */}
                  <div className="bounding-box" style={{ top: '22%', left: '10%', width: '42%', height: '35%' }}>
                    <span className="bounding-box-label">Stock density: 87% (Kirana Grocery SKU)</span>
                  </div>
                  <div className="bounding-box" style={{ top: '35%', left: '58%', width: '30%', height: '38%', borderColor: 'var(--accent)' }}>
                    <span className="bounding-box-label" style={{ backgroundColor: 'var(--accent)' }}>Billing counter POS [Verified]</span>
                  </div>
                  
                  <div className="scanner-overlay">
                    <div className="scan-line"></div>
                  </div>

                  <div className="video-telemetry">
                    <span>[CV Engine] 4 product rows | shelves density verified</span>
                    <span className="rec-badge"><span className="rec-dot"></span>22 seconds</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* NEW TAB 2: Premise Photos with Geotags */}
          {activeMediaTab === 'photos' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
              {[
                { key: 'exteriorSignboardPreview', label: '1. Shop Exterior', defaultVal: '🏬', caption: 'Shows signboard & entrance.' },
                { key: 'interiorShelvesPreview', label: '2. Product Shelves', defaultVal: '📦', caption: 'High stock count capacity.' },
                { key: 'interiorCounterPreview', label: '3. Cash Counter', defaultVal: '🛒', caption: 'Active POS setup.' },
                { key: 'landmarkSurroundingPreview', label: '4. Landmark Street', defaultVal: '📍', caption: 'Bandra West, main road.' }
              ].map(ph => {
                const imgUrl = premisePhotos[ph.key];
                const isPlaceholder = !imgUrl || imgUrl === '🏬' || imgUrl === '📦' || imgUrl === '🛒' || imgUrl === '📍';
                return (
                  <div key={ph.key} className="photo-slot-card has-photo" style={{ width: '100%', height: '180px', margin: 0, padding: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ flex: 1, width: '100%', background: '#0a1424', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                      {isPlaceholder ? (
                        <span style={{ fontSize: '2rem' }}>{imgUrl || ph.defaultVal}</span>
                      ) : (
                        <img src={imgUrl} alt={ph.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      )}
                    </div>
                    <span style={{ fontSize: '0.7rem', fontWeight: 'bold', color: '#fff', textAlign: 'center' }}>{ph.label}</span>
                    <span style={{ fontSize: '0.58rem', color: 'var(--text-muted)', textAlign: 'center', lineHeight: '1.2' }}>
                      {ph.caption}<br/>
                      <strong style={{ color: 'var(--success)' }}>GPS: Verified (Match)</strong>
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* NEW TAB 3: Address Proof OCR & Identity Face Match Biometrics */}
          {activeMediaTab === 'ocr-biometrics' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.25rem' }}>
              
              {/* Utility Bill OCR Card */}
              <div className="glass-card riskos-border" style={{ padding: '0.85rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--riskos-purple)', marginBottom: '0.25rem', fontWeight: 'bold' }}>
                  ⚡ Utility Bill Address OCR Triangulation
                </h4>
                
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ width: '70px', height: '70px', background: '#0a1424', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', overflow: 'hidden', flexShrink: 0 }}>
                    {utilityBillOcr.processed && data.utilityBillPreview && data.utilityBillPreview !== '⚡' ? (
                      <img src={data.utilityBillPreview} alt="Utility Bill" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : '⚡'}
                  </div>
                  <table className="riskos-ocr-table" style={{ fontSize: '0.68rem', margin: 0, width: '100%' }}>
                    <thead>
                      <tr>
                        <th>Extraction Parameter</th>
                        <th>Value</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ color: 'var(--text-muted)' }}>Consumer ID</td>
                        <td style={{ fontFamily: 'monospace' }}>{utilityBillOcr.consumerNo}</td>
                        <td style={{ color: 'var(--success)', fontWeight: 'bold' }}>✓ Verified</td>
                      </tr>
                      <tr>
                        <td style={{ color: 'var(--text-muted)' }}>Discom Company</td>
                        <td>{utilityBillOcr.discomName}</td>
                        <td style={{ color: 'var(--success)', fontWeight: 'bold' }}>✓ Match</td>
                      </tr>
                      <tr>
                        <td style={{ color: 'var(--text-muted)' }}>Billing Name</td>
                        <td style={{ fontWeight: 'bold' }}>{utilityBillOcr.billingName}</td>
                        <td style={{ color: 'var(--success)', fontWeight: 'bold' }}>✓ Correlated</td>
                      </tr>
                      <tr>
                        <td style={{ color: 'var(--text-muted)' }}>Property Address</td>
                        <td style={{ fontSize: '0.62rem' }}>{utilityBillOcr.billingAddress}</td>
                        <td style={{ color: 'var(--success)', fontWeight: 'bold' }}>✓ Geocoded</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Identity & Biometric Correlation Card */}
              <div className="glass-card success-border" style={{ padding: '0.85rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--success)', marginBottom: '4px', fontWeight: 'bold' }}>
                  👤 Biometric Face Match & ID Audit
                </h4>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flex: 1 }}>
                  <div style={{ width: '60px', height: '60px', background: '#0a1424', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', overflow: 'hidden' }}>
                    {idProofPreview && idProofPreview !== '🪪' ? (
                      <img src={idProofPreview} alt="ID" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : '🪪'}
                  </div>
                  <div style={{ fontSize: '1.5rem', color: 'var(--success)' }}>➔</div>
                  <div style={{ width: '60px', height: '60px', background: '#0a1424', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', overflow: 'hidden' }}>
                    {selfiePreview && selfiePreview !== '👤' ? (
                      <img src={selfiePreview} alt="Selfie" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : '👤'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Face Correlation Score:</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--success)' }}>{biometricScore}</div>
                  </div>
                </div>

                <div style={{ fontSize: '0.68rem', display: 'flex', flexDirection: 'column', gap: '3px', borderTop: '1px solid rgba(22, 43, 72, 0.4)', paddingTop: '6px' }}>
                  <div><strong style={{ color: 'var(--text-muted)' }}>Liveness Status:</strong> {biometricLiveness} (Genuine human check)</div>
                  <div><strong style={{ color: 'var(--text-muted)' }}>PAN Document Check:</strong> Genuine Card (cryptographically secure)</div>
                </div>
              </div>

            </div>
          )}

          {/* NEW TAB 4: Bank Statement Audit */}
          {activeMediaTab === 'bank' && (
            <div className="glass-card riskos-border animate-fade-in" style={{ padding: '0.85rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--riskos-purple)' }}>
                  🏦 Bank Statement Audit Telemetry
                </span>
                {bankStatementOcr.skipped ? (
                  <span className="badge badge-amber">Statement Upload Bypassed</span>
                ) : (
                  <span className="badge badge-green">Parsed Successfully</span>
                )}
              </div>

              {bankStatementOcr.skipped ? (
                <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  ⚠️ Merchant opted to skip Bank Statement upload. Cash flow assessment relies strictly on stock video CV and local ledger OCR.
                </div>
              ) : (
                <>
                  {/* Summary Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                    <div style={{ background: 'rgba(124, 58, 237, 0.05)', border: '1px solid rgba(124, 58, 237, 0.2)', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Average Monthly Balance</div>
                      <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#fff', marginTop: '4px' }}>
                        ₹ {bankStatementOcr.averageBalance ? bankStatementOcr.averageBalance.toLocaleString('en-IN') : '42,500'}
                      </div>
                    </div>
                    <div style={{ background: 'rgba(34, 197, 94, 0.05)', border: '1px solid rgba(34, 197, 94, 0.2)', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Monthly Credits</div>
                      <div style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--success)', marginTop: '4px' }}>
                        ₹ {bankStatementOcr.totalCredits ? bankStatementOcr.totalCredits.toLocaleString('en-IN') : '2,84,000'}
                      </div>
                    </div>
                    <div style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Monthly Debits</div>
                      <div style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--danger)', marginTop: '4px' }}>
                        ₹ {bankStatementOcr.totalDebits ? bankStatementOcr.totalDebits.toLocaleString('en-IN') : '1,95,000'}
                      </div>
                    </div>
                    <div style={{ background: 'rgba(234, 179, 8, 0.05)', border: '1px solid rgba(234, 179, 8, 0.2)', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Cheque Bounces</div>
                      <div style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--warning)', marginTop: '4px' }}>
                        {bankStatementOcr.chequeBounces || '0'}
                      </div>
                    </div>
                  </div>

                  {/* Transaction Logs */}
                  <table className="riskos-ocr-table" style={{ fontSize: '0.68rem', margin: 0 }}>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Transaction Description</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Running Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { date: '05-May-2026', desc: 'UPI/902836485/AMAZON RET', type: 'Credit', amt: 48500, bal: 78900 },
                        { date: '07-May-2026', desc: 'CHQ/PARAS WHOLESALERS/WHT', type: 'Debit', amt: -32000, bal: 46900 },
                        { date: '12-May-2026', desc: 'UPI/903827461/KIRANA INTR', type: 'Credit', amt: 15400, bal: 62300 },
                        { date: '15-May-2026', desc: 'CASH WDL/BANDRA WEST BR', type: 'Debit', amt: -25000, bal: 37300 },
                        { date: '18-May-2026', desc: 'UPI/904837462/PROV RETAIL', type: 'Credit', amt: 30200, bal: 67500 }
                      ].map((tx, idx) => (
                        <tr key={idx}>
                          <td>{tx.date}</td>
                          <td style={{ color: 'var(--text-muted)' }}>{tx.desc}</td>
                          <td style={{ fontWeight: 'bold', color: tx.type === 'Credit' ? 'var(--success)' : 'var(--danger)' }}>{tx.type}</td>
                          <td style={{ fontWeight: 'bold', color: tx.type === 'Credit' ? 'var(--success)' : 'var(--danger)' }}>
                            ₹ {tx.amt.toLocaleString('en-IN')}
                          </td>
                          <td>₹ {tx.bal.toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </div>
          )}

          {/* TAB 5: GSTR Corporate Tables */}
          {activeMediaTab === 'gstr' && (
            <div className="gst-profile-card animate-fade-in" style={{ margin: 0, padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="gst-profile-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>🏢 GST Return - Assessed</span>
                <span className="badge badge-green">Filing Compliance: 100%</span>
              </div>

              {data.gstSkipped ? (
                <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  ⚠️ Merchant opted to skip GST verification. Government tax records are not available.
                </div>
              ) : (
                <>
                  <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '-4px' }}>
                    Company Details
                  </h4>
                  <div className="gst-info-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', padding: '10px', background: 'rgba(22, 43, 72, 0.2)', borderRadius: '8px', fontSize: '0.72rem' }}>
                    <div>
                      <span className="gst-info-label" style={{ color: 'var(--text-muted)' }}>Legal Name of Business</span>
                      <span className="gst-info-value" style={{ display: 'block', fontWeight: 'bold', color: '#fff', marginTop: '2px' }}>
                        {businessType === 'restaurant' ? 'BALAJI GOURMET RESTAURANT' : 'BALAJI ENTERPRISES'}
                      </span>
                    </div>
                    <div>
                      <span className="gst-info-label" style={{ color: 'var(--text-muted)' }}>Trade Name</span>
                      <span className="gst-info-value" style={{ display: 'block', fontWeight: 'bold', color: '#fff', marginTop: '2px' }}>
                        {businessType === 'restaurant' ? 'BALAJI GOURMET RESTAURANT' : 'BALAJI ENTERPRISES'}
                      </span>
                    </div>
                    <div>
                      <span className="gst-info-label" style={{ color: 'var(--text-muted)' }}>Constitution of Business</span>
                      <span className="gst-info-value" style={{ display: 'block', color: '#fff', marginTop: '2px' }}>Proprietorship</span>
                    </div>
                    <div>
                      <span className="gst-info-label" style={{ color: 'var(--text-muted)' }}>Date of Registration</span>
                      <span className="gst-info-value" style={{ display: 'block', color: '#fff', marginTop: '2px' }}>14/02/2021</span>
                    </div>
                    <div>
                      <span className="gst-info-label" style={{ color: 'var(--text-muted)' }}>GSTIN Status</span>
                      <span className="gst-info-value" style={{ display: 'block', color: 'var(--success)', fontWeight: 'bold', marginTop: '2px' }}>Active</span>
                    </div>
                    <div>
                      <span className="gst-info-label" style={{ color: 'var(--text-muted)' }}>GSTIN ID</span>
                      <span className="gst-info-value" style={{ display: 'block', fontFamily: 'monospace', color: '#fff', marginTop: '2px' }}>{gstin}</span>
                    </div>
                    <div style={{ gridColumn: 'span 3' }}>
                      <span className="gst-info-label" style={{ color: 'var(--text-muted)' }}>Principal Place of Business</span>
                      <span className="gst-info-value" style={{ display: 'block', color: '#fff', marginTop: '2px' }}>
                        Shop 4, Sunrise Plaza, Bandra West, Mumbai, Maharashtra 400050
                      </span>
                    </div>
                  </div>

                  {/* Table GSTR-3B */}
                  <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '-6px' }}>
                    Filing Details - GSTR-3B
                  </h4>
                  <table className="gst-data-table" style={{ fontSize: '0.68rem', margin: 0 }}>
                    <thead>
                      <tr>
                        <th>Financial Year</th>
                        <th>Tax Period</th>
                        <th>Filing Date</th>
                        <th>Status</th>
                        <th>ARN Ref No</th>
                        <th>Form Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { fy: '2026-2027', period: 'April 2026', date: '18-May-2026', status: 'Filed', arn: 'AA27052600213B', type: 'GSTR3B' },
                        { fy: '2025-2026', period: 'March 2026', date: '20-Apr-2026', status: 'Filed', arn: 'AA27042600985B', type: 'GSTR3B' },
                        { fy: '2025-2026', period: 'February 2026', date: '19-Mar-2026', status: 'Filed', arn: 'AA27032600412B', type: 'GSTR3B' },
                        { fy: '2025-2026', period: 'January 2026', date: '20-Feb-2026', status: 'Filed', arn: 'AA27022600761B', type: 'GSTR3B' }
                      ].map((fl, idx) => (
                        <tr key={idx}>
                          <td>{fl.fy}</td>
                          <td>{fl.period}</td>
                          <td>{fl.date}</td>
                          <td style={{ color: 'var(--success)', fontWeight: 'bold' }}>{fl.status}</td>
                          <td style={{ fontFamily: 'monospace' }}>{fl.arn}</td>
                          <td>{fl.type}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Table GSTR-1 */}
                  <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '-6px' }}>
                    Filing Details - GSTR-1
                  </h4>
                  <table className="gst-data-table" style={{ fontSize: '0.68rem', margin: 0 }}>
                    <thead>
                      <tr>
                        <th>Financial Year</th>
                        <th>Tax Period</th>
                        <th>Filing Date</th>
                        <th>Status</th>
                        <th>ARN Ref No</th>
                        <th>Form Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { fy: '2026-2027', period: 'April 2026', date: '10-May-2026', status: 'Filed', arn: 'AA27052600109A', type: 'GSTR1' },
                        { fy: '2025-2026', period: 'March 2026', date: '11-Apr-2026', status: 'Filed', arn: 'AA27042600192A', type: 'GSTR1' },
                        { fy: '2025-2026', period: 'February 2026', date: '09-Mar-2026', status: 'Filed', arn: 'AA27032600115A', type: 'GSTR1' },
                        { fy: '2025-2026', period: 'January 2026', date: '10-Feb-2026', status: 'Filed', arn: 'AA27022600111A', type: 'GSTR1' }
                      ].map((fl, idx) => (
                        <tr key={idx}>
                          <td>{fl.fy}</td>
                          <td>{fl.period}</td>
                          <td>{fl.date}</td>
                          <td style={{ color: 'var(--success)', fontWeight: 'bold' }}>{fl.status}</td>
                          <td style={{ fontFamily: 'monospace' }}>{fl.arn}</td>
                          <td>{fl.type}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </div>
          )}

          {/* TAB 5: RiskOS OCR Ledger */}
          {activeMediaTab === 'ocr' && (
            <div className="glass-card riskos-border animate-fade-in" style={{ padding: '0.85rem', margin: 0 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--riskos-purple)', marginBottom: '0.5rem' }}>
                🔮 RiskOS Ledger OCR Transaction Ledger Matches
              </div>

              <table className="riskos-ocr-table" style={{ fontSize: '0.7rem' }}>
                <thead>
                  <tr>
                    <th>Entry Date</th>
                    <th>Classification Type</th>
                    <th>Extracted Narration</th>
                    <th>Extracted Amount</th>
                    <th>OCR Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {ocrRecords.map((rc, idx) => (
                    <tr key={idx}>
                      <td>{rc.date}</td>
                      <td style={{ fontWeight: '600' }}>{rc.type}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{rc.detail}</td>
                      <td style={{ color: rc.amount > 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 'bold' }}>
                        ₹ {rc.amount.toLocaleString('en-IN')}
                      </td>
                      <td style={{ color: 'var(--riskos-purple)', fontWeight: 'bold' }}>{rc.confidence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 6: Leaflet CPV Geofencing Map */}
          {activeMediaTab === 'map' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div ref={portalMapContainerRef} className="map-container" style={{ height: '220px', width: '100%' }}>
                {/* Leaflet binds */}
              </div>
              <div className="flex-row-between" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                <span>Applicant coordinate: {lat}, {lng}</span>
                <span>Registered shop coordinate: {shopLat}, {shopLng}</span>
              </div>
            </div>
          )}

        </div>

        {/* Dynamic financial estimation Dashboard */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <EstimationDashboard 
            data={data} 
            isCreditView={true} 
            onApproved={onApproved} 
            onRejected={onRejected} 
          />
        </div>

      </div>

    </div>
  );
}
