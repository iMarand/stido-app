import { useState, useEffect } from 'react';
import API from '../api/axios';

function MaintenanceList() {
  const [records, setRecords] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    maintenanceDate: '', maintenanceType: '', cost: '', garage: '', description: '', vehicleID: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [mRes, vRes] = await Promise.all([
        API.get('/maintenance'),
        API.get('/vehicles')
      ]);
      setRecords(mRes.data);
      setVehicles(vRes.data);
    } catch (err) {
      console.error('Failed to load data');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/maintenance', form);
      setShowForm(false);
      setForm({ maintenanceDate: '', maintenanceType: '', cost: '', garage: '', description: '', vehicleID: '' });
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add maintenance record');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Maintenance Records</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : '+ Add Record'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 className="text-md font-semibold mb-4">New Maintenance Record</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input type="date" value={form.maintenanceDate} onChange={(e) => setForm({...form, maintenanceDate: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Maintenance Type</label>
              <input type="text" value={form.maintenanceType} onChange={(e) => setForm({...form, maintenanceType: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required placeholder="e.g., Oil Change" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cost (RWF)</label>
              <input type="number" value={form.cost} onChange={(e) => setForm({...form, cost: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Garage</label>
              <input type="text" value={form.garage} onChange={(e) => setForm({...form, garage: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle</label>
              <select value={form.vehicleID} onChange={(e) => setForm({...form, vehicleID: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                <option value="">-- Select --</option>
                {vehicles.map(v => (
                  <option key={v.vehicleID} value={v.vehicleID}>{v.plateNumber} - {v.make} {v.model}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" rows="2" />
            </div>
            <div className="md:col-span-3">
              <button type="submit" disabled={loading}
                className="bg-green-600 text-white px-6 py-2 rounded-md text-sm hover:bg-green-700 disabled:opacity-50">
                {loading ? 'Saving...' : 'Save Record'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Cost (RWF)</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Garage</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Vehicle</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Description</th>
            </tr>
          </thead>
          <tbody>
            {records.map((m) => (
              <tr key={m.maintenanceID} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">{m.maintenanceDate?.split('T')[0]}</td>
                <td className="px-4 py-3">{m.maintenanceType}</td>
                <td className="px-4 py-3 font-medium">{Number(m.cost).toLocaleString()}</td>
                <td className="px-4 py-3">{m.garage}</td>
                <td className="px-4 py-3">{m.plateNumber}</td>
                <td className="px-4 py-3 text-gray-500">{m.description || '-'}</td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr><td colSpan="6" className="px-4 py-8 text-center text-gray-500">No maintenance records found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MaintenanceList;
