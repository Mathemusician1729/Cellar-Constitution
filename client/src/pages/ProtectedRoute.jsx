import React from 'react'
import { Navigate } from 'react-router-dom'
import { isLoggedIn, getRole, homeFor } from '../auth'

// navigation to appropriate page based on role, or to login if not logged in
const ProtectedRoute = ({ children, allowedRoles }) => {
    const role = getRole()

    if (!isLoggedIn() || !role) {
        return <Navigate to="/" replace />
    }
    // logged in, but not allowed here: send them to their own area
    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to={homeFor(role)} replace />
    }
    return children
}

export default ProtectedRoute