import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import AuthenticatedImage from '../components/AuthenticatedImage';
import { unknownAPI } from '../services/api';

function UnknownPersons() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    try {
      const response = await unknownAPI.getAll();
      setRecords(response.data.unknown_persons);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await unknownAPI.delete(id);
      setMessage('Record deleted');
      loadRecords();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <Layout><LoadingSpinner fullPage /></Layout>;

  return (
    <Layout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Unknown Persons</h2>
          <p className="text-muted mb-0">Faces detected during attendance that were not recognized</p>
        </div>
        <button className="btn btn-outline-primary btn-sm" onClick={loadRecords}>Refresh</button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      {records.length === 0 ? (
        <div className="card shadow-sm border-0">
          <div className="card-body text-center py-5 text-muted">
            No unknown persons detected yet
          </div>
        </div>
      ) : (
        <div className="row">
          {records.map((record) => (
            <div key={record.id} className="col-md-4 col-lg-3 mb-4">
              <div className="card shadow-sm border-0 h-100">
                <AuthenticatedImage
                  src={unknownAPI.getImageUrl(record.id)}
                  alt={`Unknown ${record.id}`}
                  className="card-img-top unknown-image"
                />
                <div className="card-body">
                  <p className="card-text small text-muted mb-2">
                    Detected: {new Date(record.detected_at).toLocaleString()}
                  </p>
                  <p className="card-text small">{record.notes}</p>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(record.id)}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}

export default UnknownPersons;
