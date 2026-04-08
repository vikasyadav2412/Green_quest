import { useState, useEffect } from 'react';
import { FaGamepad, FaEdit, FaTrash, FaPlus, FaTimes, FaSave } from 'react-icons/fa';
import { apiGames, apiCreateGame, apiUpdateGame, apiDeleteGame } from '../../api/client';
import './ManageGames.css';

const ManageGames = () => {
  const [games, setGames] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    difficulty: 'Medium',
    points: 50,
  });

  const loadGames = async () => {
    try {
      const data = await apiGames();
      if (data.success) {
        setGames(data.games || []);
      }
    } catch (e) {
      setError('Failed to load games');
    }
  };

  useEffect(() => {
    loadGames();
  }, []);

  const handleAdd = () => {
    setFormData({ name: '', description: '', difficulty: 'Medium', points: 50 });
    setShowAddModal(true);
  };

  const handleEdit = (game) => {
    setFormData({
      name: game.name,
      description: game.description,
      difficulty: game.difficulty,
      points: game.points ?? 50,
    });
    setEditing(game);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.description) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      if (editing?.dbId) {
        await apiUpdateGame(editing.dbId, {
          title: formData.name,
          description: formData.description,
          difficulty: formData.difficulty,
          points: Number(formData.points) || 50,
        });
        alert('Game updated successfully!');
      } else {
        await apiCreateGame({
          title: formData.name,
          description: formData.description,
          difficulty: formData.difficulty,
          points: Number(formData.points) || 50,
          meta: {
            icon: '🎮',
            category: 'General',
            instructions: ['Read the instructions in the game detail page.'],
            xpReward: Number(formData.points) || 50,
            maxLevel: 5,
          },
        });
        setShowAddModal(false);
        alert('Game added successfully!');
      }
      setEditing(null);
      await loadGames();
    } catch (e) {
      alert(e.response?.data?.message || 'Save failed');
    }
    setFormData({ name: '', description: '', difficulty: 'Medium', points: 50 });
  };

  const handleCancel = () => {
    setShowAddModal(false);
    setEditing(null);
    setFormData({ name: '', description: '', difficulty: 'Medium', points: 50 });
  };

  const handleDelete = (game) => {
    setDeleteConfirm(game);
  };

  const confirmDelete = async () => {
    if (!deleteConfirm?.dbId) return;
    try {
      await apiDeleteGame(deleteConfirm.dbId);
      setDeleteConfirm(null);
      await loadGames();
      alert('Game deleted successfully!');
    } catch (e) {
      alert(e.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="manage-games">
      <div className="page-header">
        <h1>Manage Game Content</h1>
        <button type="button" className="add-btn" onClick={handleAdd}>
          <FaPlus /> Add Game
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="games-grid">
        {games.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
            No games found. Click &quot;Add Game&quot; to create one.
          </div>
        ) : (
          games.map((game) => (
            <div key={game.id} className="game-card">
              <div className="game-header">
                <FaGamepad className="game-icon" />
                <div>
                  <h3>{game.name}</h3>
                  <span className="difficulty-badge">{game.difficulty}</span>
                </div>
              </div>
              <p className="game-description">{game.description}</p>
              <div className="game-stats">
                <span>Points: {game.points}</span>
              </div>
              <div className="game-actions">
                <button type="button" className="edit-btn" onClick={() => handleEdit(game)}>
                  <FaEdit /> Edit
                </button>
                <button type="button" className="delete-btn" onClick={() => handleDelete(game)}>
                  <FaTrash /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {(showAddModal || editing) && (
        <div className="modal-overlay" onClick={handleCancel} role="presentation">
          <div className="modal-content game-modal" onClick={(e) => e.stopPropagation()} role="dialog">
            <div className="modal-header">
              <h3>{editing ? 'Edit Game' : 'Add New Game'}</h3>
              <button type="button" className="close-btn" onClick={handleCancel}>
                <FaTimes />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Game Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="form-input"
                  placeholder="Enter game name"
                  required
                />
              </div>
              <div className="form-group">
                <label>Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="form-input"
                  placeholder="Enter game description"
                  rows="3"
                  required
                />
              </div>
              <div className="form-group">
                <label>Difficulty *</label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                  className="form-input"
                  required
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div className="form-group">
                <label>Points / XP base</label>
                <input
                  type="number"
                  value={formData.points}
                  onChange={(e) => setFormData({ ...formData, points: e.target.value })}
                  className="form-input"
                  min={1}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-primary" onClick={handleSave}>
                <FaSave /> {editing ? 'Update' : 'Add'} Game
              </button>
              <button type="button" className="btn btn-cancel" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)} role="presentation">
          <div className="modal-content" onClick={(e) => e.stopPropagation()} role="dialog">
            <h3>Confirm Delete</h3>
            <p>
              Are you sure you want to delete the game <strong>{deleteConfirm.name}</strong>?
            </p>
            <p className="warning-text">This action cannot be undone.</p>
            <div className="modal-actions">
              <button type="button" className="btn btn-danger" onClick={confirmDelete}>
                Delete
              </button>
              <button type="button" className="btn btn-cancel" onClick={() => setDeleteConfirm(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageGames;
