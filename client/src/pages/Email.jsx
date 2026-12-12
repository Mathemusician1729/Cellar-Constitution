import React, { useEffect, useState } from 'react'
import axios from 'axios'

const API = 'http://localhost:8080'

// map label in frontend to recipient type from backend
const GROUPS = [
  { key: 'Volunteer', label: 'Volunteers' },
  { key: 'Donor', label: 'Donors' },
  { key: 'Supplier', label: 'Suppliers' },
  { key: 'Organization', label: 'Organizations' },
  { key: 'Household', label: 'Households' },
]

const Email = () => {
  const [people, setPeople] = useState([])  // everyone who can be emailed
  const [groups, setGroups] = useState([]) // recipient groups
  const [extra, setExtra] = useState([])  // emails that are added one at a time from search (individual emailing)
  const [search, setSearch] = useState('')  // text in the search box
  const [subject, setSubject] = useState('') // email subject
  const [message, setMessage] = useState('') // email message
  const [sending, setSending] = useState(false) // email sent?

  useEffect(() => {
    axios.get(`${API}/email/recipients`)
      .then((res) => setPeople(res.data))
      .catch((err) => console.log(err))
  }, [])

  const selectedEmails = [...new Set(
    people
      .filter((p) => groups.includes(p.recipient_group) || extra.includes(p.email))
      .map((p) => p.email)
  )]

  const toggleGroup = (key) => {
    setGroups(groups.includes(key) ? groups.filter((g) => g !== key) : [...groups, key])
  }

  const text = search.trim().toLowerCase()
  const matches = text
    ? people
        .filter((p) => !selectedEmails.includes(p.email))
        .filter((p) => [p.name, p.email].some((v) => (v || '').toLowerCase().includes(text)))
        .slice(0, 8)
    : []

  const addPerson = (email) => {
    setExtra([...extra, email])
    setSearch('')
  }

  const removePerson = (email) => setExtra(extra.filter((e) => e !== email))

  const handleSend = async (e) => {
    e.preventDefault()
    if (selectedEmails.length === 0) return alert('Choose at least one recipient')
    if (!subject.trim() || !message.trim()) return alert('Subject and message are required')
    if (!window.confirm(`Send this email to ${selectedEmails.length} recipient(s)?`)) return

    setSending(true)
    try {
      const res = await axios.post(`${API}/email/send`, {
        subject,
        message,
        recipients: selectedEmails,
      })
      alert(res.data.message)
      if (res.data.previewUrl) window.open(res.data.previewUrl, '_blank')
        setSubject('')
        setMessage('')
        setGroups([])
        setExtra([])
    } catch (err) {
        console.log(err)
        alert(err.response?.data?.error || 'Could not send email')
    } finally {
      setSending(false)
    }
  }

  return (
    <div>
      <title>Email | Cellar Constitution</title>
      <h1>Email</h1>
      <p>Select the recipients to email and send it.</p>

      {/* recipients panel */}
      <div>
        <h2>Recipients ({selectedEmails.length})</h2>

        {GROUPS.map((g) => (
          <div key={g.key}>
            <label>
              <input
                type="checkbox"
                checked={groups.includes(g.key)}
                onChange={() => toggleGroup(g.key)}
              />
              {g.label} ({people.filter((p) => p.recipient_group === g.key).length})
            </label>
          </div>
        ))}

        <label>
          Search by contact:
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name or email"
          />
        </label>

        {matches.map((p) => (
          <div key={p.email}>
            {p.name} ({p.email}){' '}
            <button type="button" onClick={() => addPerson(p.email)}>Add</button>
          </div>
        ))}

        {extra.length > 0 && (
          <div>
            <strong>Added individually:</strong>
            {extra.map((email) => (
              <div key={email}>
                {email}{' '}
                <button type="button" onClick={() => removePerson(email)}>Remove</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* compose email panel */}
      <form onSubmit={handleSend}>
        <label>
          Subject
          <input value={subject} onChange={(e) => setSubject(e.target.value)} />
        </label>
        <label>
          Message
          <textarea rows={10} value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
        <button type="submit" disabled={sending}>
          {sending ? 'Sending...' : 'Send email'}
        </button>
      </form>
    </div>
  )
}

export default Email