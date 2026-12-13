import React, {useEffect, useState} from 'react';
import axios from 'axios'

const API = 'http://localhost:8080/external-contacts'
const TYPES = ['Donor', 'Supplier', 'Household', 'Organization']
const emptyContact = { external_id: null, name: '', type: 'Donor', email: '', phone_number: '', address: '', email_opt_out: 0, household_size: 0, main_contact_id: '' }

const ContactPage = () => {
  const [contacts, setContacts] = useState([]) // all rows in contacts
  const [filter, setFilter] = useState('All') // current type of contact
  const [search, setSearch] = useState('') // text that appears in search box
  const [selected, setSelected] = useState(null) // selected item
  const [members, setMembers] = useState([]) 
  const [newMember, setnewMember] = useState('')

  const loadContacts = async (id) => { // 
    try {
      const res = await axios.get(API)
      setContacts(res.data)
    } catch (err) {
      console.log(err)
    }
  }

  const loadMembers = async (id) => {
    try {
      const res = await axios.get(`${API}/${id}/members`)
      setMembers(res.data)
    } catch (err) {
      console.log(err)
    }
  }

  useEffect(() => {loadContacts()}, [])

  // rows that pass the 'filter' selected
  const filtered =  contacts.filter((c) => {
    const matchSelectedTypes = filter === 'All' || c.type === filter
    const text = search.toLowerCase()
    const matchesSearch = !text || [c.name, c.email, c.phone_number].some((v) => (v || '').toLowerCase().includes(text))
    return matchSelectedTypes && matchesSearch
  })

  const openContact = (c) => {
    setSelected({ ...c, email: c.email ?? '', phone_number: c.phone_number ?? '', address: c.address ?? '', main_contact_id: c.main_contact_id ?? '' })
    setMembers([])
    setnewMember('')
    if (c.type === 'Organization' || c.type === 'Household') loadMembers(c.external_id)
  }

  // Handle adding/removing org/hosuehold members
  // add member
  const addMember = async () => {
    if (!newMember) return 
    try {
      await axios.post(`${API}/${selected.external_id}/members`, { contact_id: Number(newMember) })
      setnewMember('')
      loadMembers(selected.external_id)
    } catch (err) {
      alert(err.response?.data?.error || 'Could not add member')
    }
  }

  // remove a member
  const removeMember = async (contactid) => {
    try {
      await axios.delete(`${API}/${selected.external_id}/members/${contactid}`)
      if (selected.main_contact_id === contactid) {
        setSelected((prev) => ({...prev, main_contact_id: ''}))
      }
      loadMembers(selected.external_id)
      loadContacts()
    } catch (err) {
      alert(err.response?.data?.error || 'Could not remove member')
    }    
  }

  const handleChange = (e) => {
    const {name, value} = e.target
    setSelected((previous) => ({ ...previous, [name]: value }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    let externalId = selected.external_id

    if (externalId) {
      await axios.put(`${API}/${externalId}`, selected)
    } else {
      const response = await axios.post(API, selected)
      externalId = response.data.externalId
    }

    if (selected.type === 'Organization' || selected.type === 'Household') {
      await axios.put(`${API}/${externalId}/main-contact`, {
        main_contact_id: selected.main_contact_id ? Number(selected.main_contact_id) : null,
      })
    }

    setSelected(null)
    await loadContacts()
  }


  // frontend display (HTML)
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
                <th>Main Contact</th>
                {filter === 'Household' && <th>Household Size</th>}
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
              <td>{c.main_contact_name || '-'}</td>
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

          {/* if the selected type is household, include household size box */}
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

          {/* if selected type is either a household or an organization include a main contact box to determine who is the main contact */}
          {(selected.type === 'Household' || selected.type === 'Organization') && (
            selected.external_id ? (
              <div>
                <h3>Members</h3>
                {members.length === 0 && <p>No members yet.</p>}
                {members.map((m) => (
                  <div key={m.external_id}>
                    {m.name} ({m.email}){' '}
                    <button type="button" onClick={() => removeMember(m.external_id)}>Remove</button>
                  </div>
                ))}

                {/* add a contact that isn't a member already*/}
                <select value={newMember} onChange={(e) => setnewMember(e.target.value)}>
                  <option value="">Add a member...</option>
                  {contacts
                    .filter((c) => !(c.type === 'Household' || c.type === 'Organization') && !members.some((m) => m.external_id === c.external_id))
                    .map((c) => (
                      <option key={c.external_id} value={c.external_id}>{c.name} ({c.email})</option>
                    ))}
                </select>
                <button type="button" onClick={addMember}>Add</button>

                <label>
                  Main Contact
                  <select name="main_contact_id" value={selected.main_contact_id} onChange={handleChange}>
                    <option value="">None</option>
                    {members.map((m) => (
                      <option key={m.external_id} value={m.external_id}>{m.name}</option>
                    ))}
                  </select>
                </label>
              </div>
            ) : (
              <p>Save this {selected.type.toLowerCase()} first, then you can add members and choose a main contact.</p>
            )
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
            <button type="button" onClick={() => { setSelected(null); setMembers([]) }}>Cancel</button>
            <button type="submit">Save changes</button>
          </div>
        </form>
      )}
    </div>
  ) 
}

export default ContactPage
