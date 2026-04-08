import './StatCard.css';

const StatCard = ({ icon: Icon, title, value, color = '#2d8659' }) => {
  return (
    <div className="stat-card hover-lift animate-fade-in" style={{ '--card-color': color }}>
      <div className="stat-icon animate-float">
        <Icon />
      </div>
      <div className="stat-content">
        <h3 className="stat-value">{value}</h3>
        <p className="stat-title">{title}</p>
      </div>
      <div className="stat-glow"></div>
    </div>
  );
};

export default StatCard;

