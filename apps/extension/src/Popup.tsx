import React, { useState, useEffect } from 'react';
import {
  getStoredToken,
  setStoredToken,
  clearStoredToken,
  getApiUrl,
  setApiUrl,
  DEFAULT_API_URL
} from './storage';

interface UpcomingItem {
  id: string;
  title: string;
  courseCode: string;
  courseColor: string;
  formattedDue: string;
  relativeText: string;
  badgeVariant: string;
  taskType: string;
}

export function Popup() {
  const [token, setToken] = useState<string | null>(null);
  const [apiUrl, setApiUrlState] = useState<string>(DEFAULT_API_URL);
  const [inputToken, setInputToken] = useState('');
  const [upcoming, setUpcoming] = useState<UpcomingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCapturing, setIsCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      const stored = await getStoredToken();
      const currentUrl = await getApiUrl();
      setToken(stored);
      setApiUrlState(currentUrl);

      if (stored) {
        fetchUpcoming(stored, currentUrl);
      } else {
        setIsLoading(false);
      }
    };
    init();
  }, []);

  const fetchUpcoming = async (activeToken: string, baseApi: string) => {
    try {
      const res = await fetch(`${baseApi}/api/extension/upcoming`, {
        headers: { Authorization: `Bearer ${activeToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUpcoming(data.upcoming || []);
      } else if (res.status === 401) {
        // Token was revoked
        await clearStoredToken();
        setToken(null);
        setError('Token was revoked or expired. Please re-pair in Settings.');
      }
    } catch {
      // offline or server not started
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputToken.trim()) return;

    setError(null);
    setIsLoading(true);

    try {
      const cleanToken = inputToken.trim();
      const cleanUrl = apiUrl.trim() || DEFAULT_API_URL;

      await setApiUrl(cleanUrl);

      // Verify token
      const res = await fetch(`${cleanUrl}/api/extension/upcoming`, {
        headers: { Authorization: `Bearer ${cleanToken}` }
      });

      if (!res.ok) {
        throw new Error('Could not verify token. Please check that CourseCue is running and your token is valid.');
      }

      await setStoredToken(cleanToken);
      setToken(cleanToken);
      fetchUpcoming(cleanToken, cleanUrl);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Connection failed');
      setIsLoading(false);
    }
  };

  const handleDisconnect = async () => {
    await clearStoredToken();
    setToken(null);
    setUpcoming([]);
  };

  const handleCaptureSelection = async () => {
    if (!token) return;
    setIsCapturing(true);
    setError(null);

    try {
      if (typeof chrome === 'undefined' || !chrome.tabs) {
        throw new Error('Chrome extension tabs API not available in browser preview.');
      }

      const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!activeTab || !activeTab.id) {
        throw new Error('No active webpage found.');
      }

      // Execute selection extraction script
      const results = await chrome.scripting.executeScript({
        target: { tabId: activeTab.id },
        func: () => window.getSelection()?.toString() || ''
      });

      const selectedText = results?.[0]?.result;
      if (!selectedText || !selectedText.trim()) {
        throw new Error('No text selected on current webpage. Highlight an announcement first.');
      }

      const res = await fetch(`${apiUrl}/api/extension/capture`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          text: selectedText.trim(),
          sourceUrl: activeTab.url || '',
          sourcePageTitle: activeTab.title || '',
          captureTimestamp: new Date().toISOString()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Capture failed');
      }

      if (data.reviewUrl) {
        chrome.tabs.create({ url: data.reviewUrl });
        window.close();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error capturing text');
    } finally {
      setIsCapturing(false);
    }
  };

  const openDashboard = () => {
    const url = `${apiUrl}/dashboard`;
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url });
    } else {
      window.open(url, '_blank');
    }
  };

  return (
    <div style={{ padding: '16px', boxSizing: 'border-box', minHeight: '380px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 'bold', fontSize: '13px' }}>
            CC
          </div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#0f172a' }}>CourseCue</div>
            <div style={{ fontSize: '10px', color: '#64748b' }}>Academic Deadline Capture</div>
          </div>
        </div>

        {/* Connection status pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', fontWeight: '500', color: token ? '#059669' : '#64748b' }}>
          <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: token ? '#10b981' : '#94a3b8' }} />
          <span>{token ? 'Connected' : 'Not Connected'}</span>
        </div>
      </div>

      {error && (
        <div style={{ marginTop: '12px', padding: '8px 10px', borderRadius: '8px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: '11px', lineHeight: '1.4' }}>
          {error}
        </div>
      )}

      {/* CONNECTED STATE */}
      {token ? (
        <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Main Actions */}
          <button
            onClick={handleCaptureSelection}
            disabled={isCapturing}
            style={{
              padding: '10px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#4f46e5',
              color: '#fff',
              fontSize: '13px',
              fontWeight: '600',
              cursor: isCapturing ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
          >
            <span>{isCapturing ? 'Analyzing Text...' : '⚡ Capture Selected Text'}</span>
          </button>

          <button
            onClick={openDashboard}
            style={{
              padding: '8px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              color: '#334155',
              fontSize: '12px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            Open Dashboard
          </button>

          {/* Upcoming Section */}
          <div style={{ marginTop: '6px' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', marginBottom: '8px' }}>
              Upcoming Deadlines
            </div>

            {upcoming.length === 0 ? (
              <div style={{ padding: '16px', textAlign: 'center', fontSize: '12px', color: '#64748b', border: '1px dashed #cbd5e1', borderRadius: '8px' }}>
                All caught up! No active deadlines.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {upcoming.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      backgroundColor: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '10px', fontWeight: '700', padding: '1px 5px', borderRadius: '4px', backgroundColor: '#e0e7ff', color: '#3730a3' }}>
                          {item.courseCode}
                        </span>
                        <span style={{ fontSize: '12px', fontWeight: '600', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '140px' }}>
                          {item.title}
                        </span>
                      </div>
                      <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                        {item.formattedDue}
                      </div>
                    </div>

                    <span style={{ fontSize: '10px', fontWeight: '600', padding: '2px 6px', borderRadius: '4px', backgroundColor: item.badgeVariant === 'due-soon' ? '#fef3c7' : '#f1f5f9', color: item.badgeVariant === 'due-soon' ? '#92400e' : '#475569' }}>
                      {item.relativeText}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Disconnect link */}
          <div style={{ textAlign: 'center', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #e2e8f0' }}>
            <button
              onClick={handleDisconnect}
              style={{ background: 'none', border: 'none', fontSize: '11px', color: '#94a3b8', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Disconnect Extension
            </button>
          </div>
        </div>
      ) : (
        /* NOT CONNECTED STATE */
        <form onSubmit={handleConnect} style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <p style={{ fontSize: '12px', color: '#475569', lineHeight: '1.4', margin: 0 }}>
            Connect to your CourseCue account. You can generate a device token in <strong>Settings → Browser Extension</strong>.
          </p>

          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#334155', marginBottom: '3px' }}>
              App / Server URL
            </label>
            <input
              type="url"
              value={apiUrl}
              onChange={(e) => setApiUrlState(e.target.value)}
              style={{ width: '100%', boxSizing: 'border-box', padding: '7px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
              placeholder="http://localhost:3000"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#334155', marginBottom: '3px' }}>
              Device Token
            </label>
            <input
              type="password"
              value={inputToken}
              onChange={(e) => setInputToken(e.target.value)}
              style={{ width: '100%', boxSizing: 'border-box', padding: '7px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
              placeholder="cc_ext_..."
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              marginTop: '4px',
              padding: '9px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#4f46e5',
              color: '#fff',
              fontSize: '12px',
              fontWeight: '600',
              cursor: isLoading ? 'not-allowed' : 'pointer'
            }}
          >
            {isLoading ? 'Verifying...' : 'Connect to CourseCue'}
          </button>
        </form>
      )}
    </div>
  );
}
