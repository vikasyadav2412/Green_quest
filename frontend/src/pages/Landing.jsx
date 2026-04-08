import { Link } from 'react-router-dom';
import { 
  FaLeaf, FaGamepad, FaTrophy, FaChartLine, FaUsers, FaGraduationCap,
  FaCheckCircle, FaStar, FaAward, FaBookOpen, FaRocket, FaGlobe, FaUserGraduate
} from 'react-icons/fa';
import Navbar from '../components/Layout/Navbar';
import './Landing.css';

const Landing = () => {
  return (
    <div className="landing-page">
      <Navbar />
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            <FaLeaf className="hero-icon" />
            Welcome to GreenQuest Edu
          </h1>
          <p className="hero-subtitle">
            Learn Environmental Science Through Interactive Games and Challenges
          </p>
          <p className="hero-description">
            Join thousands of students and teachers in an engaging platform that makes environmental education fun, interactive, and impactful. Start your eco-learning journey today!
          </p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary">
              <FaRocket /> Get Started Free
            </Link>
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <FaUsers className="stat-icon" />
              <div>
                <h3>10,000+</h3>
                <p>Active Learners</p>
              </div>
            </div>
            <div className="stat-item">
              <FaGamepad className="stat-icon" />
              <div>
                <h3>50+</h3>
                <p>Interactive Games</p>
              </div>
            </div>
            <div className="stat-item">
              <FaGraduationCap className="stat-icon" />
              <div>
                <h3>500+</h3>
                <p>Expert Lessons</p>
              </div>
            </div>
            <div className="stat-item">
              <FaTrophy className="stat-icon" />
              <div>
                <h3>95%</h3>
                <p>Success Rate</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2 className="section-title">Why Choose GreenQuest?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <FaGamepad className="feature-icon" />
              <h3>Interactive Games</h3>
              <p>Learn through fun, engaging games that make environmental science exciting</p>
            </div>
            <div className="feature-card">
              <FaTrophy className="feature-icon" />
              <h3>Earn Rewards</h3>
              <p>Complete missions, earn XP, badges, and climb the leaderboard</p>
            </div>
            <div className="feature-card">
              <FaChartLine className="feature-icon" />
              <h3>Track Progress</h3>
              <p>Monitor your learning journey with detailed analytics and insights</p>
            </div>
            <div className="feature-card">
              <FaUsers className="feature-icon" />
              <h3>Compete & Learn</h3>
              <p>Join classmates in challenges and see who's the eco-champion</p>
            </div>
            <div className="feature-card">
              <FaGraduationCap className="feature-icon" />
              <h3>Expert Content</h3>
              <p>Access curated lessons, videos, and quizzes from environmental experts</p>
            </div>
            <div className="feature-card">
              <FaLeaf className="feature-icon" />
              <h3>Real Impact</h3>
              <p>Apply your knowledge through real-world environmental projects</p>
            </div>
          </div>
        </div>
      </section>

      <section className="how-it-works">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <FaUserGraduate className="step-icon" />
              <h3>Sign Up</h3>
              <p>Create your free account as a student or teacher in seconds</p>
            </div>
            <div className="step-card">
              <div className="step-number">2</div>
              <FaBookOpen className="step-icon" />
              <h3>Explore Courses</h3>
              <p>Browse through curated environmental science courses and lessons</p>
            </div>
            <div className="step-card">
              <div className="step-number">3</div>
              <FaGamepad className="step-icon" />
              <h3>Play & Learn</h3>
              <p>Engage with interactive games that make learning fun and memorable</p>
            </div>
            <div className="step-card">
              <div className="step-number">4</div>
              <FaTrophy className="step-icon" />
              <h3>Earn Rewards</h3>
              <p>Complete missions, earn badges, and climb the leaderboard</p>
            </div>
          </div>
        </div>
      </section>

      <section className="games-preview">
        <div className="container">
          <h2 className="section-title">Featured Games</h2>
          <div className="games-grid">
            {[
              { name: 'Resource Tycoon', desc: 'Manage resources sustainably and learn about conservation', icon: FaGlobe },
              { name: 'Pollution Lab', desc: 'Understand pollution sources and their environmental impact', icon: FaChartLine },
              { name: 'Ecosystem Builder', desc: 'Create balanced ecosystems and understand biodiversity', icon: FaLeaf },
              { name: 'Biodiversity Defender', desc: 'Protect species diversity and learn about habitats', icon: FaAward },
            ].map((game, idx) => {
              const Icon = game.icon;
              return (
                <div key={idx} className="game-preview-card">
                  <Icon className="game-icon" />
                  <h3>{game.name}</h3>
                  <p>{game.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="testimonials">
        <div className="container">
          <h2 className="section-title">What Our Users Say</h2>
          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="testimonial-stars">
                {[...Array(5)].map((_, i) => (
                  <FaStar key={i} className="star-icon" />
                ))}
              </div>
              <p className="testimonial-text">
                "GreenQuest has transformed how my students learn about the environment. The games are engaging and the progress tracking is excellent!"
              </p>
              <div className="testimonial-author">
                <strong>Sarah Johnson</strong>
                <span>Science Teacher</span>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-stars">
                {[...Array(5)].map((_, i) => (
                  <FaStar key={i} className="star-icon" />
                ))}
              </div>
              <p className="testimonial-text">
                "I love earning badges and competing with my friends. Learning about the environment has never been this fun!"
              </p>
              <div className="testimonial-author">
                <strong>Alex Martinez</strong>
                <span>Student, Grade 8</span>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-stars">
                {[...Array(5)].map((_, i) => (
                  <FaStar key={i} className="star-icon" />
                ))}
              </div>
              <p className="testimonial-text">
                "The platform is intuitive and the content is well-structured. My students are more engaged than ever before."
              </p>
              <div className="testimonial-author">
                <strong>Dr. Michael Chen</strong>
                <span>Environmental Educator</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <FaLeaf className="cta-icon" />
            <h2>Ready to Start Your Eco-Learning Journey?</h2>
            <p>Join thousands of learners making a positive impact on the environment</p>
            <Link to="/register" className="btn btn-primary btn-large">
              <FaRocket /> Get Started Now - It's Free!
            </Link>
            <p className="cta-note">
              <FaCheckCircle /> No credit card required • Free forever for students
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;

