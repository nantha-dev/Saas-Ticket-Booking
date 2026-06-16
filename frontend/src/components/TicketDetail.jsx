import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const TicketDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [responseText, setResponseText] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const res = await api.get(`/tickets/${id}`);
        setTicket(res.data);
        setStatus(res.data.status);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTicket();
  }, [id]);

  const formatDate = (iso) => new Date(iso).toLocaleString();

  const handleResponse = async (e) => {
    e.preventDefault();
    if (!responseText.trim()) return;
    try {
      const res = await api.post(`/tickets/${id}/responses`, { message: responseText });
      setTicket(res.data);
      setResponseText('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setStatus(newStatus);
    try {
      const res = await api.put(`/tickets/${id}`, { status: newStatus });
      setTicket(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this ticket?')) return;
    await api.delete(`/tickets/${id}`);
    navigate('/dashboard');
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!ticket) return <div>Ticket not found</div>;

  return (
    <div className="ticket-detail-page">
      <div className="container">
        <button className="back-link" onClick={() => navigate('/dashboard')}><i className="fas fa-arrow-left"></i> Back</button>
        <div className="card">
          <div className="ticket-head">
            <h2>{ticket.title}</h2>
            <div>
              <span className={`badge badge-${ticket.priority.toLowerCase()}`}>{ticket.priority}</span>
              <span className={`badge badge-${ticket.status.toLowerCase().replace(' ', '')}`}>{ticket.status}</span>
              {user.role === 'admin' && (
                <button className="btn btn-danger btn-sm" onClick={handleDelete}><i className="fas fa-trash"></i></button>
              )}
            </div>
          </div>
          <div className="ticket-meta-grid">
            <div><strong>ID</strong> #{ticket._id.slice(-6)}</div>
            <div><strong>Created</strong> {formatDate(ticket.createdAt)}</div>
            <div><strong>By</strong> {ticket.userEmail}</div>
          </div>
          <div className="ticket-description">{ticket.description}</div>

          {user.role === 'admin' && (
            <div className="admin-controls">
              <div className="form-group">
                <label>Status</label>
                <select className="form-control" value={status} onChange={handleStatusChange}>
                  <option>Open</option><option>In Progress</option><option>Resolved</option>
                </select>
              </div>
            </div>
          )}

          <div style={{ marginTop: '1.5rem' }}>
            <h4>Responses ({ticket.responses?.length || 0})</h4>
            {ticket.responses?.map(r => (
              <div key={r._id} style={{ background: r.isAdmin ? '#ebf8ff' : '#f7fafc', padding: '0.75rem', borderRadius: '0.75rem', marginBottom: '0.5rem' }}>
                <strong>{r.userName} {r.isAdmin && '(Admin)'}</strong> <span style={{ color: '#a0aec0', fontSize: '0.8rem' }}>{formatDate(r.createdAt)}</span>
                <div>{r.message}</div>
              </div>
            ))}
            <form onSubmit={handleResponse} style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
              <input className="form-control" placeholder="Write a response…" value={responseText} onChange={e => setResponseText(e.target.value)} />
              <button type="submit" className="btn btn-primary"><i className="fas fa-reply"></i> Send</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetail;