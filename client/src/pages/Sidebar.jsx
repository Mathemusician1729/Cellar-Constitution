import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { getRole, logout } from '../auth'
import './Sidebar.css'

// all links, insert new ones here for each role, defined by {'link', 'label', 'roles'}
const mainLinks = [
    // staff
    { to: '/home',            label: 'Dashboard',  end: true, roles: ['staff'] },
    { to: '/home/calendar',     label: 'Calendar',     roles: ['staff'] },
    { to: '/home/volunteers', label: 'Volunteers', roles: ['staff'] },
    { to: '/home/contacts',   label: 'Contacts',   roles: ['staff'] },
    { to: '/home/inventory',  label: 'Inventory',  roles: ['staff'] },
    { to: '/home/logs',       label: 'Logs',       roles: ['staff'] },
    { to: '/home/recipes',    label: 'Recipes',    roles: ['staff'] },
    { to: '/home/email',      label: 'Email',      roles: ['staff'] },

    // volunteers
    { to: '/volunteer',          label: 'My Dashboard',   end: true, roles: ['volunteer'] },
    { to: '/volunteer/calendar', label: 'Shift Calendar', roles: ['volunteer'] },
    { to: '/volunteer/hours',    label: 'My Hours',       roles: ['volunteer'] },

    // admin
    { to: '/home/organization', label: 'Organization', roles: ['admin'] },
    { to: '/home/staff-accounts', label: 'Staff Accounts', roles: ['admin'] },
    { to: '/home/contacts', label: 'Contacts & Email Preferences', roles: ['admin'] },
    { to: '/home/database', label: 'Database Management', roles: ['admin'] },
]

// bottom links 
const bottomLinks = [
    { to: '/home/account',      label: 'My Account', roles: ['staff'] },
    { to: '/volunteer/account', label: 'My Account', roles: ['volunteer'] },
    { to:  '/admin/account',     label: 'My Account', roles: ['admin'] },
    { to: '/admin/staff-tools' , label: 'Staff Tools', roles: ['admin'] },
    { to: 'volunteer', label: 'Volunteer Portal', roles: ['admin'] },

]

// actual sidebar function
function Sidebar() {
    const navigate = useNavigate()
    const role = getRole()

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    const visible = (links) => links.filter((l) => l.roles.includes(role))

    return (
        <div className="sidebar-container">
            <h1>Cellar Constitution</h1>

            {visible(mainLinks).map((l) => (
                <NavLink key={l.to} to={l.to} end={l.end} className="nav-option">
                    {l.label}
                </NavLink>
            ))}

            <div className="sidebar-spacer" />

            {visible(bottomLinks).map((l) => (
                <NavLink key={l.to} to={l.to} className="nav-option">
                    {l.label}
                </NavLink>
            ))}
            <button className="btn btn-outline signout" onClick={handleLogout}>Sign out</button>
        </div>
    )
}

export default Sidebar