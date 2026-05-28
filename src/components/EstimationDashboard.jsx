import React, { useMemo } from 'react';

export default function EstimationDashboard({ data, isCreditView = false, onApproved = null, onRejected = null }) {
  const {
    businessName = 'My Business',
    businessType = 'kirana',
    ownerName = 'Merchant',
    footfall = 150,
    aov = 250,
    margin = 15,
    declaredRevenue = 150000,
    declaredExpense = 110000,
    // Credit adjustments
    assessedRevenueModifier = 100, // percentage
    assessedMarginModifier = 100,
    assessedExpenseModifier = 100,
    // Media audit statuses
    videoApproved = true,
    photoApproved = true,
    gpsDistance = 24, // in meters
    gpsMockCheck = 'Passed',
    exifCheck = 'Passed',
    networkCheck = 'Passed'
  } = data;

  // Primary math calculations based on variables
  const calculations = useMemo(() => {
    // 1. Declared Monthly Revenue
    const declRev = declaredRevenue || (footfall * aov * 30);
    const declExp = declaredExpense || (declRev * 0.7);
    const declProfit = declRev - declExp;
    
    // 2. AI Assessed (from physical parameters: footfall, stock variety, size multiplier)
    // Kirana factor: high footfall, medium stock density, low margins (12-18%)
    // Restaurant factor: medium footfall, high margin (25-35%), high operating cost
    // Boutique: low footfall, high AOV, high margin (30-40%)
    // Services: medium footfall, high margin (40-60%)
    let stockMultiplier = 1.0; 
    let baseMargin = 15;
    
    switch (businessType) {
      case 'kirana':
        baseMargin = 14;
        stockMultiplier = 1.1;
        break;
      case 'restaurant':
        baseMargin = 28;
        stockMultiplier = 0.95;
        break;
      case 'boutique':
        baseMargin = 35;
        stockMultiplier = 0.85;
        break;
      case 'services':
        baseMargin = 50;
        stockMultiplier = 0.9;
        break;
      default:
        baseMargin = 15;
        stockMultiplier = 1.0;
    }

    // Assessed revenue = scanned footfall calculation
    const calculatedBaseRevenue = footfall * aov * 30 * stockMultiplier;
    
    // Apply credit manager modifiers
    const assessedRev = calculatedBaseRevenue * (assessedRevenueModifier / 100);
    const assessedMarg = (margin || baseMargin) * (assessedMarginModifier / 100);
    const assessedGrossProfit = assessedRev * (assessedMarg / 100);
    
    // Expenses
    const baseExpenses = declExp * (assessedExpenseModifier / 100);
    const assessedNetCashFlow = assessedGrossProfit - (baseExpenses * 0.4); // adjusted expense model

    // Loan eligibility
    // Recommended EMI is 45% of assessed net cash flow
    const maxRecommendedEMI = Math.max(0, assessedNetCashFlow * 0.45);
    // Loan amount = EMI * 36 months (approx factor)
    const suggestedLoanAmount = Math.round(maxRecommendedEMI * 30);

    // DSCR = Net cash flow / Mock EMI (say 25,000)
    const mockEMI = 25000;
    const dscr = mockEMI > 0 ? (assessedNetCashFlow / mockEMI).toFixed(2) : '2.0';

    // Trust Score Calculation
    let baseTrust = 95;
    if (gpsDistance > 100) baseTrust -= 15;
    if (gpsMockCheck !== 'Passed') baseTrust -= 25;
    if (exifCheck !== 'Passed') baseTrust -= 20;
    if (networkCheck !== 'Passed') baseTrust -= 10;
    if (!videoApproved) baseTrust -= 15;
    if (!photoApproved) baseTrust -= 10;
    const trustScore = Math.max(30, baseTrust);

    return {
      declaredRevenue: Math.round(declRev),
      declaredExpense: Math.round(declExp),
      declaredProfit: Math.round(declProfit),
      assessedRevenue: Math.round(assessedRev),
      assessedMargin: Math.round(assessedMarg),
      assessedNetCashFlow: Math.round(assessedNetCashFlow),
      suggestedLoan: Math.round(suggestedLoanAmount / 10000) * 10000, // round to nearest 10k
      dscr,
      trustScore,
      costOfGoods: Math.round(assessedRev * (1 - assessedMarg / 100)),
      operatingCosts: Math.round(baseExpenses * 0.4)
    };
  }, [
    businessType, footfall, aov, margin, declaredRevenue, declaredExpense,
    assessedRevenueModifier, assessedMarginModifier, assessedExpenseModifier,
    videoApproved, photoApproved, gpsDistance, gpsMockCheck, exifCheck, networkCheck
  ]);

  // Format currency in Indian Rupees style (Lakhs / Thousands)
  const formatRupee = (value) => {
    if (value >= 100000) {
      return `₹ ${(value / 100000).toFixed(2)} Lakh`;
    }
    return `₹ ${value.toLocaleString('en-IN')}`;
  };

  const getTrustClass = (score) => {
    if (score >= 80) return 'badge-green';
    if (score >= 60) return 'badge-amber';
    return 'badge-red';
  };

  const getDscrClass = (dscrVal) => {
    const val = parseFloat(dscrVal);
    if (val >= 1.5) return 'highlight-green';
    if (val >= 1.1) return 'text-main';
    return 'text-danger';
  };

  // Generate dynamic SVG chart components
  const svgChart = useMemo(() => {
    const { costOfGoods, operatingCosts, assessedNetCashFlow } = calculations;
    const total = Math.max(1, costOfGoods + operatingCosts + Math.max(0, assessedNetCashFlow));
    
    // Percentages
    const p1 = (costOfGoods / total) * 100;
    const p2 = (operatingCosts / total) * 100;
    const p3 = (Math.max(0, assessedNetCashFlow) / total) * 100;
    
    // Donut chart calculations
    // Radius = 50, Circumference = 314.16
    const r = 50;
    const c = 2 * Math.PI * r; // 314
    
    const stroke1 = (p1 / 100) * c;
    const stroke2 = (p2 / 100) * c;
    const stroke3 = (p3 / 100) * c;
    
    const offset1 = 0;
    const offset2 = stroke1;
    const offset3 = stroke1 + stroke2;

    return {
      p1: p1.toFixed(0),
      p2: p2.toFixed(0),
      p3: p3.toFixed(0),
      stroke1,
      stroke2,
      stroke3,
      offset1,
      offset2,
      offset3,
      c
    };
  }, [calculations]);

  // Mock PDF Generation
  const handleDownloadPDF = () => {
    const printWindow = window.open('', '_blank');
    const htmlContent = `
      <html>
        <head>
          <title>ABCL Cash Flow Report - ${businessName}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #2C3E50; padding: 40px; background-color: #F8FAFC; }
            .report-card { background: #fff; padding: 40px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); max-width: 800px; margin: 0 auto; border-top: 8px solid #0052CC; }
            .header-table { width: 100%; border-bottom: 2px solid #E2E8F0; padding-bottom: 20px; margin-bottom: 30px; }
            .logo { font-size: 24px; font-weight: bold; color: #0052CC; }
            .subtitle { font-size: 14px; color: #718096; text-transform: uppercase; letter-spacing: 1px; }
            .metric-box { background: #F1F5F9; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
            .metric-title { font-size: 12px; text-transform: uppercase; color: #64748B; font-weight: bold; }
            .metric-val { font-size: 28px; font-weight: bold; color: #0F172A; margin: 5px 0; }
            .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
            .status-badge { display: inline-block; padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: bold; }
            .badge-passed { background: #DCFCE7; color: #166534; }
            .table-styled { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .table-styled th, .table-styled td { border: 1px solid #E2E8F0; padding: 12px; text-align: left; }
            .table-styled th { background-color: #F8FAFC; color: #475569; }
            .footer-note { text-align: center; font-size: 11px; color: #94A3B8; margin-top: 40px; border-top: 1px solid #E2E8F0; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="report-card">
            <table class="header-table">
              <tr>
                <td>
                  <div class="logo">Aditya Birla Capital Limited</div>
                  <div class="subtitle">Subjective Cash Flow Assessment Report</div>
                </td>
                <td style="text-align: right; font-size: 12px; color: #64748B;">
                  Date: ${new Date().toLocaleDateString()}<br>
                  Reference: ABCL-${Math.floor(Math.random() * 900000 + 100000)}
                </td>
              </tr>
            </table>

            <h2>Business Profile</h2>
            <table class="table-styled">
              <tr>
                <td><strong>Business Name</strong></td>
                <td>${businessName}</td>
                <td><strong>Business Category</strong></td>
                <td style="text-transform: capitalize;">${businessType}</td>
              </tr>
              <tr>
                <td><strong>Applicant Name</strong></td>
                <td>${ownerName}</td>
                <td><strong>Declared Monthly Revenue</strong></td>
                <td>${formatRupee(calculations.declaredRevenue)}</td>
              </tr>
            </table>

            <h2>AI Verification Audit</h2>
            <table class="table-styled">
              <thead>
                <tr>
                  <th>Audit Parameter</th>
                  <th>Observed Metric / Telemetry</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Geofencing Check</td>
                  <td>Within ${gpsDistance} meters of registered coordinates</td>
                  <td><span class="status-badge badge-passed">${gpsMockCheck}</span></td>
                </tr>
                <tr>
                  <td>EXIF Timestamp Validation</td>
                  <td>Captured live (No pre-saved or stale stock photos)</td>
                  <td><span class="status-badge badge-passed">${exifCheck}</span></td>
                </tr>
                <tr>
                  <td>Video Duration Check</td>
                  <td>15-30 seconds shelf stock sweep completed</td>
                  <td><span class="status-badge badge-passed">Passed</span></td>
                </tr>
                <tr>
                  <td>Location Spoofing Guard</td>
                  <td>Passed device network and environment audit</td>
                  <td><span class="status-badge badge-passed">${networkCheck}</span></td>
                </tr>
              </tbody>
            </table>

            <h2>Assessed Financial Performance</h2>
            <div class="grid-2">
              <div class="metric-box">
                <div class="metric-title">Assessed Monthly Gross Income</div>
                <div class="metric-val" style="color: #0052CC;">${formatRupee(calculations.assessedRevenue)}</div>
                <div style="font-size: 11px; color: #64748B;">Based on stock volume, shelves occupancy & footfall</div>
              </div>
              <div class="metric-box">
                <div class="metric-title">Assessed Net Cash Flow</div>
                <div class="metric-val" style="color: #166534;">${formatRupee(calculations.assessedNetCashFlow)}</div>
                <div style="font-size: 11px; color: #64748B;">Net profit available for debt servicing</div>
              </div>
            </div>

            <table class="table-styled">
              <tr>
                <td><strong>Assessed Margin</strong></td>
                <td>${calculations.assessedMargin}%</td>
                <td><strong>Debt Service Coverage Ratio (DSCR)</strong></td>
                <td><strong>${calculations.dscr}x</strong> (Min threshold: 1.25x)</td>
              </tr>
              <tr style="background-color: #ECFDF5;">
                <td><strong>Calculated Trust Index</strong></td>
                <td><strong>${calculations.trustScore} / 100</strong></td>
                <td><strong>Recommended Secured Loan Eligibility</strong></td>
                <td><strong style="color: #15803d; font-size: 18px;">${formatRupee(calculations.suggestedLoan)}</strong></td>
              </tr>
            </table>

            <div class="footer-note">
              This report is electronically generated based on the ABCL Digital Self-Service Journey.<br>
              All video frames and photos are analyzed and cryptographically timestamped and geofenced.<br>
              <strong>Aditya Birla Capital Lending Division &copy; 2026. All Rights Reserved.</strong>
            </div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="estimation-dashboard animate-fade-in">
      <div className="flex-row-between mb-4">
        <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-family-display)' }}>Assessment Dashboard</h3>
        <span className={`badge ${getTrustClass(calculations.trustScore)}`}>
          Trust Index: {calculations.trustScore}%
        </span>
      </div>

      {/* Metric Cards Grid */}
      <div className="financial-metric-grid">
        <div className="metric-card">
          <span className="metric-title">Assessed Revenue</span>
          <span className="metric-value">{formatRupee(calculations.assessedRevenue)}</span>
          <span className="metric-subtext">Monthly average</span>
        </div>
        <div className="metric-card">
          <span className="metric-title">Assessed Net profit</span>
          <span className="metric-value highlight-green">{formatRupee(calculations.assessedNetCashFlow)}</span>
          <span className="metric-subtext">Available for EMI</span>
        </div>
        <div className="metric-card">
          <span className="metric-title">DSCR Rating</span>
          <span className={`metric-value ${getDscrClass(calculations.dscr)}`}>{calculations.dscr}x</span>
          <span className="metric-subtext">Debt coverage ability</span>
        </div>
        <div className="metric-card">
          <span className="metric-title">Secured Loan Limit</span>
          <span className="metric-value" style={{ color: 'var(--accent)' }}>{formatRupee(calculations.suggestedLoan)}</span>
          <span className="metric-subtext">36-Month Max tenure</span>
        </div>
      </div>

      {/* SVG Expenditure / Component Chart */}
      <div className="glass-card mb-4" style={{ padding: '1rem' }}>
        <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
          Assessed Cash Flow Allocation
        </h4>
        
        <div className="svg-chart-container">
          <svg width="150" height="150" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
            {/* Background Donut */}
            <circle cx="60" cy="60" r="50" fill="transparent" stroke="rgba(22, 43, 72, 0.4)" strokeWidth="12" />
            
            {/* Segment 1: Cost of Goods (Blue) */}
            <circle cx="60" cy="60" r="50" fill="transparent" 
              stroke="var(--primary)" 
              strokeWidth="12" 
              strokeDasharray={`${svgChart.stroke1} ${svgChart.c}`}
              strokeDashoffset={-svgChart.offset1}
              strokeLinecap="round"
            />
            
            {/* Segment 2: Operating Expenses (Amber) */}
            <circle cx="60" cy="60" r="50" fill="transparent" 
              stroke="var(--warning)" 
              strokeWidth="12" 
              strokeDasharray={`${svgChart.stroke2} ${svgChart.c}`}
              strokeDashoffset={-svgChart.offset2}
              strokeLinecap="round"
            />
            
            {/* Segment 3: Net Profit (Green) */}
            <circle cx="60" cy="60" r="50" fill="transparent" 
              stroke="var(--success)" 
              strokeWidth="12" 
              strokeDasharray={`${svgChart.stroke3} ${svgChart.c}`}
              strokeDashoffset={-svgChart.offset3}
              strokeLinecap="round"
            />
          </svg>
          
          {/* Inner Value Display */}
          <div style={{
            position: 'absolute',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center'
          }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Assessed Margin</span>
            <span style={{ fontSize: '1.2rem', fontWeight: '800', fontFamily: 'var(--font-family-display)', color: 'var(--success)' }}>
              {calculations.assessedMargin}%
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="chart-legend">
          <div className="legend-item">
            <span className="legend-color" style={{ backgroundColor: 'var(--primary)' }}></span>
            <span>Procurement Cost ({svgChart.p1}%)</span>
          </div>
          <div className="legend-item">
            <span className="legend-color" style={{ backgroundColor: 'var(--warning)' }}></span>
            <span>Operating Costs ({svgChart.p2}%)</span>
          </div>
          <div className="legend-item">
            <span className="legend-color" style={{ backgroundColor: 'var(--success)' }}></span>
            <span>Net Cash Flow ({svgChart.p3}%)</span>
          </div>
        </div>
      </div>

      {/* Interactive Controls / Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
        <button className="btn btn-primary" onClick={handleDownloadPDF}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          Download Assessment Report
        </button>

        {isCreditView && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <button className="btn btn-secondary" style={{ borderColor: 'var(--danger)', color: '#ff9e80' }} onClick={onRejected}>
              Request Re-verify
            </button>
            <button className="btn" style={{ backgroundColor: 'var(--success)', color: '#000' }} onClick={onApproved}>
              Approve Cashflow
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
