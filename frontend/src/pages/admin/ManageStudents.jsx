import { useState, useEffect } from 'react';
import { 
  FaUsers, FaSearch, FaEdit, FaTrash, FaTimes, FaSave, FaEye,
  FaTrophy, FaMedal, FaBook, FaGamepad, FaFire, FaChartLine,
  FaCalendar, FaUser, FaEnvelope, FaGraduationCap, FaAward, FaSchool
} from 'react-icons/fa';
import { apiStudents, apiUpdateStudent, apiDeleteStudent } from '../../api/client';
import './ManageStudents.css';

const AdminManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', class_name: '' });
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [viewStudent, setViewStudent] = useState(null);

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = students.filter(
        (student) =>
          student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.class_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.school_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredStudents(filtered);
    } else {
      setFilteredStudents(students);
    }
  }, [searchTerm, students]);

  const loadStudents = async () => {
    try {
      const data = await apiStudents();
      if (data.success) {
        const list = data.students || [];
        setStudents(list);
        setFilteredStudents(list);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleEdit = (student) => {
    setEditingId(student.id);
    setEditForm({
      name: student.name || '',
      email: student.email || '',
      class_name: student.class_name || '',
    });
  };

  const handleSave = async () => {
    if (!editForm.name || !editForm.email) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      await apiUpdateStudent(editingId, {
        name: editForm.name,
        email: editForm.email,
        class_name: editForm.class_name,
      });
      await loadStudents();
      setEditingId(null);
      setEditForm({ name: '', email: '', class_name: '' });
      alert('Student updated successfully!');
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to update student');
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm({ name: '', email: '', class_name: '' });
  };

  const handleDelete = (student) => {
    setDeleteConfirm(student);
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await apiDeleteStudent(deleteConfirm.id);
      await loadStudents();
      setDeleteConfirm(null);
      alert('Student deleted successfully!');
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to delete student');
    }
  };

  const handleView = (student) => {
    setViewStudent({
      ...student,
      progressData: {
        totalXP: student.total_xp ?? 0,
        badges: [],
        unitsCompleted: 0,
        gamesPlayed: 0,
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: null,
        chapterProgress: {},
        gameProgress: {},
        lessonProgress: {},
        quizScores: {},
      },
    });
  };

  return (
    <div className="admin-manage-students">
      <div className="page-header">
        <h1>Manage Students</h1>
        <div className="search-box">
          <FaSearch />
          <input
            type="text"
            placeholder="Search students..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="students-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>School</th>
              <th>Class</th>
              <th>XP</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                  No students found
                </td>
              </tr>
            ) : (
              filteredStudents.map((student) => (
                <tr key={student.id}>
                  {editingId === student.id ? (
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
                      <td>{student.school_name || 'N/A'}</td>
                      <td>
                        <input
                          type="text"
                          value={editForm.class_name}
                          onChange={(e) => setEditForm({ ...editForm, class_name: e.target.value })}
                          className="edit-input"
                          placeholder="Class"
                        />
                      </td>
                      <td>{student.total_xp?.toLocaleString() || 0}</td>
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
                        <div className="student-cell">
                          <FaUsers className="student-icon" />
                          {student.name}
                        </div>
                      </td>
                      <td>{student.email}</td>
                      <td>{student.school_name || 'N/A'}</td>
                      <td>{student.class_name || 'N/A'}</td>
                      <td>{student.total_xp?.toLocaleString() || 0}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="action-btn view" onClick={() => handleView(student)}>
                            <FaEye /> View
                          </button>
                          <button className="action-btn edit" onClick={() => handleEdit(student)}>
                            <FaEdit /> Edit
                          </button>
                          <button
                            className="action-btn delete"
                            onClick={() => handleDelete(student)}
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

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Confirm Delete</h3>
            <p>Are you sure you want to delete student <strong>{deleteConfirm.name}</strong>?</p>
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

      {/* View Student Modal - Same as teacher's view */}
      {viewStudent && (
        <div className="modal-overlay" onClick={() => setViewStudent(null)}>
          <div className="modal-content view-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Student Complete Details</h3>
              <button className="close-btn" onClick={() => setViewStudent(null)}>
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
                    <FaUser className="detail-icon" />
                    <div>
                      <strong>Name</strong>
                      <span>{viewStudent.name}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaEnvelope className="detail-icon" />
                    <div>
                      <strong>Email</strong>
                      <span>{viewStudent.email}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaSchool className="detail-icon" />
                    <div>
                      <strong>School</strong>
                      <span>{viewStudent.school_name || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaGraduationCap className="detail-icon" />
                    <div>
                      <strong>Class</strong>
                      <span>{viewStudent.class_name || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaCalendar className="detail-icon" />
                    <div>
                      <strong>Registered</strong>
                      <span>
                        {viewStudent.created_at
                          ? new Date(viewStudent.created_at).toLocaleDateString()
                          : 'N/A'}
                      </span>
                    </div>
                  </div>
                  {viewStudent.updatedAt && (
                    <div className="detail-item">
                      <FaCalendar className="detail-icon" />
                      <div>
                        <strong>Last Updated</strong>
                        <span>{new Date(viewStudent.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress & Statistics Section */}
              <div className="detail-section">
                <h4 className="section-title">
                  <FaChartLine /> Progress & Statistics
                </h4>
                <div className="stats-grid">
                  <div className="stat-card">
                    <FaTrophy className="stat-icon" style={{ color: '#f59e0b' }} />
                    <div>
                      <strong>Total XP</strong>
                      <span>{(viewStudent.progressData?.totalXP || viewStudent.total_xp || 0).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="stat-card">
                    <FaMedal className="stat-icon" style={{ color: '#8b5cf6' }} />
                    <div>
                      <strong>Badges</strong>
                      <span>{(viewStudent.progressData?.badges?.length || 0).toString()}</span>
                    </div>
                  </div>
                  <div className="stat-card">
                    <FaBook className="stat-icon" style={{ color: '#3b82f6' }} />
                    <div>
                      <strong>Units Completed</strong>
                      <span>{(viewStudent.progressData?.unitsCompleted || 0).toString()}</span>
                    </div>
                  </div>
                  <div className="stat-card">
                    <FaGamepad className="stat-icon" style={{ color: '#10b981' }} />
                    <div>
                      <strong>Games Played</strong>
                      <span>{(viewStudent.progressData?.gamesPlayed || 0).toString()}</span>
                    </div>
                  </div>
                  <div className="stat-card">
                    <FaFire className="stat-icon" style={{ color: '#ef4444' }} />
                    <div>
                      <strong>Current Streak</strong>
                      <span>{(viewStudent.progressData?.currentStreak || 0).toString()} days</span>
                    </div>
                  </div>
                  <div className="stat-card">
                    <FaAward className="stat-icon" style={{ color: '#f59e0b' }} />
                    <div>
                      <strong>Longest Streak</strong>
                      <span>{(viewStudent.progressData?.longestStreak || 0).toString()} days</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Badges Section */}
              {viewStudent.progressData?.badges && viewStudent.progressData.badges.length > 0 && (
                <div className="detail-section">
                  <h4 className="section-title">
                    <FaMedal /> Badges Earned
                  </h4>
                  <div className="badges-list">
                    {viewStudent.progressData.badges.map((badge, idx) => (
                      <div key={idx} className="badge-item">
                        <FaMedal className="badge-icon" />
                        <span>{badge.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Game Progress Section */}
              {viewStudent.progressData?.gameProgress && 
               Object.keys(viewStudent.progressData.gameProgress).length > 0 && (
                <div className="detail-section">
                  <h4 className="section-title">
                    <FaGamepad /> Game Progress
                  </h4>
                  <div className="game-progress-list">
                    {Object.entries(viewStudent.progressData.gameProgress).map(([gameId, gameData]) => (
                      <div key={gameId} className="game-progress-item">
                        <div className="game-progress-header">
                          <strong>{gameId.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</strong>
                          <span>Level {gameData.currentLevel || 1}</span>
                        </div>
                        <div className="game-progress-stats">
                          <span>Best Score: {gameData.bestScore?.toLocaleString() || 0}</span>
                          <span>Plays: {gameData.plays || 0}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quiz Scores Section */}
              {viewStudent.progressData?.quizScores && 
               Object.keys(viewStudent.progressData.quizScores).length > 0 && (
                <div className="detail-section">
                  <h4 className="section-title">
                    <FaBook /> Quiz Scores
                  </h4>
                  <div className="quiz-scores-list">
                    {Object.entries(viewStudent.progressData.quizScores).map(([quizId, quizData]) => (
                      <div key={quizId} className="quiz-score-item">
                        <div className="quiz-score-header">
                          <strong>{quizId.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</strong>
                          <span className="score-badge">{quizData.percentage || 0}%</span>
                        </div>
                        <div className="quiz-score-details">
                          <span>Score: {quizData.score}/{quizData.totalQuestions}</span>
                          {quizData.date && (
                            <span>{new Date(quizData.date).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Chapter Progress Section */}
              {viewStudent.progressData?.chapterProgress && 
               Object.keys(viewStudent.progressData.chapterProgress).length > 0 && (
                <div className="detail-section">
                  <h4 className="section-title">
                    <FaBook /> Chapter Progress
                  </h4>
                  <div className="chapter-progress-list">
                    {Object.entries(viewStudent.progressData.chapterProgress).map(([chapterId, completed]) => (
                      <div key={chapterId} className="chapter-progress-item">
                        <span>{chapterId.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                        <span className={completed ? 'completed' : 'incomplete'}>
                          {completed ? '✓ Completed' : '○ In Progress'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Last Active */}
              {viewStudent.progressData?.lastActiveDate && (
                <div className="detail-section">
                  <div className="last-active">
                    <FaCalendar className="detail-icon" />
                    <div>
                      <strong>Last Active</strong>
                      <span>{new Date(viewStudent.progressData.lastActiveDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button className="btn btn-primary" onClick={() => setViewStudent(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManageStudents;

