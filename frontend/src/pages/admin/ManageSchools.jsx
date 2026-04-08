import { useState, useEffect } from 'react';
import { FaSchool, FaSearch } from 'react-icons/fa';
import { apiSchools } from '../../api/client';
import './ManageSchools.css';

const ManageSchools = () => {
  const [schools, setSchools] = useState([]);
  const [filteredSchools, setFilteredSchools] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  const loadSchools = async () => {
    try {
      const data = await apiSchools();
      if (data.success) {
        const list = (data.schools || []).map((s) => ({
          name: s.name,
          students: s.students ?? 0,
          teachers: s.teachers ?? 0,
          status: s.status || 'Active',
          location: s.location,
        }));
        setSchools(list);
        setFilteredSchools(list);
      }
    } catch (e) {
      setError('Failed to load schools');
    }
  };

  useEffect(() => {
    loadSchools();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = schools.filter((school) =>
        school.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredSchools(filtered);
    } else {
      setFilteredSchools(schools);
    }
  }, [searchTerm, schools]);

  return (
    <div className="manage-schools">
      <div className="page-header">
        <h1>Manage Schools</h1>
        <div className="search-box">
          <FaSearch />
          <input
            type="text"
            placeholder="Search schools..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="schools-grid">
        {filteredSchools.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
            {searchTerm ? 'No schools found matching your search' : 'No schools in the database yet.'}
          </div>
        ) : (
          filteredSchools.map((school, idx) => (
            <div key={idx} className="school-card">
              <div className="school-header">
                <FaSchool className="school-icon" />
                <div>
                  <h3>{school.name}</h3>
                  <span className={`status-badge ${String(school.status).toLowerCase()}`}>
                    {school.status}
                  </span>
                </div>
              </div>
              <div className="school-stats">
                <div className="stat">
                  <span className="stat-label">Students</span>
                  <span className="stat-value">{school.students}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Teachers</span>
                  <span className="stat-value">{school.teachers}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ManageSchools;
