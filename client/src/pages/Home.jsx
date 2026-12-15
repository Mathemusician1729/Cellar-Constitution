import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { getRole } from '../auth'

const API = 'http://localhost:8080'

const Home = () => {
  const role = getRole()
  const month = new Date().toLocaleString('en-CA', { month: 'short' })

  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  // retrieve dashboard data
  useEffect(() => {
    axios.get(`${API}/dashboard/staff`)
      .then((res) => setData(res.data))
      .catch((err) => {
        console.log(err)
        setError('Could not load the dashboard. Is the backend running?')
      })
  }, [])

  if (error) return <p>{error}</p>
  if (!data) return <p>Loading...</p>

    const { stats, todaysShifts, expiringSoon } = data

  // convert money into currency value
  const money = stats.donationsTotal.toLocaleString('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  })

  // dashboard cards
  const cards = [
    {label: 'Shifts today', value: Number(stats.shiftsToday) || 0, note: ''},
    {label: 'Expiring in 7 days', value: Number(stats.expiringBatches) || 0, suffix: ' batches', note: ''},
    {label: "This month's donations", value: Number(stats.donationsTotal) || 0, prefix: '$', note: `+ ${Number(stats.itemDonations) || 0} item donations`},
    {label: `Volunteer hours (${month})`, value: Number(stats.volunteerHours) || 0, note: `across ${Number(stats.activeVolunteers) || 0} volunteers`},
  ]

  const daysText = (d) => (d === 0 ? ' today' : d === 1 ? ' in 1 day' : ` in ${d} days`)

    //console.log(expiringSoon)
  return (
    <div className="dash">
      <title>Dashboard | Cellar Constitution</title>

      {/* header row */}
      <div className="dash-header">
        <div>
          <h1>Dashboard</h1>
        </div>
        <div className="dash-actions">
          <Link to="/staff/calendar" className="btn btn-primary">Schedule Shift</Link>
          <br></br>
          <Link to="/staff/email" className="btn btn-outline">Send Email</Link>
          <br></br>
          <Link to="/staff/donations" className="btn btn-outline">Log Donation</Link>
          <br></br>
        </div>
      </div>

      {/* kpi cards */}
      <div className="kpi-row">
        {cards.map((card) => (
          <div className="card stat-card" key={card.label}>
            <div className="stat-label">
              <strong>{card.label}: </strong>

              <span className="stat-value">
                {card.prefix || ''}
                {Number(card.value).toLocaleString('en-CA', {maximumFractionDigits: 0,})}
                {card.suffix || ''}
              </span>

              {card.note && (
                <span className="stat-note"> {card.note}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* two panels */}
      <div className="panel-row">
        <div className="card panel">
          <div className="panel-header">
            <h2>Today's shifts</h2>
            <Link to="/staff/calendar" className="panel-link">View Calendar</Link>
          </div>

          {todaysShifts.length === 0 ? (<p>No shifts scheduled today.</p>) : (
            <table className="shift-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Role</th>
                  <th>Volunteers</th>
                  <th>Manager</th>
                </tr>
              </thead>
              <tbody>
                {todaysShifts.map((s) => (
                  <tr key={`${s.role}-${s.start_time}-${s.location}`}>
                    <td>{s.start_time} - {s.end_time}</td>
                    <td>{s.role}</td>
                    <td>{s.volunteers}</td>
                    <td>{s.manager || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* expiring items panel */}
        <div className="card panel">
          <div className="panel-header">
            <h2>Expiring Soon</h2>
            <Link to="/staff/inventory" className="panel-link">View Inventory</Link>
          </div>

          {expiringSoon.length === 0 ? (
            <p>Nothing expiring soon.</p>
          ) : (
            <ul className="expiring-list">
              {expiringSoon.map((item) => (
                <li key={item.batch_id}>
                  <div className="expiring-top">
                      <strong>{item.item_type_name}: </strong>
                      <strong>{item.expiration_date.slice(0,10)}</strong>
                  </div>
                  <div className="expiring-detail">
                    {item.storage || 'No storage set'} - qty: {item.quantity}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <Link to="/staff/deductions" className="btn btn-outline btn-wide">Log Deduction</Link>
        </div>
      </div>
    </div>
  )
}

export default Home
