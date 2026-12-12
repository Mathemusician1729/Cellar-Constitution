import React, { useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import themePlugin from '@fullcalendar/react/themes/classic'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import interactionPlugin from '@fullcalendar/react/interaction'

import '@fullcalendar/react/skeleton.css'
import '@fullcalendar/react/themes/classic/theme.css'
import '@fullcalendar/react/themes/classic/palette.css'

// variable to store features for an empty shift
const emptyShift = { date: '', start_time: '', location: '', end_time: '', role: '', volunteers: '', manager: '', minVolunteers: 0, maxVolunteers: 0}
const locations = ['Main Warehouse', 'Front Desk', 'Community Kitchen', 'Delivery Van'] // placeholder locations

const Calendar = () => {
    // use states
    const calendarRef = useRef(null)
    const [searchDate, setSearchDate] = useState('')
    const [events, setEvents] = useState([])
    const [addShift, setAddShift] = useState(emptyShift)
    const [showShift, setShowShift] = useState(false)
    const [selectShift, setSelectShift] = useState(null)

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
        setSelectShift({
            role: info.event.title,
            date: info.event.start.toISOString().split('T')[0],
            start: info.event.extendedProps.start,
            end: info.event.extendedProps.end,
            location: info.event.extendedProps.location,
            manager: info.event.extendedProps.manager,
            volunteers: info.event.extendedProps.volunteers,
            minVolunteers: info.event.extendedProps.minVolunteers,
            maxVolunteers: info.event.extendedProps.maxVolunteers
        })
    }

    // closes the add shift form and resets the addShift state
    const closeAddShift = () => {
        setShowShift(false)
        setAddShift(emptyShift)
    }

    // handles adding a shift to the calendar
    const handleAdd = (e) => {
        e.preventDefault()
        const min = Number(addShift.minVolunteers)
        const max = Number(addShift.maxVolunteers)
        const volunteerList = addShift.volunteers.split(',').map((v) => v.trim()).filter(Boolean)

        // RESTRICTIONS
        // insert any conditional checks/restrictions here for adding anything 
        // not enough fields
        if (!addShift.date || !addShift.start_time || !addShift.end_time || !addShift.role || !addShift.manager || addShift.minVolunteers === '' || addShift.maxVolunteers === '') {
            alert('Fill required fields') 
            return
        }

        // if end time is put before start time 
        if (addShift.end_time <= addShift.start_time) {
            alert('End Time cannot be set before Start Time')
            return
        } 

        // restriction for exceeding max volunteers
        if (volunteerList.length > max) {
            alert(`Number of volunteers exceeds maximum of ${max}`)
            return
        }

        //restriction for not meeting min voluneers
        if (volunteerList.length < min) {
            alert(`Not enough volunteers, ${min} required`)
            return
        }

        // restriction for having to select a location
        if (!addShift.location) {
            alert('Please select a location')
            return
        }

        setEvents([
            ...events,
            {
                id: Date.now(), // temporary unique id
                title: `${addShift.role}`, 
                start: `${addShift.date}T${addShift.start_time}:00`,
                end: `${addShift.date}T${addShift.end_time}:00`,
                extendedProps: {
                    location: addShift.location,
                    manager: addShift.manager,
                    volunteers: addShift.volunteers.split(',').map((v) => v.trim()).filter(Boolean),
                    minVolunteers: min,
                    maxVolunteers: max,
                    start: addShift.start_time,
                    end: addShift.end_time
                },
            },
        ])
        closeAddShift()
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

    // get counter for current # of volunteers signed up for a shift
    const volunteerCount = addShift.volunteers.split(',').map((v) => v.trim()).filter(Boolean).length

    // get actual calendar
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
                                <input name="manager" value={addShift.manager} onChange={handleChange} />
                            </label>
                            <label>
                                Min. Volunteers
                                <input name="minVolunteers" type='number' value={addShift.minVolunteers} onChange={handleChange} />
                            </label>
                            <label>
                                Max. Volunteers
                                <input name="maxVolunteers" type='number' value={addShift.maxVolunteers} onChange={handleChange} />
                            </label>
                            <label>
                                Volunteers ({volunteerCount} / {addShift.maxVolunteers})
                                <input name="volunteers" value={addShift.volunteers} onChange={handleChange} />
                            </label>

                            <div>
                                <button type="button" onClick={closeAddShift}>Cancel</button>
                                <button type="submit">Add New Shift</button>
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
                            <strong>Volunteers</strong> ({selectShift.volunteers.length} / {selectShift.maxVolunteers}, minimum {selectShift.minVolunteers}):{' '}
                            {selectShift.volunteers.length > 0 ? selectShift.volunteers.join(', ') : 'none yet'}
                        </p>
                        <div className="modal-buttons">
                            <button onClick={() => setSelectShift(null)}>Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Calendar