// src/pages/Home.jsx
import React from 'react';
import { useAuth } from '../Components/Context/AuthContext';
import { useChild } from '../Components/Context/useChild';
import { useNavigate, Link } from 'react-router-dom';
import { FaUser } from 'react-icons/fa';
import { FaBookOpen } from 'react-icons/fa6';
import { IoMusicalNotes } from 'react-icons/io5';
import { CiHeart } from 'react-icons/ci';
import { MdKeyboardArrowRight } from 'react-icons/md';
import '../styles/home.css';

const Home = () => {
  const { userName, setActivePage } = useAuth();
  const { selectedChild } = useChild();
  const navigate = useNavigate();

  const modules = [
    {
      id: 1,
      icon: <FaBookOpen />,
      name: 'Learning Modules',
      description: 'Interactive lessons designed for different learning styles and sensory needs.',
      link: '/app/learning',
    },
    {
      id: 2,
      icon: <IoMusicalNotes />,
      name: 'Music & Melodies',
      description: 'Calming music, rhythmic activities, and sound exploration for sensory regulation.',
      link: '/app/music',
    },
    {
      id: 3,
      icon: <CiHeart />,
      name: 'Progress & Dashboard',
      description: 'Track learning progress, save favorites, and monitor your child’s journey.',
      link: '/app/dashboard',
    },
  ];

  const handleStartLearning = () => {
    setActivePage('learning');
    navigate('/app/learning');
  };

  return (
    <div className="home-container">
      <section className="top-box">
        <div className="lft">
          <span className="userIn">Welcome back{userName ? `, ${userName}` : ''}!</span>
          <h2>Empowering children, supporting families</h2>
          <p className="intro-text">
            Jabali offers a calm, inclusive learning space built for autistic children and the caregivers who guide them.
          </p>

          {selectedChild ? (
            <div className="selected-profile">
              <div className="profile-header">
                <div className="profile-avatar">
                  <FaUser className="Uicon" />
                </div>
                <div className="profile-info">
                  <h3>{selectedChild.name}</h3>
                  <p className="profile-age">Age {selectedChild.age}</p>
                </div>
              </div>

              <div className="profile-details">
                <span className="support-badge">{selectedChild.supportLevel}</span>
                {selectedChild.interests && selectedChild.interests.length > 0 && (
                  <div className="interests-tags">
                    {selectedChild.interests.map((interest, index) => (
                      <span key={index} className="interest-tag">
                        {interest}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="profile-actions">
                <button className="start-learning-btn" onClick={handleStartLearning}>
                  Start Learning <MdKeyboardArrowRight />
                </button>
                <Link to="/app/profiles">
                  <button className="manage-profiles-btn">Change Profile</button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="profiles">
              <div className="profile-header">
                <div className="profile-avatar">
                  <FaUser className="Uicon" />
                </div>
                <div className="profile-info">
                  <h3>No child profile selected</h3>
                  <p>Create or choose one to begin.</p>
                </div>
              </div>
              <Link to="/app/profiles">
                <button className="manage-btn">Manage Child Profiles</button>
              </Link>
            </div>
          )}
        </div>

        <div className="rgt">
          <img src="https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=900&q=80" alt="Children learning together" />
        </div>
      </section>

      <section className="mid-box">
        <h1>What we offer</h1>
        <p className="mid-subtext">Thoughtfully designed resources to support learning, growth, and calm routines.</p>
        <div className="grid">
          {modules.map((module) => (
            <div key={module.id} className="module-card">
              <i className="Micon">{module.icon}</i>
              <h3>{module.name}</h3>
              <p>{module.description}</p>
              <Link to={module.link}>
                <button>Explore <MdKeyboardArrowRight /></button>
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="btm-box">
        <i className="Micon"><CiHeart /></i>
        <h2>A safe space for everyone</h2>
        <p>
          Jabali is built on accessibility, inclusivity, and calmness. Every child deserves a place where they feel supported and understood.
        </p>
      </section>
    </div>
  );
};

export default Home;