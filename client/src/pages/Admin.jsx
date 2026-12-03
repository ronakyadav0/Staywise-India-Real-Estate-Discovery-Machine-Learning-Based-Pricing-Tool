import { useEffect, useState } from 'react';
import { api } from '../api';
import { formatNightPrice } from '../format';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [listings, setListings] = useState([]);
  const [err, setErr] = useState('');

  async function refresh() {
    setErr('');
    try {
      const [u, a, l] = await Promise.all([
        api.adminUsers(),
        api.adminAnalytics(),
        api.adminListings()
      ]);
      setUsers(u.users || []);
      setAnalytics(a);
      setListings(l.listings || []);
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function setRole(id, role) {
    try {
      await api.adminSetRole(id, role);
      await refresh();
    } catch (e) {
      alert(e.message);
    }
  }

  async function deleteUser(id) {
    if (!confirm('Delete user?')) return;
    try {
      await api.adminDeleteUser(id);
      await refresh();
    } catch (e) {
      alert(e.message);
    }
  }

  async function deleteListing(id) {
    if (!confirm('Delete listing?')) return;
    try {
      await api.adminDeleteListing(id);
      await refresh();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className="page">
      <h1>Admin</h1>
      {err && <p className="error-banner">{err}</p>}

      {analytics && (
        <div className="metrics">
          <div className="metric card">
            <span className="muted small">Users</span>
            <strong>{analytics.users}</strong>
          </div>
          <div className="metric card">
            <span className="muted small">Admins</span>
            <strong>{analytics.admins}</strong>
          </div>
          <div className="metric card">
            <span className="muted small">Listings</span>
            <strong>{analytics.listings}</strong>
          </div>
        </div>
      )}

      {analytics?.topNeighbourhoods?.length > 0 && (
        <div className="card">
          <h2>Top areas</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Listings</th>
                <th>Avg price</th>
              </tr>
            </thead>
            <tbody>
              {analytics.topNeighbourhoods.map((r) => (
                <tr key={r.name}>
                  <td>{r.name}</td>
                  <td>{r.count}</td>
                  <td>{formatNightPrice(r.avgPrice, 'INR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="card">
        <h2>Users</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Role</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>
                  {u.role === 'admin' ? (
                    <button type="button" className="btn btn--ghost small" onClick={() => setRole(u._id, 'user')}>
                      Demote
                    </button>
                  ) : (
                    <button type="button" className="btn btn--primary small" onClick={() => setRole(u._id, 'admin')}>
                      Make admin
                    </button>
                  )}
                  <button type="button" className="btn btn--danger small" style={{ marginLeft: '0.5rem' }} onClick={() => deleteUser(u._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>Listings</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Host</th>
              <th>Price</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {listings.map((l) => (
              <tr key={l._id}>
                <td>{l.title}</td>
                <td>{l.host?.email || 'N/A'}</td>
                <td>{formatNightPrice(l.price, l.currency)}</td>
                <td>
                  <button type="button" className="btn btn--danger small" onClick={() => deleteListing(l._id)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
