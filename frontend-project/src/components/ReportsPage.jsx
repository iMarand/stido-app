import { useState } from 'react';
import API from '../api/axios';

function ReportsPage() {
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const months = [
    { value: 1, label: 'January' }, { value: 2, label: 'February' }, { value: 3, label: 'March' },
    { value: 4, label: 'April' }, { value: 5, label: 'May' }, { value: 6, label: 'June' },
    { value: 7, label: 'July' }, { value: 8, label: 'August' }, { value: 9, label: 'September' },
    { value: 10, label: 'October' }, { value: 11, label: 'November' }, { value: 12, label: 'December' }
  ];

  const generateReport = async () => {
    setLoading(true);
    setGenerated(false);
    try {
      const res = await API.get(`/bookings/monthly-report?month=${month}&year=${year}`);
      setReport(res.data);
      setGenerated(true);
    } catch (err) {
      alert('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = report.reduce((sum, r) => sum + Number(r.totalFare), 0);
  const paidCount = report.filter(r => r.paymentStatus === 'Paid').length;
  const pendingCount = report.filter(r => r.paymentStatus === 'Pending').length;

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Monthly Fleet Booking Report</h2>

      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
            <select value={month} onChange={(e) => setMonth(Number(e.target.value))}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              {months.map(m => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
            <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm w-24 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <button onClick={generateReport} disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded-md text-sm hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
      </div>

      {generated && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500">
              <p className="text-sm text-gray-500">Total Bookings</p>
              <p className="text-2xl font-bold">{report.length}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-green-500">
              <p className="text-sm text-gray-500">Paid</p>
              <p className="text-2xl font-bold text-green-600">{paidCount}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-yellow-500">
              <p className="text-sm text-gray-500">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-purple-500 md:col-span-3">
              <p className="text-sm text-gray-500">Total Revenue</p>
              <p className="text-2xl font-bold text-purple-700">{totalRevenue.toLocaleString()} RWF</p>
            </div>
          </div>

          {/* Report table */}
          <div className="bg-white rounded-lg shadow-md overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Client Name</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Vehicle Plate</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Driver Name</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Destination</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Start Date</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">End Date</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Total Fare</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Payment</th>
                </tr>
              </thead>
              <tbody>
                {report.map((r, idx) => (
                  <tr key={idx} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{r.clientName}</td>
                    <td className="px-4 py-3">{r.plateNumber}</td>
                    <td className="px-4 py-3">{r.driverName}</td>
                    <td className="px-4 py-3">{r.destination}</td>
                    <td className="px-4 py-3">{r.startDate?.split('T')[0]}</td>
                    <td className="px-4 py-3">{r.endDate?.split('T')[0]}</td>
                    <td className="px-4 py-3 font-medium">{Number(r.totalFare).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        r.paymentStatus === 'Paid' ? 'bg-green-100 text-green-800' :
                        r.paymentStatus === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>{r.paymentStatus}</span>
                    </td>
                  </tr>
                ))}
                {report.length === 0 && (
                  <tr><td colSpan="8" className="px-4 py-8 text-center text-gray-500">No bookings found for this period</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default ReportsPage;
