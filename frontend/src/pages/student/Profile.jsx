import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { FaUser, FaAward, FaDownload } from 'react-icons/fa';
import './Profile.css';

const Profile = () => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState({
    name: user?.name || 'Student',
    email: user?.email || 'student@example.com',
    school: 'Green Valley School',
    class: '10th Grade',
    avatar: '👤',
  });

  const certificates = [
    { id: 1, title: 'Ecosystem Master', date: '2024-01-10', description: 'Completed Ecosystem Builder' },
    { id: 2, title: 'Resource Manager', date: '2024-01-05', description: 'Completed Resource Tycoon' },
    { id: 3, title: 'Pollution Expert', date: '2023-12-20', description: 'Completed Pollution Lab' },
  ];

  const badges = [
    { name: 'First Steps', icon: '🎯', earned: true },
    { name: 'Quiz Master', icon: '🧠', earned: true },
    { name: 'Game Champion', icon: '🏆', earned: true },
    { name: 'Eco Warrior', icon: '🌿', earned: true },
    { name: 'Streak Master', icon: '🔥', earned: true },
    { name: 'Top Performer', icon: '⭐', earned: false },
  ];

  const handleUpdate = (e) => {
    e.preventDefault();
    alert('Profile updated successfully!');
  };

  return (
    <div className="profile-page">
      <h1>My Profile</h1>

      <div className="profile-content">
        <div className="profile-main">
          <div className="profile-header">
            <div className="avatar-large">{profileData.avatar}</div>
            <div>
              <h2>{profileData.name}</h2>
              <p>{profileData.email}</p>
            </div>
          </div>

          <div className="profile-form-section">
            <h3>Update Details</h3>
            <form onSubmit={handleUpdate} className="profile-form">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>School</label>
                <input
                  type="text"
                  value={profileData.school}
                  onChange={(e) => setProfileData({ ...profileData, school: e.target.value })}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Class</label>
                <input
                  type="text"
                  value={profileData.class}
                  onChange={(e) => setProfileData({ ...profileData, class: e.target.value })}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Avatar</label>
                <select
                  value={profileData.avatar}
                  onChange={(e) => setProfileData({ ...profileData, avatar: e.target.value })}
                  className="form-input"
                >
                  <option value="👤">👤</option>
                  <option value="🌿">🌿</option>
                  <option value="🌍">🌍</option>
                  <option value="🦋">🦋</option>
                  <option value="🌳">🌳</option>
                </select>
              </div>
              <button type="submit" className="update-btn">Update Profile</button>
            </form>
          </div>
        </div>

        <div className="profile-sidebar">
          <div className="certificates-section">
            <h3>
              <FaAward /> Certificates Earned
            </h3>
            <div className="certificates-list">
              {certificates.map((cert) => (
                <div key={cert.id} className="certificate-item">
                  <div>
                    <h4>{cert.title}</h4>
                    <p>{cert.description}</p>
                    <span className="cert-date">{new Date(cert.date).toLocaleDateString()}</span>
                  </div>
                  <button className="download-cert-btn">
                    <FaDownload /> Download
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="badges-section">
            <h3>Badges</h3>
            <div className="badges-grid">
              {badges.map((badge, idx) => (
                <div key={idx} className={`badge-item ${badge.earned ? 'earned' : 'locked'}`}>
                  <div className="badge-icon">{badge.icon}</div>
                  <span className="badge-name">{badge.name}</span>
                  {!badge.earned && <span className="locked-label">Locked</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

