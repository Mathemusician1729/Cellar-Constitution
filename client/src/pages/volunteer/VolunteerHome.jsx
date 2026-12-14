import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { getUserId } from '../../auth'

const API = 'http://localhost:8080'

// get current time
const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-CA', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

const todayKey = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const VolunteerHome = () => {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const id = getUserId()
    if (!id) {
      setError('No volunteer is logged in.')
      return
    }
    axios.get(`${API}/dashboard/volunteer/${encodeURIComponent(id)}`)
      .then((res) => setData(res.data))
      .catch((err) => {
        console.log(err)
        setError(err.response?.data?.error || 'Could not load dashboard')
      })
  }, [])

  if (error) return <p>{error}</p>
  if (!data) return <p>Loading...</p>

  const { nextShift, upcomingShifts, supervisor } = data
  const today = todayKey()
  const month = new Date().toLocaleString('en-CA', { month: 'short' })
  
  const cards = [
    { label: `Hours worked (${month})`, value: data.hoursThisMonth, note: `(${data.totalHours} total)` },
    { label: 'Shifts today', value: data.shiftsToday, note: '' },
    { label: 'Shifts completed', value: data.shiftsCompleted, note: '' },
  ]

  return (
    <div className="dash">
      <title>My Dashboard | Cellar Constitution</title>

      {/* header */}
      <div className="dash-header">
        <div>
          <div className="dash-role">Volunteer</div>
          <h1>Welcome, {data.name}</h1>
        </div>
        <div className="dash-actions">
          <Link to="/volunteer/calendar" className="btn btn-primary">Find a shift</Link>
        </div>
      </div>

      {/* kpi cards and next shift card */}
      <div className="stat-row">
        {/* kpi cards */}
        {cards.map((card) => {
          const value = card.value === null || card.value === undefined || card.value === "" ? 0 : Number(card.value)

          return (
            <div className="card stat-card" key={card.label}>
              <div className="stat-label">
                <strong>{card.label}: </strong>
                <span className="stat-value">
                  {Number.isNaN(value) ? 0 : value}
                </span>

                {card.note && (
                  <span className="stat-note"> {card.note}</span>
                )}
              </div>
            </div>
          )
        })}
    
        <div className="card stat-card">
          <div className="stat-label">
            <strong>Next Shift: </strong>
            <span className='stat-value'>
              {nextShift ? nextShift === today ? 'Today' : formatDate(nextShift.date) : 'None scheduled'}
            </span>
          </div>

          {nextShift && (
            <div>
              {nextShift.start_time} - {nextShift.end_time} : {nextShift.role}
            </div>
          )}
          <Link to="/volunteer/calendar" className="panel-link">
            See calendar
          </Link>
        </div>
      </div>

      {/* two panels */}
      <div className="panel-row">
        <div className="card panel">
          <div className="panel-header">
            <h2>Upcoming shifts</h2>
            <Link to="/volunteer/calendar" className="panel-link">View Calendar</Link>
          </div>

          {upcomingShifts.length === 0 ? (
            <p>You have no upcoming shifts. <Link to="/volunteer/calendar">Find one</Link></p>
          ) : (
            <table className="shift-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Role</th>
                  <th>Location</th>
                  <th>Manager</th>
                </tr>
              </thead>
              <tbody>
                {upcomingShifts.map((s) => (
                  <tr
                    key={`${s.date}-${s.start_time}-${s.role}-${s.location}`}
                    style={{ fontWeight: s.date === today ? 'bold' : undefined }}
                  >
                    <td>{s.date === today ? 'Today' : formatDate(s.date)}</td>
                    <td>{s.start_time} - {s.end_time}</td>
                    <td>{s.role}</td>
                    <td>{s.location}</td>
                    <td>{s.manager || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card panel">
          <div className="panel-header">
            <h2>My supervisor</h2>
          </div>
          <p><strong>{supervisor.name}</strong></p>
          {supervisor.email && (
            <p>Email: <a href={`mailto:${supervisor.email}`}>{supervisor.email}</a></p>
          )}
          {supervisor.phone && (
            <p>Phone: <a href={`tel:${supervisor.phone}`}>{supervisor.phone}</a></p>
          )}
          <p>Contact your supervisor if you can't make a shift.</p>
        </div>
      </div>
    </div>
  )
}

export default VolunteerHome