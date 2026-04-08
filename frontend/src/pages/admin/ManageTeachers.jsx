import { useState, useEffect } from 'react';
import { 
  FaUserTie, FaEdit, FaTrash, FaSearch, FaTimes, FaSave, FaEye, FaPlus,
  FaCalendar, FaUser, FaEnvelope, FaSchool
} from 'react-icons/fa';
import { apiTeachers, apiCreateTeacher } from '../../api/client';
import './ManageTeachers.css';

const ManageTeachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [filteredTeachers, setFilteredTeachers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', email: '', school: '', password: '' });
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [viewTeacher, setViewTeacher] = useState(null);
  const [addError, setAddError] = useState('');

  useEffect(() => {
    loadTeachers();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = teachers.filter(
        (teacher) =>
          teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          teacher.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          teacher.school?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredTeachers(filtered);
    } else {
      setFilteredTeachers(teachers);
    }
  }, [searchTerm, teachers]);

  const loadTeachers = async () => {
    try {
      const data = await apiTeachers();
      if (data.success) {
        const list = (data.teachers || []).map((t) => ({
          ...t,
          school: '',
        }));
        setTeachers(list);
        setFilteredTeachers(list);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdd = () => {
    setEditForm({ name: '', email: '', school: '', password: '' });
    setShowAddModal(true);
    setAddError('');
  };

  const handleEdit = (teacher) => {
    setEditingId(teacher.id);
    setEditForm({
      name: teacher.name || '',
      email: teacher.email || '',
      school: teacher.school || '',
      password: '', // Don't show password when editing
    });
  };

  const handleSave = async () => {
    if (showAddModal) {
      if (!editForm.name || !editForm.email || !editForm.password) {
        setAddError('Please fill in all required fields');
        return;
      }

      try {
        await apiCreateTeacher({
          name: editForm.name,
          email: editForm.email,
          password: editForm.password,
        });
        await loadTeachers();
        setShowAddModal(false);
        setEditForm({ name: '', email: '', school: '', password: '' });
        setAddError('');
        alert('Teacher added successfully! They can now login with the provided email and password.');
      } catch (e) {
        setAddError(e.response?.data?.message || 'Failed to add teacher');
      }
    } else {
      alert('Editing teachers from the admin UI is not implemented in the API yet. Use add teacher.');
      setEditingId(null);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setShowAddModal(false);
    setEditForm({ name: '', email: '', school: '', password: '' });
    setAddError('');
  };

  const handleDelete = (teacher) => {
    setDeleteConfirm(teacher);
  };

  const confirmDelete = () => {
    setDeleteConfirm(null);
    alert('Deleting teachers is not implemented in the API yet.');
  };

  const handleView = (teacher) => {
    // Show only teacher information
    setViewTeacher({
      ...teacher,
    });
  };

  return (
    <div className="manage-teachers">
      <div className="page-header">
        <h1>Manage Teachers</h1>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div className="search-box">
            <FaSearch />
            <input
              type="text"
              placeholder="Search teachers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="add-btn" onClick={handleAdd}>
            <FaPlus /> Add Teacher
          </button>
        </div>
      </div>

      <div className="teachers-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>School</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTeachers.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>
                  No teachers found
                </td>
              </tr>
            ) : (
              filteredTeachers.map((teacher) => (
                <tr key={teacher.id}>
                  {editingId === teacher.id ? (
                    <>
                      <td>
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          className="edit-input"
                        />
                      </td>
                      <td>
                        <input
                          type="email"
                          value={editForm.email}
                          onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                          className="edit-input"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          value={editForm.school}
                          onChange={(e) => setEditForm({ ...editForm, school: e.target.value })}
                          className="edit-input"
                          placeholder="School"
                        />
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button className="action-btn save" onClick={handleSave}>
                            <FaSave /> Save
                          </button>
                          <button className="action-btn cancel" onClick={handleCancel}>
                            <FaTimes /> Cancel
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>
                        <div className="teacher-cell">
                          <FaUserTie className="teacher-icon" />
                          {teacher.name}
                        </div>
                      </td>
                      <td>{teacher.email}</td>
                      <td>{teacher.school || 'N/A'}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="action-btn view" onClick={() => handleView(teacher)}>
                            <FaEye /> View
                          </button>
                          <button className="action-btn edit" onClick={() => handleEdit(teacher)}>
                            <FaEdit /> Edit
                          </button>
                          <button
                            className="action-btn delete"
                            onClick={() => handleDelete(teacher)}
                          >
                            <FaTrash /> Delete
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Teacher Modal */}
      {(showAddModal || editingId) && (
        <div className="modal-overlay" onClick={handleCancel}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingId ? 'Edit Teacher' : 'Add New Teacher'}</h3>
              <button className="close-btn" onClick={handleCancel}>
                <FaTimes />
              </button>
            </div>
            {addError && <div className="error-message" style={{ margin: '1rem 0' }}>{addError}</div>}
            <div className="modal-body">
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="edit-input"
                  placeholder="Enter teacher name"
                  required
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="edit-input"
                  placeholder="Enter teacher email"
                  required
                />
              </div>
              {showAddModal && (
                <div className="form-group">
                  <label>Password *</label>
                  <input
                    type="password"
                    value={editForm.password}
                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                    className="edit-input"
                    placeholder="Set login password"
                    required
                    minLength={6}
                  />
                  <small style={{ color: '#6b7280', fontSize: '0.85rem' }}>
                    Teacher will use this password to login
                  </small>
                </div>
              )}
              <div className="form-group">
                <label>School *</label>
                <input
                  type="text"
                  value={editForm.school}
                  onChange={(e) => setEditForm({ ...editForm, school: e.target.value })}
                  className="edit-input"
                  placeholder="Enter school name"
                  required
                />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-primary" onClick={handleSave}>
                <FaSave /> {editingId ? 'Update' : 'Add'} Teacher
              </button>
              <button className="btn btn-cancel" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Confirm Delete</h3>
            <p>Are you sure you want to delete teacher <strong>{deleteConfirm.name}</strong>?</p>
            <p className="warning-text">This action cannot be undone.</p>
            <div className="modal-actions">
              <button className="btn btn-danger" onClick={confirmDelete}>
                Delete
              </button>
              <button className="btn btn-cancel" onClick={() => setDeleteConfirm(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Teacher Modal */}
      {viewTeacher && (
        <div className="modal-overlay" onClick={() => setViewTeacher(null)}>
          <div className="modal-content view-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Teacher Complete Details</h3>
              <button className="close-btn" onClick={() => setViewTeacher(null)}>
                <FaTimes />
              </button>
            </div>
            
            <div className="student-view-content">
              {/* Basic Information Section */}
              <div className="detail-section">
                <h4 className="section-title">
                  <FaUser /> Basic Information
                </h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <FaUserTie className="detail-icon" />
                    <div>
                      <strong>Name</strong>
                      <span>{viewTeacher.name}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaEnvelope className="detail-icon" />
                    <div>
                      <strong>Email</strong>
                      <span>{viewTeacher.email}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaSchool className="detail-icon" />
                    <div>
                      <strong>School</strong>
                      <span>{viewTeacher.school || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaCalendar className="detail-icon" />
                    <div>
                      <strong>Registered</strong>
                      <span>
                        {viewTeacher.registeredAt
                          ? new Date(viewTeacher.registeredAt).toLocaleDateString()
                          : 'N/A'}
                      </span>
                    </div>
                  </div>
                  {viewTeacher.updatedAt && (
                    <div className="detail-item">
                      <FaCalendar className="detail-icon" />
                      <div>
                        <strong>Last Updated</strong>
                        <span>{new Date(viewTeacher.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn btn-primary" onClick={() => setViewTeacher(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageTeachers;

