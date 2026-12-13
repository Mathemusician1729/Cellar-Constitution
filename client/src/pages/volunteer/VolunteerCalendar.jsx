import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import FullCalendar from '@fullcalendar/react'
import themePlugin from '@fullcalendar/react/themes/classic'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import interactionPlugin from '@fullcalendar/react/interaction'
import { getUserId } from '../../auth'

import '@fullcalendar/react/skeleton.css'
import '@fullcalendar/react/themes/classic/theme.css'
import '@fullcalendar/react/themes/classic/palette.css'

const API = 'http://localhost:8080'

const Calendar = () => {
  // use states
  const calendarRef = useRef(null)
  const [searchDate, setSearchDate] = useState('')
  const [events, setEvents] = useState([])
  const [selectShift, setSelectShift] = useState(null)

  useEffect(() => {
    const loadCalendar = async () => {
      try {
            const identifier = getUserId()
            if (!identifier) {
                setEvents([])
                return
            }

            const shiftResponse = await axios.get(
                `${API}/shifts/volunteer/${encodeURIComponent(identifier)}`
            )

              setEvents(shiftResponse.data.map((shift) => ({
                  id: `${shift.date}-${shift.start_time}-${shift.end_time}-${shift.location}-${shift.role}`,
                  title: shift.role,
                  start: `${shift.date}T${shift.start_time}:00`,
                  end: `${shift.date}T${shift.end_time}:00`,
                  extendedProps: {
                      location: shift.location,
                      manager: shift.manager || '-',
                      volunteers: (shift.volunteers || []).map((v) => v.name),
                      start: shift.start_time,
                      end: shift.end_time,
                  },
              })))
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

    // handles opening the calendar block to view more shift details
    const handleEventClick = (info) => {
        const date = info.event.start
        const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
        setSelectShift({
            role: info.event.title,
            date: dateKey,
            start: info.event.extendedProps.start,
            end: info.event.extendedProps.end,
            location: info.event.extendedProps.location,
            manager: info.event.extendedProps.manager,
            volunteers: info.event.extendedProps.volunteers,
        })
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