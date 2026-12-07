import { useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Device = {
  device_id: string;
  name: string;
  device_type: 'router' | 'switch' | 'server';
  ip_address: string;
  status: 'online' | 'offline';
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
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [deviceType, setDeviceType] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadInventory() {
    const response = await fetch('/api/devices');
    if (!response.ok) throw new Error('Could not load the inventory.');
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

  useEffect(() => {
    loadInventory().catch(() => setError('Could not load the inventory.'));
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
      await Promise.all([loadInventory(), loadDevices()]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Registration failed.');
    } finally {
      setSaving(false);
    }
  }

  const onlineCount = inventory.filter((device) => device.status === 'online').length;
  const offlineCount = inventory.length - onlineCount;

  return (
    <main>
      <header>
        <p className="eyebrow">NETWORK OPERATIONS</p>
        <h1>NetPulse</h1>
        <p>Device inventory and registration</p>
      </header>
      <section className="cards" aria-label="Inventory summary">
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
          <label>IPv4 address<input required type="text" inputMode="decimal" pattern="(?:[0-9]{1,3}\.){3}[0-9]{1,3}" placeholder="192.168.10.1" value={form.ip_address} onChange={(event) => setForm({ ...form, ip_address: event.target.value })} /></label>
          <button type="submit" disabled={saving}>{saving ? 'Registering…' : 'Register device'}</button>
        </form>
        {message && <p className="notice" role="status">{message}</p>}
      </section>
      <section className="section">
        <div className="section-heading"><h2>Inventory</h2><button className="secondary" type="button" onClick={() => { setSearch(''); setStatus(''); setDeviceType(''); }}>Clear filters</button></div>
        <div className="filters">
          <label>Search<input placeholder="Name, device ID, or IP" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
          <label>Status<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option><option value="online">Online</option><option value="offline">Offline</option></select></label>
          <label>Device type<select value={deviceType} onChange={(event) => setDeviceType(event.target.value)}><option value="">All types</option><option value="router">Router</option><option value="switch">Switch</option><option value="server">Server</option></select></label>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        {loading ? <p>Loading inventory…</p> : devices.length === 0 ? <p className="empty">No devices match these filters.</p> : (
          <div className="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Type</th><th>IP address</th><th>Status</th></tr></thead><tbody>
            {devices.map((device) => <tr key={device.device_id}><td>{device.device_id}</td><td>{device.name}</td><td>{device.device_type}</td><td>{device.ip_address}</td><td><span className={`status ${device.status}`}>{device.status}</span></td></tr>)}
          </tbody></table></div>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
