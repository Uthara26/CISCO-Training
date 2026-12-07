import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './inventory.css';

type Device = {
  device_id: string;
  name: string;
  device_type: string;
  ip_address: string;
  status: string;
};
type Summary = {
  total_devices: number;
  online_count: number;
  offline_count: number;
  device_types: string[];
};

function App() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([fetch('/api/devices'), fetch('/api/devices/summary')])
      .then(async ([devicesResponse, summaryResponse]) => {
        if (!devicesResponse.ok || !summaryResponse.ok) throw new Error('NetPulse API is unavailable.');
        const [deviceData, summaryData] = await Promise.all([devicesResponse.json(), summaryResponse.json()]);
        setDevices(deviceData);
        setSummary(summaryData);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Request failed.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main>
      <header><p className="eyebrow">NETWORK OPERATIONS</p><h1>NetPulse</h1><p>Device inventory overview</p></header>
      {error && <p className="error" role="alert">{error}</p>}
      <section className="metrics" aria-label="Device summary">
        <article><span>Total devices</span><strong>{summary?.total_devices ?? '—'}</strong></article>
        <article><span>Online</span><strong>{summary?.online_count ?? '—'}</strong></article>
        <article><span>Offline</span><strong>{summary?.offline_count ?? '—'}</strong></article>
        <article><span>Device types</span><strong>{summary?.device_types.length ?? '—'}</strong></article>
      </section>
      <section className="inventory">
        <div className="heading"><div><p className="eyebrow">ASSET REGISTER</p><h2>Devices</h2></div><span>{devices.length} records</span></div>
        {loading ? <p className="state">Loading device inventory…</p> : devices.length === 0 ? <p className="state">No devices registered yet.</p> : (
          <div className="table-wrap"><table><thead><tr><th>Device ID</th><th>Name</th><th>Type</th><th>IP address</th><th>Status</th></tr></thead><tbody>
            {devices.map((device) => <tr key={device.device_id}><td className="device-id">{device.device_id}</td><td>{device.name}</td><td>{device.device_type}</td><td>{device.ip_address}</td><td><span className={`status ${device.status}`}>{device.status}</span></td></tr>)}
          </tbody></table></div>
        )}
      </section>
      <footer>Inventory data is served by the NetPulse API.</footer>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
