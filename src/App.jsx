import React, { useState, useEffect } from 'react';
import SmartDocCollector from './components/SmartDocCollector';
import CustomerJourney from './components/CustomerJourney';
import CreditPortal from './components/CreditPortal';

export default function App() {
  const [currentView, setCurrentView] = useState('smartdoc'); // 'smartdoc' or 'customer' or 'credit'
  
  // Notification Alert state
  const [alertMessage, setAlertMessage] = useState(null);
  const [alertType, setAlertType] = useState('success');

  // Shared Global Data representing the complete subjective appraisal flow
  const [journeyData, setJourneyData] = useState({
    businessName: '',
    ownerName: '',
    clientMobile: '',
    shareWith: 'owner', // 'owner' or 'dsa' or 'credit'
    gstin: '',
    gstVerified: false,
    gstrFilings: [],
    
    // Financial parameters
    footfall: 180,
    aov: 240,
    declaredRevenue: 0,
    declaredExpense: 0,
    margin: 15,

    // Location coordinates
    lat: '',
    lng: '',
    shopLat: '',
    shopLng: '',
    gpsDistance: 0,
    gpsCaptured: false,
    
    // Shop Premise Photos (4 slots)
    premisePhotos: {
      exteriorSignboard: null,
      exteriorSignboardPreview: '',
      interiorShelves: null,
      interiorShelvesPreview: '',
      interiorCounter: null,
      interiorCounterPreview: '',
      landmarkSurrounding: null,
      landmarkSurroundingPreview: ''
    },

    // Address Proof OCR
    utilityBillDoc: null,
    utilityBillPreview: '',
    utilityBillOcr: {
      consumerNo: '',
      billingName: '',
      billingAddress: '',
      discomName: '',
      processed: false
    },

    // Identity and Biometrics Face Match
    idProofDoc: null,
    idProofPreview: '',
    selfiePhoto: null,
    selfiePreview: '',
    biometricScore: '',
    biometricLiveness: 'Pending',
    biometricVerified: false,

    // Bank Statement Analyzer
    bankStatementDoc: null,
    bankStatementPreview: '',
    bankStatementOcr: {
      totalCredits: 0,
      totalDebits: 0,
      averageBalance: 0,
      chequeBounces: 0,
      processed: false,
      skipped: false
    },

    // RiskOS OCR logs
    ocrProcessed: false,
    ocrRecords: [],

    // Guardrail evaluation checks
    gpsMockCheck: 'Passed',
    exifCheck: 'Passed',
    networkCheck: 'Passed',
    videoApproved: true,
    photoApproved: true,

    // Credit Portal Adjusters
    assessedRevenueModifier: 100, // as percentage
    assessedMarginModifier: 100, // as percentage
    assessedExpenseModifier: 100 // as percentage
  });

  // Read URL query parameters to jump directly to customer view if link triggered
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const type = params.get('type');
    const caseId = params.get('caseId');
    const shareWithVal = params.get('shareWith');
    if (caseId) {
      setJourneyData(prev => ({
        ...prev,
        businessName: 'Balaji Kirana Retailers',
        ownerName: 'Ramesh Kumar',
        clientMobile: '9876543210',
        businessType: type || 'kirana',
        shareWith: shareWithVal || 'owner'
      }));
      setCurrentView('customer');
    }
  }, []);

  const updateJourneyData = (fields) => {
    setJourneyData(prev => ({
      ...prev,
      ...fields
    }));
  };

  const showAlert = (message, type = 'success') => {
    setAlertMessage(message);
    setAlertType(type);
    setTimeout(() => {
      setAlertMessage(null);
    }, 4500);
  };

  const handleApproved = () => {
    showAlert("⚡ Cash Flow Assessed & Approved! Credit Appraisal Memo (CAM) sanctioned successfully.", "success");
  };

  const handleRejected = () => {
    showAlert("⚠️ Re-verification CPV dispatched to customer's mobile device.", "warning");
  };

  // Preset demo values for Ramesh Kumar if bypass to credit is clicked
  const loadDemoRameshData = () => {
    updateJourneyData({
      businessName: 'Balaji Kirana Retailers',
      ownerName: 'Ramesh Kumar',
      clientMobile: '9876543210',
      shareWith: 'owner',
      gstin: '27AAACB1294A1ZX',
      gstVerified: true,
      gstrFilings: [
        { period: 'April 2026', date: '18-May-2026', status: 'Filed', type: 'GSTR-3B', arn: 'AA27052600213B' },
        { period: 'March 2026', date: '20-Apr-2026', status: 'Filed', type: 'GSTR-3B', arn: 'AA27042600985B' },
        { period: 'February 2026', date: '19-Mar-2026', status: 'Filed', type: 'GSTR-3B', arn: 'AA27032600412B' },
        { period: 'January 2026', date: '20-Feb-2026', status: 'Filed', type: 'GSTR-3B', arn: 'AA27022600761B' }
      ],
      // Premise Photos Pre-fills (mock placeholders)
      premisePhotos: {
        exteriorSignboard: {},
        exteriorSignboardPreview: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?q=80&w=600&auto=format&fit=crop',
        interiorShelves: {},
        interiorShelvesPreview: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?q=80&w=600&auto=format&fit=crop',
        interiorCounter: {},
        interiorCounterPreview: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop',
        landmarkSurrounding: {},
        landmarkSurroundingPreview: 'https://images.unsplash.com/photo-1566552881560-0be862a7c445?q=80&w=600&auto=format&fit=crop'
      },
      // Utility Bill OCR Pre-fills
      utilityBillDoc: {},
      utilityBillPreview: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80&w=600&auto=format&fit=crop',
      utilityBillOcr: {
        consumerNo: '900827364512',
        billingName: 'Balaji Enterprises',
        billingAddress: 'Shop 4, Sunrise Plaza, Bandra West, Mumbai, 400050',
        discomName: 'Adani Electricity Mumbai Ltd',
        processed: true
      },
      // Identity & Biometrics Pre-fills
      idProofDoc: {},
      idProofPreview: 'https://images.unsplash.com/photo-1589758438368-0ad531db3366?q=80&w=600&auto=format&fit=crop',
      selfiePhoto: {},
      selfiePreview: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop',
      biometricScore: '98.4%',
      biometricLiveness: 'Passed',
      biometricVerified: true,

      // Bank Statement Pre-fills
      bankStatementDoc: {},
      bankStatementPreview: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=600&auto=format&fit=crop',
      bankStatementOcr: {
        totalCredits: 284000,
        totalDebits: 195000,
        averageBalance: 42500,
        chequeBounces: 0,
        processed: true,
        skipped: false
      },

      ocrProcessed: true,
      ocrRecords: [
        { date: '12-May-2026', type: 'Cash Sale', detail: 'Local kirana retail bills', amount: 42500, confidence: '98%' },
        { date: '10-May-2026', type: 'Cash Purchase', detail: 'Wheat flour supplier payment', amount: -18200, confidence: '94%' },
        { date: '08-May-2026', type: 'Cash Deposit', detail: 'Current account bank stamp', amount: 15000, confidence: '96%' },
        { date: '07-May-2026', type: 'Cash Sale', detail: 'General provisions inventory', amount: 28400, confidence: '97%' }
      ],
      footfall: 180,
      aov: 240,
      lat: '19.076012',
      lng: '72.877712',
      shopLat: '19.076195',
      shopLng: '72.877524',
      gpsDistance: 22,
      gpsCaptured: true
    });
    setCurrentView('credit');
  };

  return (
    <div className="app-wrapper">
      
      {/* Dynamic Header Switcher */}
      <header className="app-header">
        <div className="logo-container" style={{ cursor: 'pointer' }} onClick={() => setCurrentView('smartdoc')}>
          <div className="logo-icon">⚡</div>
          <div className="logo-text">
            ABCL SmartFlow
            <span className="logo-badge">Unified Hub</span>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="view-switcher">
          <button 
            className={`switch-btn ${currentView === 'smartdoc' ? 'active' : ''}`}
            onClick={() => setCurrentView('smartdoc')}
          >
            📬 Smart Doc Collector
          </button>
          <button 
            className={`switch-btn ${currentView === 'customer' ? 'active' : ''}`}
            onClick={() => {
              if (!journeyData.businessName) {
                updateJourneyData({
                  businessName: 'Balaji Kirana Retailers',
                  ownerName: 'Ramesh Kumar',
                  clientMobile: '9876543210',
                  shareWith: 'owner'
                });
              }
              setCurrentView('customer');
            }}
          >
            📱 Mobile CPV (Applicant)
          </button>
          <button 
            className={`switch-btn ${currentView === 'credit' ? 'active-purple' : ''}`}
            onClick={loadDemoRameshData}
          >
            🔮 RiskOS (Reviewer Portal)
          </button>
        </div>
      </header>

      {/* Floating System-wide Banner Alert */}
      {alertMessage && (
        <div 
          className="guardrail-card passed animate-fade-in" 
          style={{
            position: 'fixed',
            top: '80px',
            right: '20px',
            zIndex: 9999,
            maxWidth: '380px',
            boxShadow: 'var(--shadow-lg)',
            backgroundColor: alertType === 'success' ? 'var(--success)' : 'var(--warning)',
            color: '#000',
            border: 'none',
            borderRadius: 'var(--radius-md)'
          }}
        >
          <span style={{ fontSize: '1.25rem', marginRight: '6px' }}>
            {alertType === 'success' ? '✅' : '⚠️'}
          </span>
          <div className="guardrail-details">
            <span className="guardrail-title" style={{ color: '#000' }}>
              {alertType === 'success' ? 'Decision Sanctioned' : 'Re-verify Dispatched'}
            </span>
            <span className="guardrail-desc" style={{ color: '#000', fontWeight: '500' }}>
              {alertMessage}
            </span>
          </div>
        </div>
      )}

      {/* Content Rendering Space */}
      <main className="main-content">
        
        {currentView === 'smartdoc' && (
          <SmartDocCollector 
            journeyData={journeyData}
            updateJourneyData={updateJourneyData}
            onLaunchJourney={() => setCurrentView('customer')}
          />
        )}

        {currentView === 'customer' && (
          /* Render Simulated Mobile Phone Container */
          <div className="mobile-journey-wrapper animate-fade-in">
            <div className="phone-notch">
              <div className="phone-speaker"></div>
            </div>
            <CustomerJourney 
              journeyData={journeyData}
              updateJourneyData={updateJourneyData}
              onComplete={() => {
                showAlert("Mobile self-service audit complete. Navigating reviewer desk.");
                setCurrentView('credit');
              }}
            />
          </div>
        )}

        {currentView === 'credit' && (
          /* Render Desktop Credit Portal (RiskOS Reviewer view) */
          <CreditPortal 
            data={journeyData}
            updateData={updateJourneyData}
            onApproved={handleApproved}
            onRejected={handleRejected}
          />
        )}

      </main>

    </div>
  );
}
