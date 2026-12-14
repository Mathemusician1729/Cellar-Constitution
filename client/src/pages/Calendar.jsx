import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import FullCalendar from '@fullcalendar/react'
import themePlugin from '@fullcalendar/react/themes/classic'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import interactionPlugin from '@fullcalendar/react/interaction'

import '@fullcalendar/react/skeleton.css'
import '@fullcalendar/react/themes/classic/theme.css'
import '@fullcalendar/react/themes/classic/palette.css'

const API = 'http://localhost:8080'

// variable to store features for an empty shift
const emptyShift = { date: '', start_time: '', location: '', end_time: '', role: '', volunteers: [], manager: ''}
const locations = ['Main Warehouse', 'Front Desk', 'Community Kitchen', 'Delivery Van'] // placeholder locations
const toEvent = (shift) => ({ // backend to frontend shifts
    id: `${shift.date}-${shift.start_time}-${shift.end_time}-${shift.location}-${shift.role}`,
    title: shift.role,
    start: `${shift.date}T${shift.start_time}:00`,
    end: `${shift.date}T${shift.end_time}:00`,
    extendedProps: {
        date: shift.date,
        location: shift.location,
        manager: shift.manager || '-',
        manager_id: shift.manager_id,
        volunteers: (shift.volunteers || []).map((v) => ({id: v.id, name: v.name})),
        start: shift.start_time,
        end: shift.end_time,
    },
})

const Calendar = () => {
    // use states
    const calendarRef = useRef(null)
    const [searchDate, setSearchDate] = useState('')
    const [events, setEvents] = useState([])
    const [addShift, setAddShift] = useState(emptyShift)
    const [showShift, setShowShift] = useState(false)
    const [selectShift, setSelectShift] = useState(null)
    const [staff, setStaff] = useState([])
    const [volunteers, setVolunteers] = useState([])
    const [editingShift, setEditingShift] = useState(null) 

    // load shifts from backend 
    const loadShifts = async () => {
        const res = await axios.get(`${API}/shifts`)
        setEvents(res.data.map(toEvent))
    }

    useEffect(() => {
        const loadCalendar = async () => {
            try {
                const [shiftResponse, staffResponse, volunteerResponse] = await Promise.all([
                    axios.get(`${API}/shifts`),
                    axios.get(`${API}/staff`),
                    axios.get(`${API}/volunteer`),
                ])

                setStaff(staffResponse.data)
                setVolunteers(volunteerResponse.data)
                setEvents(shiftResponse.data.map(toEvent))
            } catch (err) {
                console.error('Could not load calendar shifts:', err)
            }
        }

        loadCalendar()
    }, [])

    // handles calendar date searching
    const handleSearch = (e) => {
        e.preventDefault()
        if (!searchDate) return
        calendarRef.current.getApi().gotoDate(searchDate)
    }

    const handleChange = (e) => {
        setAddShift({ ...addShift, [e.target.name]: e.target.value })
    }

    // handles opening the calendar block to view more shift details
    const handleEventClick = (info) => {
        const p = info.event.extendedProps
        setSelectShift({
            role: info.event.title,
            date: p.date,
            start: p.start,
            end: p.end,
            location: p.location,
            manager: p.manager,
            manager_id: p.manager_id,
            volunteers: p.volunteers,
        })
    }

    // closes the add shift form and resets the addShift state
    const closeAddShift = () => {
        setShowShift(false)
        setAddShift(emptyShift)
    }

    // fill the form with the selected shift and open it in edit mode
    const startEdit = () => {
        setAddShift({
            date: selectShift.date,
            start_time: selectShift.start,
            end_time: selectShift.end,
            location: selectShift.location,
            role: selectShift.role,
            manager: selectShift.manager_id ? String(selectShift.manager_id) : '',
            volunteers: selectShift.volunteers.map((volunteer) => volunteer.id),
        })

        setEditingShift({
            role: selectShift.role,
            date: selectShift.date,
            start_time: selectShift.start,
            end_time: selectShift.end,
            location: selectShift.location,
        })

        setSelectShift(null)
        setShowShift(true)
    }

    // delete shift
    const handleDelete = async () => {
        if (!window.confirm(`Delete ${selectShift.role} shift @ ${selectShift.date} from ${selectShift.start} - ${selectShift.end}?`)) return
        try {
            await axios.delete(`${API}/shifts`, {
                data: {
                    role: selectShift.role,
                    date: selectShift.date,
                    start_time: selectShift.start,
                    end_time: selectShift.end,
                    location: selectShift.location,
                },
            })
            setSelectShift(null)
            await loadShifts()
        } catch (err) {
            console.error('Could not delete shift:', err)
            alert(err.response?.data?.error || 'Could not delete shift')
        }
    }

    // handles adding a shift to the calendar
    const handleAdd = async (e) => {
        e.preventDefault()

        // RESTRICTIONS
        // insert any conditional checks/restrictions here for adding anything 
        // not enough fields
        if (!addShift.date || !addShift.start_time || !addShift.end_time || !addShift.role || !addShift.manager) {
            alert('Fill required fields') 
            return
        }

        // if end time is put before start time 
        if (addShift.end_time <= addShift.start_time) {
            alert('End Time cannot be set before Start Time')
            return
        } 

        // restriction for having to select a location
        if (!addShift.location) {
            alert('Please select a location')
            return
        }

        const volunteerIds = [
            ...new Set(
                addShift.volunteers
                .map(Number)
                .filter((id) => Number.isInteger(id) && id > 0)
            ),
        ]

        try {
            const payload = {
                role: addShift.role,
                date: addShift.date,
                start_time: addShift.start_time,
                end_time: addShift.end_time,
                location: addShift.location,
                manager_id: addShift.manager ? Number(addShift.manager) : null,
                volunteer_ids: volunteerIds,
            }

            if (editingShift) {
                await axios.put(`${API}/shifts`, { ...payload, original: editingShift })
            } else {
                await axios.post(`${API}/shifts`, payload)
            }

            await loadShifts()
            closeAddShift()
        } catch (err) {
            console.error('Could not save shift:', err)
            alert(err.response?.data?.error || 'Could not save shift')
        }
    }

    // renders the block to include role, time, manager, and volunteers
    const renderEventContent = (info) => {
        const { start, end } = info.event.extendedProps
        return (
            <div>
                <strong>{info.event.title}</strong>
                <br />
                <i>{start}-{end}</i>
            </div>
        )
    }

    // frontend actual calendar display
    return (
        <div>
            <title>Calendar | Cellar Constitution</title>

            {/* Calendar Search */}
            <form className="cal-search" onSubmit={handleSearch}>
                <label>
                    Go to Date:{' '}
                    <input type="date" value={searchDate} onChange={(e) => setSearchDate(e.target.value)} />
                </label>
                <button type="submit">Go</button>
            </form>

            {/* Add Shift */}
            <button onClick={() => setShowShift(true)}>Add shift</button>
            
            {showShift && (
                <div onClick={closeAddShift}>
                    <div onClick={(e) => e.stopPropagation()}>
                        <form onSubmit={handleAdd}>
                            <label>
                                Shift Date
                                <input type="date" name="date" value={addShift.date} onChange={handleChange} />
                            </label>
                            <label>
                                Start Time
                                <input type="time" name="start_time" value={addShift.start_time} onChange={handleChange} />
                            </label>
                            <label>
                                End Time
                                <input type="time" name="end_time" value={addShift.end_time} onChange={handleChange} />
                            </label>
                            <label>
                                Location
                                <select name="location" value={addShift.location} onChange={handleChange}>
                                    <option value="">Select Location</option>
                                    {locations.map((loc) => (<option key={loc} value={loc}>{loc}</option>))}
                                </select>
                            </label>
                            <label>
                                Role
                                <input name="role" value={addShift.role} onChange={handleChange} />
                            </label>
                            <label>
                                Manager
                                <select name="manager" value={addShift.manager} onChange={handleChange}>
                                    <option value="">Select manager</option>
                                    {staff.map((person) => (
                                        <option key={person.internal_id} value={String(person.internal_id)}>
                                            {person.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                Volunteers ({addShift.volunteers.length})
                                <select value=""
                                    onChange={(e) => {
                                    const volunteerId = Number(e.target.value)
                                    if (!volunteerId) return
                                    setAddShift((previous) => ({
                                        ...previous,
                                        volunteers: previous.volunteers.includes(volunteerId)
                                        ? previous.volunteers
                                        : [...previous.volunteers, volunteerId]}))
                                }}
                                >
                                    <option value="">Select volunteer to add</option>

                                    {volunteers
                                    .filter((person) => !addShift.volunteers.includes(person.internal_id))
                                    .map((person) => (
                                        <option key={person.internal_id} value={person.internal_id}>{person.name}</option>
                                    ))}
                                </select>

                                {addShift.volunteers.map((volunteerId) => {
                                    const person = volunteers.find(
                                    (candidate) => candidate.internal_id === volunteerId
                                    )

                                    return (
                                    <div key={volunteerId}>
                                        {person?.name || `Volunteer ${volunteerId}`}

                                        <button
                                        type="button"
                                        onClick={() =>
                                            setAddShift((previous) => ({
                                            ...previous,
                                            volunteers: previous.volunteers.filter(
                                                (id) => id !== volunteerId),
                                            }))
                                        }
                                        >
                                        Remove
                                        </button>
                                    </div>
                                    )
                                })}
                                </label>
                            <div>
                                <button type="button" onClick={closeAddShift}>Cancel</button>
                                <button type="submit">{editingShift ? 'Save changes' : 'Add New Shift'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Calendar */}
            <FullCalendar
                ref={calendarRef}
                plugins={[themePlugin, dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="timeGridWeek"
                headerToolbar={{
                    left: 'prev,next today',
                    center: 'title',
                    right: 'dayGridMonth,timeGridWeek,timeGridDay',
                }}
                slotMinTime="06:00:00"
                slotMaxTime="24:00:00"
                events={events}
                eventContent={renderEventContent}
                eventClick={handleEventClick}
                height="auto"
            />

            {/* Selected Shift Details */}
            {selectShift && (
                <div className="modal-backdrop" onClick={() => setSelectShift(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2>{selectShift.role}</h2>
                        <p><strong>Date:</strong> {selectShift.date}</p>
                        <p><strong>Time:</strong> {selectShift.start} - {selectShift.end}</p>
                        <p><strong>Location:</strong> {selectShift.location}</p>
                        <p><strong>Manager:</strong> {selectShift.manager}</p>
                        <p>
                            <strong>Volunteers</strong> ({selectShift.volunteers.length}):{' '}
                            {selectShift.volunteers.length > 0 ? selectShift.volunteers.map((volunteer) => volunteer.name).join(', '): 'none yet'}
                        </p>
                        <div className="modal-buttons">
                            <button onClick={startEdit}>Edit</button>
                            <button onClick={handleDelete}>Delete</button>
                            <button onClick={() => setSelectShift(null)}>Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Calendar