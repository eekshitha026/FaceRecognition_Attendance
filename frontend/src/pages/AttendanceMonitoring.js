import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../components/Layout';
import WebcamCapture from '../components/WebcamCapture';
import LoadingSpinner from '../components/LoadingSpinner';
import { attendanceAPI } from '../services/api';

function AttendanceMonitoring() {
  const [todayAttendance, setTodayAttendance] = useState([]);
  const [recognitionLog, setRecognitionLog] = useState([]);
  const [monitoring, setMonitoring] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastResult, setLastResult] = useState(null);

  useEffect(() => {
    loadTodayAttendance();
  }, []);

  const loadTodayAttendance = async () => {
    try {
      const response = await attendanceAPI.getToday();
      setTodayAttendance(response.data.attendance);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const processFrame = useCallback(async (image) => {
    try {
      const response = await attendanceAPI.recognize(image);
      const faces = response.data.faces || [];

      if (faces.length > 0) {
        const timestamp = new Date().toLocaleTimeString();
        const newLogs = faces.map((face) => ({
          ...face,
          timestamp,
          id: `${timestamp}-${face.name}-${Math.random()}`,
        }));
        setRecognitionLog((prev) => [...newLogs, ...prev].slice(0, 20));
        setLastResult(faces[faces.length - 1]);

        const marked = faces.some((f) => f.attendance?.marked);
        if (marked) {
          const todayResponse = await attendanceAPI.getToday();
          setTodayAttendance(todayResponse.data.attendance);
        }
      }
    } catch (err) {
      console.error('Recognition error:', err);
    }
  }, []);

  return (
    <Layout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Attendance Monitoring</h2>
          <p className="text-muted mb-0">Real-time face recognition attendance</p>
        </div>
        <button
          className={`btn ${monitoring ? 'btn-danger' : 'btn-success'}`}
          onClick={() => setMonitoring(!monitoring)}
        >
          {monitoring ? 'Stop Monitoring' : 'Start Monitoring'}
        </button>
      </div>

      <div className="row">
        <div className="col-lg-7 mb-4">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white d-flex justify-content-between">
              <h5 className="mb-0">Live Webcam</h5>
              {monitoring && <span className="badge bg-danger pulse">LIVE</span>}
            </div>
            <div className="card-body">
              {monitoring ? (
                <WebcamCapture
                  onCapture={processFrame}
                  autoCapture
                  intervalMs={2500}
                  showPreview={false}
                />
              ) : (
                <div className="text-center py-5 text-muted">
                  <p className="mb-3">Click &quot;Start Monitoring&quot; to begin face recognition</p>
                  <WebcamCapture showPreview={false} buttonLabel="Test Capture" onCapture={processFrame} />
                </div>
              )}
            </div>
          </div>

          {lastResult && (
            <div className={`card mt-3 border-0 shadow-sm ${lastResult.recognized ? 'border-success' : 'border-warning'}`}>
              <div className="card-body">
                <h6>Last Detection</h6>
                <p className="mb-1">
                  <strong>{lastResult.name}</strong>
                  {lastResult.confidence > 0 && ` (${lastResult.confidence}% confidence)`}
                </p>
                {lastResult.attendance?.marked && (
                  <span className="badge bg-success">Attendance Marked - {lastResult.attendance.status}</span>
                )}
                {lastResult.attendance?.reason === 'already_marked' && (
                  <span className="badge bg-warning text-dark">Already marked today</span>
                )}
                {!lastResult.recognized && (
                  <span className="badge bg-danger">Unknown Person - Image Saved</span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="col-lg-5">
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-header bg-white">
              <h5 className="mb-0">Recognition Log</h5>
            </div>
            <div className="card-body recognition-log" style={{ maxHeight: 300, overflowY: 'auto' }}>
              {recognitionLog.length === 0 ? (
                <p className="text-muted text-center">No detections yet</p>
              ) : (
                recognitionLog.map((log) => (
                  <div key={log.id} className={`log-item ${log.recognized ? 'recognized' : 'unknown'}`}>
                    <div className="d-flex justify-content-between">
                      <strong>{log.name}</strong>
                      <small className="text-muted">{log.timestamp}</small>
                    </div>
                    {log.attendance?.marked && <small className="text-success">Attendance marked</small>}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="card shadow-sm border-0">
            <div className="card-header bg-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Today&apos;s Attendance</h5>
              <button className="btn btn-sm btn-outline-primary" onClick={loadTodayAttendance}>Refresh</button>
            </div>
            <div className="card-body table-responsive" style={{ maxHeight: 350, overflowY: 'auto' }}>
              {loading ? (
                <LoadingSpinner />
              ) : (
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {todayAttendance.length === 0 ? (
                      <tr><td colSpan="3" className="text-muted text-center">No attendance yet</td></tr>
                    ) : (
                      todayAttendance.map((record) => (
                        <tr key={record.id}>
                          <td>{record.name}</td>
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
        </div>
      </div>
    </Layout>
  );
}

export default AttendanceMonitoring;
