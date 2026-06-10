import React, { useState, useEffect } from 'react';
import { userAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import './Admin.css';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    userAPI.getAll({ search: search || undefined, limit: 50 })
      .then(res => setUsers(res.data.users))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search]);

  const toggleRole = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Change ${user.name}'s role to ${newRole}?`)) return;
    try {
      await userAPI.update(user._id, { role: newRole });
      toast.success('Role updated');
      load();
    } catch { toast.error('Update failed'); }
  };

  const toggleActive = async (user) => {
    const action = user.isActive ? 'deactivate' : 'activate';
    if (!window.confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} ${user.name}?`)) return;
    try {
      await userAPI.update(user._id, { isActive: !user.isActive });
      toast.success(`User ${action}d`);
      load();
    } catch { toast.error('Update failed'); }
  };

  return (
    <div className="page-container">
      <div className="admin-page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">{users.length} users</p>
        </div>
      </div>

      <div className="admin-toolbar">
        <input placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 300 }} />
      </div>

      {loading ? <div className="loading-inline"><div className="spinner" /></div> : (
        <div className="admin-table-wrap card">
          <table className="admin-table">
            <thead>
              <tr><th>User</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user._id}>
                  <td>
                    <div className="table-user">
                      <div className="table-avatar">{user.name[0].toUpperCase()}</div>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: 14 }}>{user.name}</p>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td><span className={`badge badge-${user.role}`}>{user.role}</span></td>
                  <td>
                    <span className={`badge ${user.isActive ? 'badge-delivered' : 'badge-cancelled'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-secondary btn-sm" onClick={() => toggleRole(user)}>
                        {user.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                      </button>
                      <button className={`btn btn-sm ${user.isActive ? 'btn-danger' : 'btn-success'}`} onClick={() => toggleActive(user)}>
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
