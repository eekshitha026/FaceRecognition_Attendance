import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import WebcamCapture from '../components/WebcamCapture';
import { studentsAPI, faceAPI } from '../services/api';

const emptyForm = { student_id: '', name: '', email: '', department: '' };

function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [faceStudent, setFaceStudent] = useState(null);
  const [training, setTraining] = useState(false);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const response = await studentsAPI.getAll();
      setStudents(response.data.students);
    } catch (err) {
      setError('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      if (editingId) {
        await studentsAPI.update(editingId, { ...form, is_active: 1 });
        setMessage('Student updated successfully');
      } else {
        await studentsAPI.create(form);
        setMessage('Student added successfully');
      }
      setForm(emptyForm);
      setEditingId(null);
      loadStudents();
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (student) => {
    setEditingId(student.id);
    setForm({
      student_id: student.student_id,
      name: student.name,
      email: student.email || '',
      department: student.department || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student?')) return;
    try {
      await studentsAPI.delete(id);
      setMessage('Student deleted');
      loadStudents();
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleFaceRegister = async (image) => {
    if (!faceStudent) return;
    try {
      const response = await faceAPI.register(faceStudent.id, image);
      setMessage(response.data.message);
      loadStudents();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Face registration failed');
    }
  };

  const handleTrainModel = async () => {
    setTraining(true);
    setMessage('');
    setError('');
    try {
      const response = await faceAPI.train();
      setMessage(response.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Training failed');
    } finally {
      setTraining(false);
    }
  };

  if (loading) return <Layout><LoadingSpinner fullPage /></Layout>;

  return (
    <Layout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Student Management</h2>
        <button className="btn btn-success" onClick={handleTrainModel} disabled={training}>
          {training ? 'Training...' : 'Train Face Model'}
        </button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-white">
          <h5 className="mb-0">{editingId ? 'Edit Student' : 'Add Student'}</h5>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Student ID</label>
              <input
                className="form-control"
                value={form.student_id}
                onChange={(e) => setForm({ ...form, student_id: e.target.value })}
                required
                disabled={!!editingId}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Name</label>
              <input
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Department</label>
              <input
                className="form-control"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              />
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-primary me-2">
                {editingId ? 'Update' : 'Add Student'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => { setEditingId(null); setForm(emptyForm); }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white">
          <h5 className="mb-0">Students List</h5>
        </div>
        <div className="card-body table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Faces</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr><td colSpan="6" className="text-center text-muted">No students found</td></tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id}>
                    <td>{student.student_id}</td>
                    <td>{student.name}</td>
                    <td>{student.email || '-'}</td>
                    <td>{student.department || '-'}</td>
                    <td>
                      <span className={`badge ${student.face_count > 0 ? 'bg-success' : 'bg-warning'}`}>
                        {student.face_count} registered
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => handleEdit(student)}>
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-outline-info me-1"
                        onClick={() => { setFaceStudent(student); setShowModal(true); }}
                      >
                        Register Face
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(student.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Register Face - {faceStudent?.name}</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <div className="modal-body">
                <p className="text-muted">Capture multiple angles for better recognition accuracy.</p>
                <WebcamCapture onCapture={handleFaceRegister} buttonLabel="Capture & Register Face" />
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default Students;
