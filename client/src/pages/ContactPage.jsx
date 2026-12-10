import React, {useEffect, useState} from 'react';
import axios from 'axios'

const API = 'http://localhost:8080/external-contacts'
const TYPES = ['Donor', 'Supplier', 'Household', 'Organization']
const emptyContact = { external_id: null, name: '', type: 'Donor', email: '', phone_number: '', address: '', email_opt_out: 0, household_size: 0 }

const ContactPage = () => {
    const [contacts, setContacts] = useState([]) // all rows in contacts
    const [filter, setFilter] = useState('All') // current type of contact
    const [search, setSearch] = useState('') // text that appears in search box
    const [selected, setSelected] = useState(null)

    const loadContacts = async () => { // 
      try {
        const res = await axios.get(API)
        setContacts(res.data)
      } catch (err) {
        console.log(err)
      }
    }

    useEffect(() => {loadContacts()}, [])

    // rows that pass the 'filter' selected
    const filtered =  contacts.filter((c) => {
      const matchSelectedTypes = filter === 'All' || c.type === filter
      const text = search.toLowerCase()
      const matchesSearch =
            !text || [c.name, c.email, c.phone_number].some((v) => (v || '').toLowerCase().includes(text))
      return matchSelectedTypes && matchesSearch
    })

    const openContact = (c) => {
        setSelected({ ...c, email: c.email ?? '', phone_number: c.phone_number ?? '', address: c.address ?? '' })
    }

    const handleChange = (e) => {
        setSelected({ ...selected, [e.target.name]: e.target.value })
    }

    const handleSave = async (e) => {
        e.preventDefault()
        if (!selected.name.trim() || !selected.email.trim()) {
            alert('Name and email are required')
            return
        }
        try {
            if (selected.external_id) {
                await axios.put(`${API}/${selected.external_id}`, selected)
            } else {
                await axios.post(API, selected)
            }
            setSelected(null)
            loadContacts()
        } catch (err) {
            console.log(err)
            alert(err.response?.data?.error || err.response?.data?.sqlMessage || 'Could not save contact')
        }
    }

    const handleDelete = async () => {
        if (!selected?.external_id) return
        if (!window.confirm(`Delete ${selected.name}?`)) return

        try {
            await axios.delete(`${API}/${selected.external_id}`)
            setSelected(null)
            await loadContacts()
        } catch (err) {
            console.log(err)
            alert(err.response?.data?.error || err.response?.data?.sqlMessage || 'Could not delete contact')
        }
    }

  return (
    <div>
      <title>Contacts | Cellar Constitution</title>
      <h1>Contacts</h1>
      <p>Donors, Suppliers, Households, Organizations</p>
      <button onClick={() => setSelected({ ...emptyContact })}>+Add contact</button>

      {/* filter buttons for contactTypes*/}
      <div>
        {['All', ...TYPES].map((t) => (
          <button key={t} onClick={() => setFilter(t)} disabled={filter === t}>{t}</button>
        ))}
      </div>

      <input
        placeholder="Search contacts..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div>{filtered.length} contacts</div>

      {/* contact list */}
      <table>
        <thead>
            <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                {filter === 'Household' && <th>Household size</th>}
            </tr>
        </thead>
        <tbody>
          {filtered.map((c) => (
            <tr
              key={c.email}
              onClick={() => openContact(c)}
              style={{
                  cursor: 'pointer',
                  background: selected && selected.email === c.email ? '#c5e4ff' : undefined,
              }}
            >
              <td>{c.name || '-'}</td>
              <td>{c.type}</td>
              <td>{c.email}</td>
              <td>{c.phone_number}</td>
              <td>{c.address}</td>
              {filter === 'Household' && <td>{c.household_size ?? '-'}</td>}
            </tr>
          ))}
        </tbody>
      </table>

      {/* add contact form */}
      {selected && (
          <form onSubmit={handleSave}>
              <h2>{selected.contact_id ? selected.name || 'Edit contact' : 'New contact'}</h2>
              <p> {selected.type} - {selected.email_opt_out ? 'unsubscribed' : 'subscribed'} </p>

              { /* name */}
              <label>
                Name
                <input name="name" placeholder={`${selected.type} Name`} value={selected.name} onChange={handleChange} />
              </label>

              { /* contact type (donor, supplier, etc.) */}
              <label>
                Type
                <select name="type" value={selected.type} onChange={handleChange} required>
                    {TYPES.map((t) => (<option key={t} value={t}>{t}</option>))}
                </select>
              </label>

              {selected.type === 'Household' && (
                <label>
                  Household size
                  <input
                    name="household_size"
                    type="number"
                    min="1"
                    step="1"
                    value={selected.household_size}
                    onChange={handleChange}
                    required
                  />
                </label>
              )}

              { /* email */}
              <label>
                Email
                <input name="email" placeholder="example@domain.com" type="email" value={selected.email} onChange={handleChange} />
              </label>

              {/* phone number*/}
              <label>
                Phone
                <input name="phone_number" placeholder="ddd-ddd-dddd" value={selected.phone_number} onChange={handleChange} />
              </label>

              {/* address */}
              <label>
                Address
                <input name="address" placeholder="123 Maple Street" value={selected.address} onChange={handleChange} />
              </label>

              {/*email opt-out option */}
              <label>
                <input
                  type="checkbox"
                  checked={!selected.email_opt_out}
                  onChange={(e) => setSelected({ ...selected, email_opt_out: e.target.checked ? 0 : 1 })}
                />
                Subscribe to emails?
              </label>

              <div>
                <button type="button" onClick={() => setSelected(null)}>Cancel</button>
                <button type="submit">Save changes</button>
                {selected.external_id && ( // open delete button only on an existing entry (if it has a external_id)
                  <button type="button" onClick={handleDelete}>Delete</button>
                )}
              </div>
          </form>
      )}
    </div>
  ) 
}

export default ContactPage
