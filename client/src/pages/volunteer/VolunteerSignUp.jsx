import React, { useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'

const API = 'http://localhost:8080'

const VolunteerSignup = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone_number: '', address: '' })
  const [saving, setSaving] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await axios.post(`${API}/volunteer`, form)
      alert('You can now log in as a volunteer')
      navigate('/login/volunteer')
    } catch (err) {
      console.log(err)
      alert(err.response?.data?.error || 'Could not sign up')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <title>Volunteer Sign Up | Cellar Constitution</title>
      <h1>Sign up to volunteer</h1>

      <form onSubmit={handleSubmit}>
        <label>Name<input name="name" value={form.name} onChange={handleChange} required /></label>
        <label>Email* <input name="email" type="email" value={form.email} onChange={handleChange} required /></label>
        <label>Phone<input name="phone_number" placeholder="ddd-ddd-dddd" value={form.phone_number} onChange={handleChange} required/></label>
        <label>Address<input name="address" value={form.address} onChange={handleChange} required/></label>
        <button type="submit" disabled={saving}>{saving ? 'Signing up...' : 'Sign up'}</button>
      </form>

      <Link to="/">Back to home</Link>
    </div>
  )
}

export default VolunteerSignup