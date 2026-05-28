import { useState, useEffect } from 'react';
import API from '../api/axios';

function BookingList() {
  const [bookings, setBookings] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [clients, setClients] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    bookingDate: '', startDate: '', endDate: '', destination: '',
    clientID: '', vehicleID: '', driverID: '', paymentStatus: 'Pending'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [bRes, cRes, vRes, dRes] = await Promise.all([
        API.get('/bookings'),
        API.get('/clients'),
        API.get('/vehicles'),
        API.get('/drivers')
      ]);
      setBookings(bRes.data);
      setClients(cRes.data);
      setVehicles(vRes.data);
      setDrivers(dRes.data);
    } catch (err) {
      console.error('Failed to load data');
    }
  };

  const resetForm = () => {
    setForm({
      bookingDate: '', startDate: '', endDate: '', destination: '',
      clientID: '', vehicleID: '', driverID: '', paymentStatus: 'Pending'
    });
    setEditing(null);
  };

  const handleEdit = (booking) => {
    setForm({
      bookingDate: booking.bookingDate?.split('T')[0] || '',
      startDate: booking.startDate?.split('T')[0] || '',
      endDate: booking.endDate?.split('T')[0] || '',
      destination: booking.destination || '',
      clientID: booking.clientID,
      vehicleID: booking.vehicleID,
      driverID: booking.driverID,
      paymentStatus: booking.paymentStatus
    });
    setEditing(booking.bookingID);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this booking?')) return;
    try {
      await API.delete(`/bookings/${id}`);
      loadData();
    } catch (err) {
      alert('Failed to delete booking');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        await API.put(`/bookings/${editing}`, form);
      } else {
        await API.post('/bookings', form);
      }
      setShowForm(false);
      resetForm();
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save booking');
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    'Pending': 'bg-yellow-100 text-yellow-800',
    'Paid': 'bg-green-100 text-green-800',
    'Cancelled': 'bg-red-100 text-red-800'
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Bookings</h2>
        <button
          onClick={() => { resetForm(); setShowForm(!showForm); }}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : '+ New Booking'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 className="text-md font-semibold mb-4">{editing ? 'Edit Booking' : 'New Booking'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Booking Date</label>
              <input type="date" value={form.bookingDate} onChange={(e) => setForm({...form, bookingDate: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input type="date" value={form.startDate} onChange={(e) => setForm({...form, startDate: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input type="date" value={form.endDate} onChange={(e) => setForm({...form, endDate: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
              <input type="text" value={form.destination} onChange={(e) => setForm({...form, destination: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Client</label>
              <select value={form.clientID} onChange={(e) => setForm({...form, clientID: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                <option value="">-- Select --</option>
                {clients.map(c => (
                  <option key={c.clientID} value={c.clientID}>{c.clientName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle</label>
              <select value={form.vehicleID} onChange={(e) => setForm({...form, vehicleID: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                <option value="">-- Select --</option>
                {vehicles.map(v => (
                  <option key={v.vehicleID} value={v.vehicleID}>{v.plateNumber} - {v.vehicleType}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Driver</label>
              <select value={form.driverID} onChange={(e) => setForm({...form, driverID: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                <option value="">-- Select --</option>
                {drivers.map(d => (
                  <option key={d.driverID} value={d.driverID}>{d.firstName} {d.lastName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Status</label>
              <select value={form.paymentStatus} onChange={(e) => setForm({...form, paymentStatus: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Pending</option>
                <option>Paid</option>
                <option>Cancelled</option>
              </select>
            </div>
            <div className="md:col-span-3 flex gap-2">
              <button type="submit" disabled={loading}
                className="bg-green-600 text-white px-6 py-2 rounded-md text-sm hover:bg-green-700 disabled:opacity-50">
                {loading ? 'Saving...' : (editing ? 'Update Booking' : 'Create Booking')}
              </button>
              {editing && (
                <button type="button" onClick={() => { resetForm(); setShowForm(false); }}
                  className="bg-gray-500 text-white px-4 py-2 rounded-md text-sm hover:bg-gray-600">
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">#</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Client</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Vehicle</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Driver</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Destination</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Dates</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Fare (RWF)</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.bookingID} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">{b.bookingID}</td>
                <td className="px-4 py-3 font-medium">{b.clientName}</td>
                <td className="px-4 py-3">{b.plateNumber}</td>
                <td className="px-4 py-3">{b.driverName}</td>
                <td className="px-4 py-3">{b.destination}</td>
                <td className="px-4 py-3 text-xs">
                  {b.startDate?.split('T')[0]} to {b.endDate?.split('T')[0]}
                </td>
                <td className="px-4 py-3 font-medium">{Number(b.totalFare).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[b.paymentStatus] || ''}`}>
                    {b.paymentStatus}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(b)}
                      className="text-blue-600 hover:text-blue-800 text-xs font-medium">Edit</button>
                    <button onClick={() => handleDelete(b.bookingID)}
                      className="text-red-600 hover:text-red-800 text-xs font-medium">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr><td colSpan="9" className="px-4 py-8 text-center text-gray-500">No bookings found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default BookingList;
