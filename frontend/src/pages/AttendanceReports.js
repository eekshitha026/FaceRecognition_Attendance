import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import { attendanceAPI } from '../services/api';

function AttendanceReports() {
  const [records, setRecords] = useState([]);
  const [monthlySummary, setMonthlySummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);

  useEffect(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (startDate && endDate) {
      loadReports();
    }
  }, [startDate, endDate]);

  useEffect(() => {
    loadMonthlySummary();
  }, [year, month]);

  const loadReports = async () => {
    setLoading(true);
    try {
      const response = await attendanceAPI.getReports({ start_date: startDate, end_date: endDate });
      setRecords(response.data.records);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadMonthlySummary = async () => {
    try {
      const response = await attendanceAPI.getMonthlySummary({ year, month });
      setMonthlySummary(response.data.summary);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Layout>
      <h2 className="mb-4">Attendance Reports</h2>

      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-md-3">
              <label className="form-label">Start Date</label>
              <input type="date" className="form-control" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="col-md-3">
              <label className="form-label">End Date</label>
              <input type="date" className="form-control" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="col-md-2">
              <button className="btn btn-primary w-100" onClick={loadReports}>Filter</button>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-white">
          <h5 className="mb-0">Attendance Records ({records.length})</h5>
        </div>
        <div className="card-body table-responsive">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Check-in</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan="6" className="text-center text-muted">No records found</td></tr>
                ) : (
                  records.map((record) => (
                    <tr key={record.id}>
                      <td>{record.attendance_date}</td>
                      <td>{record.student_id}</td>
                      <td>{record.name}</td>
                      <td>{record.department || '-'}</td>
                      <td>{record.check_in_time}</td>
                      <td>
                        <span className={`badge ${record.status === 'present' ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Monthly Summary</h5>
          <div className="d-flex gap-2">
            <select className="form-select form-select-sm" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>{new Date(2000, i).toLocaleString('default', { month: 'long' })}</option>
              ))}
            </select>
            <select className="form-select form-select-sm" value={year} onChange={(e) => setYear(Number(e.target.value))}>
              {[2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
        <div className="card-body table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Days Present</th>
              </tr>
            </thead>
            <tbody>
              {monthlySummary.map((row) => (
                <tr key={row.id}>
                  <td>{row.student_id}</td>
                  <td>{row.name}</td>
                  <td>{row.days_present}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}

export default AttendanceReports;
