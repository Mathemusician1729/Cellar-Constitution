import React from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { getRole, logout } from '../auth'
import './Sidebar.css'

// all links, insert new ones here for each role, defined by {'link', 'label', 'roles'}
const mainLinks = [
    // staff
    { to: '/staff',            label: 'Dashboard',  end: true, roles: ['staff'] },
    { to: '/staff/calendar',     label: 'Calendar',     roles: ['staff'] },
    { to: '/staff/volunteers', label: 'Volunteers', roles: ['staff'] },
    { to: '/staff/contacts',   label: 'Contacts',   roles: ['staff'] },
    { to: '/staff/inventory',  label: 'Inventory',  roles: ['staff'] }, 
    { to: '/staff/logs',       label: 'Logs',       roles: ['staff'] },
    { to: '/staff/recipes',    label: 'Recipes',    roles: ['staff'] },
    { to: '/staff/email',      label: 'Email',      roles: ['staff'] },

    // volunteers
    { to: '/volunteer',          label: 'My Dashboard',   end: true, roles: ['volunteer'] },
    { to: '/volunteer/calendar', label: 'Shift Calendar', roles: ['volunteer'] },
    { to: '/volunteer/hours',    label: 'My Hours',       roles: ['volunteer'] },
    { to: '/volunteer/logs',     label: 'View Logs',      roles: ['volunteer'] },
    { to: '/volunteer/recipes',  label: 'Recipes',        roles: ['volunteer'] },
    

    // admin
    { to: '/admin', label: 'Organization', end: true, roles: ['admin'] },
    { to: '/admin/staff-accounts', label: 'Staff Accounts', roles: ['admin'] },
    { to: '/admin/contacts', label: 'Contacts & Email Preferences', roles: ['admin'] },
    { to: '/admin/database', label: 'Database', roles: ['admin'] },
]

// bottom links 
const bottomLinks = [
    { to: '/staff/account',      label: 'My Account', roles: ['staff'] },
    { to: '/volunteer/account', label: 'My Account', roles: ['volunteer'] },
    { to:  '/admin/account',     label: 'My Account', roles: ['admin'] },
    { to: '/staff' , label: 'Staff View', roles: ['admin'] },
]

// actual sidebar function
function Sidebar() {
    const navigate = useNavigate()
    const location = useLocation()
    const role = getRole()
    const sidebarRole = location.pathname.startsWith('/staff') ? 'staff' : role

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    const visible = (links) => links.filter((l) => l.roles.includes(sidebarRole))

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

            {/* navigate to staff view for administrators */}
            {role === 'admin' && location.pathname.startsWith('/staff') && (
                <NavLink to="/admin" className="nav-option">
                    Back to Admin
                </NavLink>
            )}

            <button className="btn btn-outline signout" onClick={handleLogout}>Sign out</button>
        </div>
    )
}

export default Sidebar