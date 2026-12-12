import React, { useEffect, useState } from 'react'
import axios from 'axios'

const API = 'http://localhost:8080'
const emptyForm = { internal_id: null, name: '', email: '', phone_number: '', address: '', supervisor_id: '', hours_worked: 0 }

const Volunteers = () => {
  const [volunteers, setVolunteers] = useState([])
  const [staff, setStaff] = useState([])           
  const [search, setSearch] = useState('')
  const [supervisorFilter, setSupervisorFilter] = useState('')
  const [sortDir, setSortDir] = useState(null) 
  const [form, setForm] = useState(emptyForm)      

  // retrieve volunteers from backend
  const loadVolunteers = async () => {
    try {
      const res = await axios.get(`${API}/volunteer`)
      setVolunteers(res.data)
    } catch (err) {
      console.log(err)
    }
  }

  // retrieve staff/supervisors from backend
  const loadStaff = async () => {
    try {
      const res = await axios.get(`${API}/staff`)
      setStaff(res.data)
    } catch (err) {
      console.log(err)
    }
  }

  useEffect(() => {
    loadVolunteers()
    loadStaff()
  }, [])

  // search + supervisor filter, then additional sort by hours
  const shown = volunteers.filter((v) => {
    const text = search.toLowerCase()
    const matchesSearch = !text || (v.name || '').toLowerCase().includes(text)
    const matchesSupervisor = !supervisorFilter || String(v.supervisor_id) === supervisorFilter
    return matchesSearch && matchesSupervisor
  }).sort((a, b) => {
    if (sortDir === 'asc') return a.hours_worked - b.hours_worked
    if (sortDir === 'desc') return b.hours_worked - a.hours_worked
    return 0
})

// handles display of arrows when toggling hours sort (asc/desc)
  const toggleSort = () => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
  const sortArrow = sortDir === 'asc' ? ' asc.' : sortDir === 'desc' ? ' desc.' : '' 

  const isEditing = !!form.internal_id // flags if a volunteer entry exists (for editing hours, only on existing entries)
 
  const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value })
  }

  const startEdit = (v) => {
    setForm({
      internal_id: v.internal_id,
      name: v.name ?? '',
      email: v.email ?? '',
      phone_number: v.phone_number ?? '',
      address: v.address ?? '',
      supervisor_id: String(v.supervisor_id),
      hours_worked: v.hours_worked,
    })
  }

  const cancelEdit = () => setForm(emptyForm)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) {
      alert('Name and email are required')
      return
    }
    if (isEditing && !form.supervisor_id) {
      alert('Choose a supervisor')
      return
    }

    const payload = {
      ...form,
      ...(form.supervisor_id ? { supervisor_id: Number(form.supervisor_id) } : {}),
      hours_worked: Number(form.hours_worked),
    }

    try {
      if (isEditing) {
        await axios.put(`${API}/volunteer/${form.internal_id}`, payload)
      } else {
        await axios.post(`${API}/volunteer`, payload)
      }
      setForm(emptyForm)
      loadVolunteers()
    } catch (err) {
        console.log(err)
        alert(err.response?.data?.error || err.response?.data?.sqlMessage || 'Could not save volunteer')
    }
  }

  const handleDelete = async (v) => {
    if (!window.confirm(`Delete ${v.name}? This also removes their shift sign-ups.`)) return
    try {
      await axios.delete(`${API}/volunteer/${v.internal_id}`)
      if (form.internal_id === v.internal_id) setForm(emptyForm)
      loadVolunteers()
    } catch (err) {
        console.log(err)
        alert(err.response?.data?.error || err.response?.data?.sqlMessage || 'Could not delete volunteer')
    }
  }

  return (
    <div>
      <title>Volunteers | Cellar Constitution</title>
      <h1>Volunteers</h1>
      <p>{volunteers.length} volunteers</p>

      {/* search and supervisor filter */}
      <div>
        <input
          placeholder="Search volunteers by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={supervisorFilter} onChange={(e) => setSupervisorFilter(e.target.value)}>
          <option value="">Any supervisor</option>
          {staff.map((s) => (
              <option key={s.internal_id} value={String(s.internal_id)}>{s.name}</option>
          ))}
        </select>
      </div>

      {/* volunteer list */}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Supervisor</th>
            <th onClick={toggleSort} style={{ cursor: 'pointer' }}>Hours{sortArrow}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {shown.map((v) => (
            <tr
              key={v.internal_id}
              style={{ background: form.internal_id === v.internal_id ? '#c5e4ff' : undefined }}
          >
              <td>{v.name || '-'}</td>
              <td>{v.email}</td>
              <td>{v.phone_number || '-'}</td>
              <td>{v.supervisor_name || '-'}</td>
              <td>{v.hours_worked}</td>
              <td>
                <button type="button" onClick={() => startEdit(v)}>Edit</button>
                <button type="button" onClick={() => handleDelete(v)}>Delete</button>
              </td>
            </tr>
          ))}
          </tbody>
      </table>
      {shown.length === 0 && <p>No volunteers match.</p>}

      {/* add / edit volunteer form */}
      <form onSubmit={handleSubmit}>
        <h2>{isEditing ? `Edit ${form.name || 'volunteer'}` : 'Add volunteer'}</h2>

        <label>
          Name
          <input name="name" placeholder='e.g. John Doe' value={form.name} onChange={handleChange} />
        </label>

        <label>
          Email
          <input name="email" placeholder='example@domain.com' type="email" value={form.email} onChange={handleChange} readOnly={isEditing} />
        </label>

        <label>
          Phone
          <input name="phone_number" placeholder="ddd-ddd-dddd" value={form.phone_number} onChange={handleChange} />
        </label>

        <label>
          Address
          <input name="address" placeholder="123 Maple Street" value={form.address} onChange={handleChange} />
        </label>

        <label>
          Supervisor
          <select name="supervisor_id" value={form.supervisor_id} onChange={handleChange}>
            <option value="">Select supervisor</option>
            {staff.map((s) => (
              <option key={s.internal_id} value={String(s.internal_id)}>{s.name}</option>
            ))}
          </select>
        </label>

        {/* only edit hours on an existing contact, new volunteers always start at 0*/}
        {isEditing && (
          <label>
            Hours worked
            <input name="hours_worked" type="number" min="0" step="1" value={form.hours_worked} onChange={handleChange} />
          </label>
        )}

          <div>
            {isEditing && <button type="button" onClick={cancelEdit}>Cancel</button>}
            <button type="submit">{isEditing ? 'Save changes' : 'Add volunteer'}</button>
          </div>
      </form>
    </div>
  )
}

export default Volunteers