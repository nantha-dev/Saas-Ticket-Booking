import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newTicket, setNewTicket] = useState({ title: '', description: '', priority: 'Medium' });
  const [error, setError] = useState('');

  const loadTickets = async () => {
    const res = await api.get('/tickets');
    setTickets(res.data);
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const stats = useMemo(() => {
    const total = tickets.length;
    const open = tickets.filter(t => t.status === 'Open').length;
    const inProgress = tickets.filter(t => t.status === 'In Progress').length;
    const resolved = tickets.filter(t => t.status === 'Resolved').length;
    const high = tickets.filter(t => t.priority === 'High').length;
    return { total, open, inProgress, resolved, high };
  }, [tickets]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/tickets', newTicket);
      setShowModal(false);
      setNewTicket({ title: '', description: '', priority: 'Medium' });
      loadTickets();
    } catch (err) {
      setError(err.response?.data?.message || 'Creation failed');
    }
  };

  const formatDate = (iso) => new Date(iso).toLocaleString();
  const priorityBadge = (p) => `badge-${p.toLowerCase()}`;
  const statusBadge = (s) => `badge-${s.toLowerCase().replace(' ', '')}`;

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p className="welcome">Welcome back, {user?.name} 👋</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <i className="fas fa-plus"></i> New Ticket
          </button>
        </div>

        <div className="stats-grid">
          <div className="stat-card"><div className="stat-label">Total</div><div className="stat-value">{stats.total}</div></div>
          <div className="stat-card"><div className="stat-label">Open</div><div className="stat-value">{stats.open}</div></div>
          <div className="stat-card"><div className="stat-label">In Progress</div><div className="stat-value">{stats.inProgress}</div></div>
          <div className="stat-card"><div className="stat-label">Resolved</div><div className="stat-value">{stats.resolved}</div></div>
          <div className="stat-card"><div className="stat-label">High Priority</div><div className="stat-value">{stats.high}</div></div>
        </div>

        <div className="card">
          <div className="card-header"><h3><i className="fas fa-clock"></i> Recent Tickets</h3></div>
          {tickets.length === 0 ? (
            <div className="empty-state"><i className="fas fa-inbox"></i><p>No tickets yet.</p></div>
          ) : (
            <ul className="ticket-list">
              {tickets.slice(0, 5).map(ticket => (
                <li key={ticket._id} className="ticket-item">
                  <div className="ticket-info">
                    <div className="ticket-title">{ticket.title}</div>
                    <div className="ticket-meta">
                      <span>{formatDate(ticket.createdAt)}</span>
                      <span className={`badge ${priorityBadge(ticket.priority)}`}>{ticket.priority}</span>
                      <span className={`badge ${statusBadge(ticket.status)}`}>{ticket.status}</span>
                      <span style={{ color: '#a0aec0' }}>by {ticket.userEmail}</span>
                    </div>
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => navigate(`/ticket/${ticket._id}`)}>
                    <i className="fas fa-eye"></i>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Create New Ticket</h3>
            {error && <div className="alert alert-danger">{error}</div>}
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Title *</label>
                <input className="form-control" value={newTicket.title} onChange={e => setNewTicket({...newTicket, title: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="form-control" rows="4" value={newTicket.description} onChange={e => setNewTicket({...newTicket, description: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select className="form-control" value={newTicket.priority} onChange={e => setNewTicket({...newTicket, priority: e.target.value})}>
                  <option>Low</option><option>Medium</option><option>High</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="submit" className="btn btn-primary">Create</button>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;