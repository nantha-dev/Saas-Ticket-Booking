import React, { useState, useEffect } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

const AllTickets = () => {
  const [tickets, setTickets] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAll = async () => {
      const res = await api.get('/tickets');
      setTickets(res.data);
    };
    fetchAll();
  }, []);

  const formatDate = (iso) => new Date(iso).toLocaleString();

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>All Tickets ({tickets.length})</h1>
          <button className="btn btn-outline" onClick={() => navigate('/dashboard')}>Back</button>
        </div>
        <div className="card">
          <ul className="ticket-list">
            {tickets.map(t => (
              <li key={t._id} className="ticket-item">
                <div className="ticket-info">
                  <div className="ticket-title">{t.title}</div>
                  <div className="ticket-meta">
                    <span>{formatDate(t.createdAt)}</span>
                    <span className={`badge badge-${t.priority.toLowerCase()}`}>{t.priority}</span>
                    <span className={`badge badge-${t.status.toLowerCase().replace(' ', '')}`}>{t.status}</span>
                    <span>by {t.userEmail}</span>
                  </div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => navigate(`/ticket/${t._id}`)}>
                  <i className="fas fa-eye"></i>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AllTickets;