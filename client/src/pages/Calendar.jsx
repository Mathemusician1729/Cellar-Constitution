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
const emptyShift = { date: '', start_time: '', end_time: '', role: '', volunteers: '', manager: '' }

const Calendar = () => {
    const calendarRef = useRef(null)
    const [searchDate, setSearchDate] = useState('')
    const [events, setEvents] = useState([])
    const [addShift, setAddShift] = useState(emptyShift)
    const [showShift, setShowShift] = useState(false)

    // handles calendar date searching
    const handleSearch = (e) => {
        e.preventDefault()
        if (!searchDate) return
        calendarRef.current.getApi().gotoDate(searchDate)
    }

    const handleChange = (e) => {
        setAddShift({ ...addShift, [e.target.name]: e.target.value })
    }

    const closeAddShift = () => {
        setShowShift(false)
        setAddShift(emptyShift)
    }

    // handles adding a shift to the calendar
    const handleAdd = (e) => {
        e.preventDefault()
        if (!addShift.date || !addShift.start_time || !addShift.end_time || !addShift.role || !addShift.manager) {
            alert('Fill required fields')
            return
        }
        if (addShift.end_time <= addShift.start_time) {
            alert('End Time cannot be set before Start Time')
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
                    manager: addShift.manager,
                    volunteers: addShift.volunteers.split(',').map((v) => v.trim()).filter(Boolean),
                    start: addShift.start_time,
                    end: addShift.end_time
                },
            },
        ])
        closeAddShift()
    }

    // renders the block to include role, time, manager, and volunteers
    const renderEventContent = (info) => {
        const manager = info.event.extendedProps.manager
        const volunteers = info.event.extendedProps.volunteers || []
        const start = info.event.extendedProps.start
        const end = info.event.extendedProps.end

        return (
            <div>
                <strong>{info.event.title}</strong>
                <br />
                <i>{start}-{end}</i>
                <br />
                {manager}
                {volunteers.length > 0 && ` | ${volunteers.join(', ')}`}
            </div>
        )
    }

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
                                Role
                                <input name="role" value={addShift.role} onChange={handleChange} />
                            </label>
                            <label>
                                Manager
                                <input name="manager" value={addShift.manager} onChange={handleChange} />
                            </label>
                            <label>
                                Volunteers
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
                height="auto"
            />
        </div>
    )
}

export default Calendar