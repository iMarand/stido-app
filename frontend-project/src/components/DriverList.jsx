import { useState, useEffect } from 'react';
import API from '../api/axios';

function DriverList() {
  const [drivers, setDrivers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    firstName: '', lastName: '', licenseNumber: '', licenseClass: '',
    telephone: '', district: '', vehicleID: ''
  });
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDrivers();
    loadVehicles();
  }, []);

  const loadDrivers = async () => {
    try {
      const res = await API.get('/drivers');
      setDrivers(res.data);
    } catch (err) {
      console.error('Failed to load drivers');
    }
  };

  const loadVehicles = async () => {
    try {
      const res = await API.get('/vehicles');
      setVehicles(res.data);
    } catch (err) {
      console.error('Failed to load vehicles');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/drivers', { ...form, vehicleID: form.vehicleID || null });
      setShowForm(false);
      setForm({ firstName: '', lastName: '', licenseNumber: '', licenseClass: '', telephone: '', district: '', vehicleID: '' });
      loadDrivers();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add driver');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Drivers</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : '+ Add Driver'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 className="text-md font-semibold mb-4">New Driver</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <input type="text" value={form.firstName} onChange={(e) => setForm({...form, firstName: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <input type="text" value={form.lastName} onChange={(e) => setForm({...form, lastName: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">License Number</label>
              <input type="text" value={form.licenseNumber} onChange={(e) => setForm({...form, licenseNumber: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">License Class</label>
              <input type="text" value={form.licenseClass} onChange={(e) => setForm({...form, licenseClass: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telephone</label>
              <input type="text" value={form.telephone} onChange={(e) => setForm({...form, telephone: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
              <input type="text" value={form.district} onChange={(e) => setForm({...form, district: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Vehicle</label>
              <select value={form.vehicleID} onChange={(e) => setForm({...form, vehicleID: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">-- No vehicle --</option>
                {vehicles.map(v => (
                  <option key={v.vehicleID} value={v.vehicleID}>{v.plateNumber} - {v.make} {v.model}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <button type="submit" disabled={loading}
                className="bg-green-600 text-white px-6 py-2 rounded-md text-sm hover:bg-green-700 disabled:opacity-50">
                {loading ? 'Saving...' : 'Save Driver'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">License #</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Class</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Telephone</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">District</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Vehicle</th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((d) => (
              <tr key={d.driverID} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{d.firstName} {d.lastName}</td>
                <td className="px-4 py-3">{d.licenseNumber}</td>
                <td className="px-4 py-3">{d.licenseClass}</td>
                <td className="px-4 py-3">{d.telephone}</td>
                <td className="px-4 py-3">{d.district}</td>
                <td className="px-4 py-3">{d.plateNumber || 'N/A'}</td>
              </tr>
            ))}
            {drivers.length === 0 && (
              <tr><td colSpan="6" className="px-4 py-8 text-center text-gray-500">No drivers found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DriverList;
