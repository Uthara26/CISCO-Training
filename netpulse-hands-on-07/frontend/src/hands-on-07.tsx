import { useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import './analytics.css';

type Device = {
  device_id: string;
  name: string;
  device_type: 'router' | 'switch' | 'server';
  ip_address: string;
  status: 'online' | 'offline';
};
type AlertCount = { device_id: string; count: number };
type LatestAlert = { device_id: string; message: string; timestamp: string };
type Analytics = {
  total_devices: number;
  counts_by_type: Record<string, number>;
  counts_by_status: Record<string, number>;
  counts_by_type_and_status: Record<string, Record<string, number>>;
  total_alerts: number;
  alert_counts_by_device: AlertCount[];
  repeated_alerts: AlertCount[];
  latest_alerts: LatestAlert[];
};

const emptyForm = {
  device_id: '',
  name: '',
  device_type: 'router' as Device['device_type'],
  ip_address: '',
};

function App() {
  const [inventory, setInventory] = useState<Device[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [deviceType, setDeviceType] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [analyticsError, setAnalyticsError] = useState('');
  const [message, setMessage] = useState('');

  async function loadInventory() {
    const response = await fetch('/api/devices');
    if (!response.ok) throw new Error('Could not load inventory.');
    setInventory(await response.json());
  }

  async function loadDevices() {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (status) params.set('status', status);
    if (deviceType) params.set('device_type', deviceType);
    try {
      const response = await fetch(`/api/devices?${params}`);
      if (!response.ok) throw new Error('Could not load matching devices.');
      setDevices(await response.json());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Request failed.');
    } finally {
      setLoading(false);
    }
  }

  async function loadAnalytics() {
    setAnalyticsLoading(true);
    setAnalyticsError('');
    try {
      const response = await fetch('/api/analytics/devices');
      if (!response.ok) throw new Error('Could not load analytics.');
      setAnalytics(await response.json());
    } catch (reason) {
      setAnalyticsError(reason instanceof Error ? reason.message : 'Request failed.');
    } finally {
      setAnalyticsLoading(false);
    }
  }

  useEffect(() => {
    loadInventory().catch(() => setError('Could not load inventory.'));
    loadAnalytics();
  }, []);

  useEffect(() => {
    loadDevices();
  }, [search, status, deviceType]);

  async function registerDevice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const response = await fetch('/api/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, status: 'online' }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail ?? 'Could not register device.');
      setMessage(`${result.device_id} registered successfully.`);
      setForm(emptyForm);
      await Promise.all([loadInventory(), loadDevices(), loadAnalytics()]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Registration failed.');
    } finally {
      setSaving(false);
    }
  }

  const onlineCount = inventory.filter((device) => device.status === 'online').length;
  const offlineCount = inventory.length - onlineCount;
  const typeNames = ['router', 'switch', 'server'];
  const formatTime = (value: string) => new Date(value).toLocaleString();

  return (
    <main>
      <header><p className="eyebrow">NETWORK OPERATIONS / ANALYTICS</p><h1>NetPulse</h1><p>Device health and alert intelligence</p></header>
      <section className="cards" aria-label="Full inventory summary">
        <article><span>Total devices</span><strong>{inventory.length}</strong></article>
        <article><span>Online</span><strong>{onlineCount}</strong></article>
        <article><span>Offline</span><strong>{offlineCount}</strong></article>
      </section>
      <section className="section">
        <h2>Add device</h2>
        <form className="device-form" onSubmit={registerDevice}>
          <label>Device ID<input required value={form.device_id} onChange={(event) => setForm({ ...form, device_id: event.target.value })} /></label>
          <label>Name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
          <label>Type<select value={form.device_type} onChange={(event) => setForm({ ...form, device_type: event.target.value as Device['device_type'] })}><option value="router">Router</option><option value="switch">Switch</option><option value="server">Server</option></select></label>
          <label>IPv4 address<input required inputMode="decimal" pattern="(?:[0-9]{1,3}\.){3}[0-9]{1,3}" placeholder="192.168.10.1" value={form.ip_address} onChange={(event) => setForm({ ...form, ip_address: event.target.value })} /></label>
          <button type="submit" disabled={saving}>{saving ? 'Registering…' : 'Register device'}</button>
        </form>
        {message && <p className="notice" role="status">{message}</p>}
      </section>
      <section className="analytics-grid">
        <section className="section">
          <h2>Device distribution</h2>
          {analyticsLoading ? <p>Loading analytics…</p> : analyticsError ? <p className="error" role="alert">{analyticsError}</p> : !analytics || analytics.total_devices === 0 ? <p className="empty">No device analytics available.</p> : (
            <div className="distribution">
              {typeNames.map((type) => {
                const total = analytics.counts_by_type[type] ?? 0;
                const perType = analytics.counts_by_type_and_status[type] ?? {};
                const online = perType.online ?? 0;
                const offline = perType.offline ?? 0;
                const onlineWidth = total ? (online / total) * 100 : 0;
                return <div className="distribution-row" key={type}>
                  <div className="distribution-label"><strong>{type}</strong><span>{total}</span></div>
                  <div className="bar" aria-label={`${type}: ${online} online, ${offline} offline`}>
                    {online > 0 && <span className="bar-online" style={{ width: `${onlineWidth}%` }} />}
                    {offline > 0 && <span className="bar-offline" style={{ width: `${100 - onlineWidth}%` }} />}
                    {total === 0 && <span className="bar-empty" />}
                  </div>
                  <small>{online} online · {offline} offline</small>
                </div>;
              })}
            </div>
          )}
          {analytics && <div className="legend"><span><i className="dot online-dot" />Online</span><span><i className="dot offline-dot" />Offline</span></div>}
        </section>
        <section className="section alert-overview">
          <h2>Alert analytics</h2>
          {analyticsLoading ? <p>Loading analytics…</p> : analyticsError ? <p className="error" role="alert">{analyticsError}</p> : analytics ? <div className="alert-counts"><article><span>Total alerts</span><strong>{analytics.total_alerts}</strong></article><article><span>Repeated-alert devices</span><strong>{analytics.repeated_alerts.length}</strong></article></div> : <p className="empty">No alert analytics available.</p>}
          <h3>Repeated alerts</h3>
          {!analyticsLoading && analytics && analytics.repeated_alerts.length === 0 ? <p className="empty">No repeated alerts.</p> : analytics?.repeated_alerts.map((item) => <div className="repeat-row" key={item.device_id}><span>{item.device_id}</span><strong>{item.count} alerts</strong></div>)}
        </section>
      </section>
      <section className="section">
        <h2>Latest alerts</h2>
        {analyticsLoading ? <p>Loading alerts…</p> : analyticsError ? <p className="error" role="alert">{analyticsError}</p> : !analytics || analytics.latest_alerts.length === 0 ? <p className="empty">No alerts recorded.</p> : <div className="latest-alerts">{analytics.latest_alerts.map((alert, index) => <article key={`${alert.device_id}-${alert.timestamp}-${index}`}><strong>{alert.device_id}</strong><span>{alert.message}</span><time>{formatTime(alert.timestamp)}</time></article>)}</div>}
      </section>
      <section className="section">
        <div className="section-heading"><h2>Device inventory</h2><button className="secondary" type="button" onClick={() => { setSearch(''); setStatus(''); setDeviceType(''); }}>Clear filters</button></div>
        <div className="filters"><label>Search<input placeholder="Name, device ID, or IP" value={search} onChange={(event) => setSearch(event.target.value)} /></label><label>Status<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option><option value="online">Online</option><option value="offline">Offline</option></select></label><label>Device type<select value={deviceType} onChange={(event) => setDeviceType(event.target.value)}><option value="">All types</option><option value="router">Router</option><option value="switch">Switch</option><option value="server">Server</option></select></label></div>
        {error && <p className="error" role="alert">{error}</p>}
        {loading ? <p>Loading inventory…</p> : devices.length === 0 ? <p className="empty">No devices match these filters.</p> : <div className="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Type</th><th>IP address</th><th>Status</th></tr></thead><tbody>{devices.map((device) => <tr key={device.device_id}><td>{device.device_id}</td><td>{device.name}</td><td>{device.device_type}</td><td>{device.ip_address}</td><td><span className={`status ${device.status}`}>{device.status}</span></td></tr>)}</tbody></table></div>}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
