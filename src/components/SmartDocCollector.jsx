import React, { useState } from 'react';

export default function SmartDocCollector({ onLaunchJourney, journeyData, updateJourneyData }) {
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatched, setDispatched] = useState(false);
  const [copyStatus, setCopyStatus] = useState('Copy Link');
  
  // Dispatch channels selector
  const [dispatchChannel, setDispatchChannel] = useState('sms');

  // Hardcoded list of active lending cases in Smart Doc Collector
  const [activeCases, setActiveCases] = useState([
    { id: 'ABCL-2026-881', client: 'Sharma Garments', type: 'Apparel Boutique', executive: 'Anil Mehta', status: 'Approved', camMemo: 'Generated', mobile: '9876543201' },
    { id: 'ABCL-2026-904', client: 'Royal Hair Salon', type: 'Hair Salon / Spa', executive: 'Pooja Roy', status: 'Pending Review', camMemo: 'OCR In-Progress', mobile: '9876543202' },
    { id: 'ABCL-2026-915', client: 'Ramesh Kumar', type: 'Kirana Store', executive: 'Dhruv Budhiraja', status: 'Verification Dispatched', camMemo: 'Not Initiated', mobile: '9876543210' },
    { id: 'ABCL-2026-842', client: 'Delhi Egg Wholesalers', type: 'Wholesale Food', executive: 'Rajesh Sen', status: 'Awaiting Upload', camMemo: 'Staged', mobile: '9876543203' }
  ]);

  const mockTriggerJourney = (e) => {
    e.preventDefault();
    if (!journeyData.businessName || !journeyData.ownerName || !journeyData.clientMobile) {
      alert("Please enter Business Name, Proprietor Name, and Mobile Number to initiate.");
      return;
    }

    setIsDispatching(true);
    setTimeout(() => {
      updateJourneyData({
        lat: '19.076012',
        lng: '72.877712',
        shopLat: '19.076195',
        shopLng: '72.877524',
        gpsDistance: 22,
        gpsCaptured: false,
        dispatchChannel
      });
      setIsDispatching(false);
      setDispatched(true);
    }, 1000);
  };

  const copyToClipboard = () => {
    const link = `http://localhost:5173/?caseId=ABCL-2026-915&type=${journeyData.businessType}&shareWith=${journeyData.shareWith}`;
    navigator.clipboard.writeText(link);
    setCopyStatus('Copied! ✓');
    setTimeout(() => setCopyStatus('Copy Link'), 2000);
  };

  const getRecipientLabel = () => {
    switch(journeyData.shareWith) {
      case 'dsa': return 'DSA / Sales Manager';
      case 'credit': return 'Credit Manager / Auditor';
      default: return 'Business Owner';
    }
  };

  // Re-nudge alert simulator matching SmartDocCollector features
  const handleNudgeCase = (clientName, mobile) => {
    const alertMsg = `⚡ Reminder nudge successfully dispatched via SMS & WhatsApp to ${clientName} (+91 ${mobile})!`;
    alert(alertMsg);
  };

  return (
    <div className="smartdoc-container animate-fade-in">
      
      {/* Portal Header */}
      <div className="smartdoc-header">
        <div>
          <h1 className="smartdoc-heading">Smart Doc Collector</h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            ABCL Digital Verification & Secure Document Collection Hub
          </p>
        </div>
        <span className="logo-badge">Platform Tier 1</span>
      </div>

      <div className="smartdoc-grid">
        
        {/* LEFT COLUMN: Initiate Action Request Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="glass-card accent-border" style={{ padding: '1.25rem' }}>
            <h3 className="smartdoc-card-title">Trigger Subjective Cash Flow</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Initiate a geofenced verification for cash retail shops.
            </p>

            <form onSubmit={mockTriggerJourney} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label>Business / Merchant Name</label>
                <input 
                  type="text" 
                  className="text-input" 
                  style={{ padding: '0.65rem 0.85rem', fontSize: '0.85rem' }}
                  placeholder="e.g. Balaji Kirana Retailers"
                  value={journeyData.businessName}
                  onChange={(e) => updateJourneyData({ businessName: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label>Proprietor Name</label>
                <input 
                  type="text" 
                  className="text-input" 
                  style={{ padding: '0.65rem 0.85rem', fontSize: '0.85rem' }}
                  placeholder="e.g. Ramesh Kumar"
                  value={journeyData.ownerName}
                  onChange={(e) => updateJourneyData({ ownerName: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label>Mobile Number (For dispatching link)</label>
                <input 
                  type="tel" 
                  className="text-input" 
                  style={{ padding: '0.65rem 0.85rem', fontSize: '0.85rem' }}
                  placeholder="e.g. 9876543210"
                  value={journeyData.clientMobile}
                  onChange={(e) => updateJourneyData({ clientMobile: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label>Business Category</label>
                <select 
                  className="select-input" 
                  style={{ padding: '0.65rem 0.85rem', fontSize: '0.85rem' }}
                  value={journeyData.businessType}
                  onChange={(e) => updateJourneyData({ businessType: e.target.value })}
                >
                  <option value="kirana">Kirana Retail Store</option>
                  <option value="restaurant">Restaurant / Cafe</option>
                  <option value="boutique">Apparel Boutique</option>
                  <option value="services">Hair Salon / Services</option>
                </select>
              </div>

              {/* Share journey link target */}
              <div className="form-group" style={{ margin: 0 }}>
                <label>Share Journey Link With</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontSize: '0.8rem', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="shareWith" 
                      value="owner" 
                      checked={journeyData.shareWith === 'owner'}
                      onChange={(e) => updateJourneyData({ shareWith: e.target.value })}
                    />
                    Business Owner
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontSize: '0.8rem', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="shareWith" 
                      value="dsa" 
                      checked={journeyData.shareWith === 'dsa'}
                      onChange={(e) => updateJourneyData({ shareWith: e.target.value })}
                    />
                    DSA / Sales Manager
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontSize: '0.8rem', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="shareWith" 
                      value="credit" 
                      checked={journeyData.shareWith === 'credit'}
                      onChange={(e) => updateJourneyData({ shareWith: e.target.value })}
                    />
                    Credit Manager / Auditor
                  </label>
                </div>
              </div>

              {/* NEW: Select Trigger Channel */}
              <div className="form-group" style={{ margin: 0 }}>
                <label>Trigger Channel</label>
                <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fff', fontSize: '0.8rem', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="dispatchChannel" 
                      value="sms" 
                      checked={dispatchChannel === 'sms'}
                      onChange={(e) => setDispatchChannel(e.target.value)}
                    />
                    SMS
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fff', fontSize: '0.8rem', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="dispatchChannel" 
                      value="whatsapp" 
                      checked={dispatchChannel === 'whatsapp'}
                      onChange={(e) => setDispatchChannel(e.target.value)}
                    />
                    WhatsApp
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fff', fontSize: '0.8rem', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="dispatchChannel" 
                      value="both" 
                      checked={dispatchChannel === 'both'}
                      onChange={(e) => setDispatchChannel(e.target.value)}
                    />
                    Both
                  </label>
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ padding: '0.75rem 1rem', marginTop: '0.5rem' }}
                disabled={isDispatching || !journeyData.businessName || !journeyData.ownerName || !journeyData.clientMobile}
              >
                {isDispatching ? 'Generating Request...' : 'Initiate Verification Case'}
              </button>
            </form>
          </div>

          {/* SMS / Messaging Dispatch Log Display */}
          {dispatched && (
            <div className="sms-drawer">
              <div className="flex-row-between" style={{ fontSize: '0.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '4px', marginBottom: '8px' }}>
                <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>
                  ⚡ Link Sent via {dispatchChannel === 'both' ? 'SMS & WhatsApp' : dispatchChannel.toUpperCase()}
                </span>
                <button 
                  onClick={copyToClipboard}
                  style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.7rem' }}
                >
                  {copyStatus}
                </button>
              </div>
              
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                <span>Recipient Target: <strong>{getRecipientLabel()}</strong></span>
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginBottom: '4px' }}>
                Phone Number: +91 {journeyData.clientMobile}
              </div>

              <div className="sms-bubble">
                <strong>ABCL Secure Alerts</strong>: Hi, you have been designated to complete the cash flow CPV verification journey. Please click here to open the geofenced web page: 
                <span style={{ color: 'var(--accent)', display: 'block', wordBreak: 'break-all', marginTop: '4px', textDecoration: 'underline' }}>
                  http://localhost:5173/?caseId=ABCL-2026-915&type={journeyData.businessType}&shareWith={journeyData.shareWith}
                </span>
              </div>

              <button 
                className="btn btn-primary animate-pulse" 
                style={{ backgroundColor: 'var(--success)', color: '#000', padding: '0.55rem', fontSize: '0.78rem', marginTop: '1rem', width: '100%', fontWeight: 'bold' }}
                onClick={onLaunchJourney}
              >
                Launch Mobile CPV Journey ➔
              </button>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: Active Document Collection Case List */}
        <div className="glass-card" style={{ padding: '1.25rem', overflowX: 'auto' }}>
          <h3 className="smartdoc-card-title">Document Collection Cases Queue</h3>
          
          <table className="smartdoc-table">
            <thead>
              <tr>
                <th>Case ID</th>
                <th>Business Entity</th>
                <th>Verification Type</th>
                <th>Relationship Manager</th>
                <th>Status</th>
                <th>RM Action</th>
              </tr>
            </thead>
            <tbody>
              {activeCases.map((cs) => (
                <tr key={cs.id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: '600' }}>{cs.id}</td>
                  <td>{cs.client}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{cs.type}</td>
                  <td>{cs.executive}</td>
                  <td>
                    <span className={`badge ${
                      cs.status === 'Approved' ? 'badge-green' : 
                      cs.status === 'Pending Review' ? 'badge-amber' : 
                      cs.status === 'Awaiting Upload' ? 'badge-red' : 
                      'badge-blue'
                    }`}>
                      {cs.status}
                    </span>
                  </td>
                  <td>
                    {cs.status !== 'Approved' ? (
                      <button 
                        onClick={() => handleNudgeCase(cs.client, cs.mobile)}
                        style={{
                          backgroundColor: 'rgba(124, 58, 237, 0.15)',
                          color: '#c084fc',
                          border: '1px solid rgba(124, 58, 237, 0.3)',
                          borderRadius: '4px',
                          padding: '2px 8px',
                          fontSize: '0.68rem',
                          fontWeight: 'bold',
                          cursor: 'pointer'
                        }}
                      >
                        🔔 Re-nudge
                      </button>
                    ) : (
                      <span className="badge badge-green">Memo Synced</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem', justifyContent: 'flex-end', fontSize: '0.78rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Queue Telemetry:</span>
            <span style={{ color: '#fff', fontWeight: 'bold' }}>4 Active Requests Staged | 98.7% SLA Completion</span>
          </div>
        </div>

      </div>

    </div>
  );
}
