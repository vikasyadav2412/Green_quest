import { FaCog, FaSave } from 'react-icons/fa';
import './Settings.css';

const Settings = () => {
  const handleSave = () => {
    alert('Settings saved successfully!');
  };

  return (
    <div className="settings-page">
      <h1>
        <FaCog /> Website Settings
      </h1>

      <div className="settings-sections">
        <div className="settings-section">
          <h2>General Settings</h2>
          <div className="settings-form">
            <div className="form-group">
              <label>Website Name</label>
              <input type="text" defaultValue="GreenQuest Edu" className="form-input" />
            </div>
            <div className="form-group">
              <label>Website Description</label>
              <textarea 
                defaultValue="Learn Environmental Science Through Interactive Games" 
                className="form-input" 
                rows="3"
              ></textarea>
            </div>
            <div className="form-group">
              <label>Maintenance Mode</label>
              <select className="form-input">
                <option>Disabled</option>
                <option>Enabled</option>
              </select>
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h2>Game Settings</h2>
          <div className="settings-form">
            <div className="form-group">
              <label>Default XP per Game</label>
              <input type="number" defaultValue="100" className="form-input" />
            </div>
            <div className="form-group">
              <label>Maximum Daily XP</label>
              <input type="number" defaultValue="500" className="form-input" />
            </div>
            <div className="form-group">
              <label>Enable Leaderboard</label>
              <select className="form-input">
                <option>Yes</option>
                <option>No</option>
              </select>
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h2>Email Settings</h2>
          <div className="settings-form">
            <div className="form-group">
              <label>SMTP Server</label>
              <input type="text" className="form-input" />
            </div>
            <div className="form-group">
              <label>SMTP Port</label>
              <input type="number" defaultValue="587" className="form-input" />
            </div>
            <div className="form-group">
              <label>From Email</label>
              <input type="email" className="form-input" />
            </div>
          </div>
        </div>
      </div>

      <button onClick={handleSave} className="save-btn">
        <FaSave /> Save Settings
      </button>
    </div>
  );
};

export default Settings;

