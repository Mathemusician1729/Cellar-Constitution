import React, { useEffect, useState } from 'react'
import axios from 'axios'

const API = 'http://localhost:8080/accounts'
const ROLES = ['Staff', 'Volunteer', 'Admin']
const FILTERS = [
  { key: 'All', label: 'All' },
  { key: 'Staff', label: 'Staff' },
  { key: 'Admin', label: 'Administrator' },
  { key: 'Volunteer', label: 'Volunteer' },
]
const emptyForm = { name: '', email: '', phone_number: '', address: '', role: '' }

const StaffAccounts = () => {
  const [people, setPeople] = useState([])
  const [filter, setFilter] = useState('All')
  const [form, setForm] = useState(emptyForm)   // create form
  const [editing, setEditing] = useState(null)  // person open in the edit form

  const loadPeople = async () => {
    try {
      const res = await axios.get(API)
      setPeople(res.data)
    } catch (err) {
      console.log(err)
    }
  }

  useEffect(() => { loadPeople() }, [])

  const shown = filter === 'All' ? people : people.filter((p) => p.role === filter)
  const adminCount = people.filter((person) => person.role === 'Admin').length

  // role buttons
  const changeRole = async (person, role) => {
    if (person.role === role) return
    if (person.role === 'Admin' && adminCount === 1 && role !== 'Admin') {
      alert('There must be at least 1 administrator in your system')
      return
    }

    if (!window.confirm(`Change ${person.name} from ${person.role} to ${role}?`)) return
    try {
      await axios.put(`${API}/${person.internal_id}/role`, { role })
      loadPeople()
    } catch (err) {
      alert(err.response?.data?.error || 'Could not change role')
    }
  }

  // create form
  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.role) {
      alert('Name, email and role are required')
      return
    }
    try {
      await axios.post(API, form)
      setForm(emptyForm)
      loadPeople()
    } catch (err) {
      alert(err.response?.data?.error || 'Could not create account')
    }
  }

  // edit form
  const handleSaveEdit = async (e) => {
    e.preventDefault()
    try {
      await axios.put(`${API}/${editing.internal_id}`, editing)
      setEditing(null)
      loadPeople()
    } catch (err) {
      alert(err.response?.data?.error || 'Could not save changes')
    }
  }

  const roleLabel = (r) => (r === 'Admin' ? 'Administrator' : r)

  return (
    <div>
      <title>Staff Accounts | Cellar Constitution</title>
      <h1>Staff Accounts</h1>
      <p>Add staff, or promote and demote between Volunteer, Staff and Administrator.</p>

      {/* filter buttons */}
      <div>
        {FILTERS.map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)} disabled={filter === f.key}>
            {f.label}
          </button>
        ))}
      </div>

      {/* accounts table */}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {shown.map((p) => (
            <tr key={p.internal_id}>
              <td>{p.name}</td>
              <td>{p.email}</td>
              <td>
                {ROLES.map((role) => {
                  const isLastAdmin = p.role === 'Admin' && adminCount === 1 && role !== 'Admin'
                  return (
                    <button
                      key={role}
                      type="button"
                      disabled={isLastAdmin}
                      onClick={() => changeRole(p, role)}
                      style={{
                        background: p.role === role ? '#d9f2d9' : '#e5e7eb',
                        color: p.role === role ? '#166534' : '#374151',
                        border: `1px solid ${p.role === role ? '#86c98b' : '#9ca3af'}`,
                        borderRadius: 6,
                        fontWeight: p.role === role ? 'bold' : 'normal',
                        marginRight: 4,
                        cursor: isLastAdmin ? 'not-allowed' : 'pointer',
                        opacity: isLastAdmin ? 0.5 : 1,
                      }}
                    >
                      {roleLabel(role)}
                    </button>
                  )
                })}
              </td>
              <td>
                <button type="button" onClick={() => setEditing({ ...p, phone_number: p.phone_number ?? '', address: p.address ?? '' })}>
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {shown.length === 0 && <p>No accounts in this group.</p>}

      {/* edit details */}
      {editing && (
        <form onSubmit={handleSaveEdit}>
          <h2>Edit {editing.name}</h2>
          <label>
            Name
            <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
          </label>
          <label>
            Email
            <input type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
          </label>
          <label>
            Phone
            <input value={editing.phone_number} onChange={(e) => setEditing({ ...editing, phone_number: e.target.value })} />
          </label>
          <label>
            Address
            <input value={editing.address} onChange={(e) => setEditing({ ...editing, address: e.target.value })} />
          </label>
          <button type="button" onClick={() => setEditing(null)}>Cancel</button>
          <button type="submit">Save changes</button>
        </form>
      )}

      {/* create account */}
      <form onSubmit={handleCreate}>
        <h2>Create a staff account</h2>
        <label>
          Name
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label>
          Email
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label>
          Phone
          <input value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} />
        </label>
        <label>
          Address
          <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </label>
        <label>
          Role
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="">Select role</option>
            {ROLES.map((r) => (<option key={r} value={r}>{roleLabel(r)}</option>))}
          </select>
        </label>
        <button type="submit">Create account</button>
      </form>
    </div>
  )
}

export default StaffAccounts