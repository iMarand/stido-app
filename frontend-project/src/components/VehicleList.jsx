import { useState, useEffect } from 'react';
import API from '../api/axios';

function VehicleList() {
  const [vehicles, setVehicles] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    plateNumber: '', make: '', model: '', yearOfManufacture: '',
    vehicleType: 'Sedan', seatingCapacity: '', status: 'Available'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadVehicles();
  }, []);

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
      await API.post('/vehicles', form);
      setShowForm(false);
      setForm({ plateNumber: '', make: '', model: '', yearOfManufacture: '', vehicleType: 'Sedan', seatingCapacity: '', status: 'Available' });
      loadVehicles();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add vehicle');
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    'Available': 'bg-green-100 text-green-800',
    'Booked': 'bg-blue-100 text-blue-800',
    'Maintenance': 'bg-yellow-100 text-yellow-800',
    'Out of Service': 'bg-red-100 text-red-800'
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Vehicles</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : '+ Add Vehicle'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 className="text-md font-semibold mb-4">New Vehicle</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Plate Number</label>
              <input type="text" value={form.plateNumber} onChange={(e) => setForm({...form, plateNumber: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Make</label>
              <input type="text" value={form.make} onChange={(e) => setForm({...form, make: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
              <input type="text" value={form.model} onChange={(e) => setForm({...form, model: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
              <input type="number" value={form.yearOfManufacture} onChange={(e) => setForm({...form, yearOfManufacture: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Type</label>
              <select value={form.vehicleType} onChange={(e) => setForm({...form, vehicleType: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Sedan</option>
                <option>Minibus</option>
                <option>Cargo Truck</option>
                <option>SUV</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Seating Capacity</label>
              <input type="number" value={form.seatingCapacity} onChange={(e) => setForm({...form, seatingCapacity: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div className="md:col-span-3">
              <button type="submit" disabled={loading}
                className="bg-green-600 text-white px-6 py-2 rounded-md text-sm hover:bg-green-700 disabled:opacity-50">
                {loading ? 'Saving...' : 'Save Vehicle'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Plate</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Make</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Model</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Year</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Seats</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v.vehicleID} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{v.plateNumber}</td>
                <td className="px-4 py-3">{v.make}</td>
                <td className="px-4 py-3">{v.model}</td>
                <td className="px-4 py-3">{v.yearOfManufacture}</td>
                <td className="px-4 py-3">{v.vehicleType}</td>
                <td className="px-4 py-3">{v.seatingCapacity}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[v.status] || ''}`}>
                    {v.status}
                  </span>
                </td>
              </tr>
            ))}
            {vehicles.length === 0 && (
              <tr><td colSpan="7" className="px-4 py-8 text-center text-gray-500">No vehicles found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default VehicleList;
