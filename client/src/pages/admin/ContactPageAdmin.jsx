import React, {useEffect, useState} from 'react';
import axios from 'axios'

const API = 'http://localhost:8080/external-contacts'
const TYPES = ['Donor', 'Supplier', 'Household', 'Organization']

const ContactPageAdmin = () => {
  const [contacts, setContacts] = useState([]) // all rows in contacts
  const [typeFilter, setTypeFilter] = useState('') // filter by type of contact
  const [preferenceFilter, setPreferenceFilter] = useState('') // filters by email pref
  const [search, setSearch] = useState('') // text that appears in search box
  const [checked, setChecked] = useState([]) // to set checkboxes for deletion
  const [editing, setEditing] = useState(null) // open contact in edit form

  const loadContacts = async () => {
    try {
      const res = await axios.get(API)
      setContacts(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      console.log(err)
    }
  }

  useEffect(() => {loadContacts()}, [])

  // search by type or preference filter
  const filtered =  contacts.filter((c) => {
    const text = search.toLowerCase()
    const matchesSearch = !text || [c.name, c.email].some((v) => (v || '').toLowerCase().includes(text)) // if matches search
    const matchesType = !typeFilter || c.type === typeFilter

    const subscribed = !c.email_opt_out // check if subscribed
    const matchesPref = !preferenceFilter || (preferenceFilter === 'subscribed' && subscribed) || (preferenceFilter === 'unsubscribed' && !subscribed)
    return matchesPref && matchesSearch && matchesType
  })

  // handle 
  const toggleChecked = (id) => {
    setChecked(checked.includes(id) ? checked.filter((x) => x !== id) : [...checked, id]) 
  }

  // 
  const allShownChecked = filtered.length > 0 && filtered.every((c) => checked.includes(c.external_id))

  const toggleAllShown = () => {
    const shownIds = filtered.map((c) => c.external_id)
    setChecked(allShownChecked ? checked.filter((id) => !shownIds.includes(id)) : [...new Set([...checked, ...shownIds])])
  }

  // toggle email preference to change
  const togglePreference = async (c) => {
    try {
      await axios.put(`${API}/${c.external_id}/email-pref`, { email_opt_out: c.email_opt_out ? 0 : 1 })
      loadContacts()
    } catch (err) {
      alert(err.response?.data?.error || 'Could not update preference')
    }
  }

  // delete all ticked contacts
  const deleteSelected = async () => {
    if (checked.length === 0) return
    if (!window.confirm(`Delete ${checked.length} contact(s)? This cannot be undone.`)) return

    const results = await Promise.allSettled(checked.map((id) => axios.delete(`${API}/${id}`)))
    const failed = results
      .map((r, i) => (r.status === 'rejected' ? checked[i] : null))
      .filter(Boolean)

    if (failed.length > 0) {
      const names = failed.map((id) => contacts.find((c) => c.external_id === id)?.name).join(', ')
      alert(`Could not delete: ${names}. They may still have linked donations or members.`)
    }
    setChecked(failed) // keep the contacts that failed ticked
    loadContacts()
  }

  // edit contact form
  const openEdit = (c) => {
    setEditing({...c, email: c.email ?? '', phone_number: c.phone_number ?? '', address: c.address ?? '', household_size: c.household_size ?? 1,
    })
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setEditing((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!editing.name| !editing.email) {
      alert('Name and email are required')
      return
    }
    try {
      await axios.put(`${API}/${editing.external_id}`, editing)
      setEditing(null)
      loadContacts()
    } catch (err) {
      alert(err.response?.data?.error || 'Could not save contact')
    }
  }

  // frontend display
  return (
    <div>
      <title>Contacts & Email Preferences | Cellar Constitution</title>
      <h1>Contacts & Email Preferences</h1>
      <p>Edit or delete contact records and manage who receives mass emails.</p>

      {/* search and filters */}
      <div>
        <input
          placeholder="Search contacts..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">All types</option>
          {TYPES.map((t) => (<option key={t} value={t}>{t}</option>))}
        </select>
        <select value={preferenceFilter} onChange={(e) => setPreferenceFilter(e.target.value)}>
          <option value="">All preferences</option>
          <option value="subscribed">Subscribed</option>
          <option value="unsubscribed">Unsubscribed</option>
        </select>
      </div>

      {/* contact list */}
      <table>
        <thead>
          <tr>
            <th>
              <label style={{display: "flex", alignItems: "center"}}>Delete All</label><input type="checkbox" checked={allShownChecked} onChange={toggleAllShown} />
            </th>
            <th>Name</th>
            <th>Email</th>
            <th>Type</th>
            <th>Email Preference</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((c) => (
            <tr key={c.external_id}>
              <td>
                <input
                  type="checkbox"
                  checked={checked.includes(c.external_id)}
                  onChange={() => toggleChecked(c.external_id)}
                />
              </td>
              <td>{c.name || '-'}</td>
              <td>{c.email || '-'}</td>
              <td>{c.type}</td>
              <td>
                <button 
                  type="button" 
                  onClick={() => togglePreference(c)} 
                  title="Click to change"
                  style = {{
                    background: c.email_opt_out ? '#e5e7eb' : '#d9f2d9',
                    color: c.email_opt_out ? '#374151' : '#166534',
                    border: `1px solid ${c.email_opt_out ? '#9ca3af' : '#86c98b'}`,
                    borderRadius: 12,
                    padding: '2px 12px',
                    cursor: 'pointer',
                  }}>
                  {c.email_opt_out ? 'Unsubscribed' : 'Subscribed'}
                </button>
              </td>
              <td>
                <button type="button" onClick={() => openEdit(c)}>Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {filtered.length === 0 && <p>No contacts match.</p>}

      <button type="button" onClick={deleteSelected} disabled={checked.length === 0}>
        Delete selected ({checked.length})
      </button>

      {/* edit form */}
      {editing && (
        <form onSubmit={handleSave}>
          <h2>Edit {editing.name || 'contact'}</h2>
          <p>{editing.type}</p>

          <label>
            Name
            <input name="name" value={editing.name} onChange={handleChange} />
          </label>
          <label>
            Email
            <input name="email" type="email" value={editing.email} onChange={handleChange} />
          </label>
          <label>
            Phone
            <input name="phone_number" value={editing.phone_number} onChange={handleChange} />
          </label>
          <label>
            Address
            <input name="address" value={editing.address} onChange={handleChange} />
          </label>
          <label>
            <input
              type="checkbox"
              checked={!editing.email_opt_out}
              onChange={(e) => setEditing({ ...editing, email_opt_out: e.target.checked ? 0 : 1 })}
            />
            Subscribed to emails
          </label>

          <div>
            <button type="button" onClick={() => setEditing(null)}>Cancel</button>
            <button type="submit">Save changes</button>
          </div>
        </form>
      )}
    </div>
  )

}
export default ContactPageAdmin
