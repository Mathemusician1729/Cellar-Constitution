// debug page
import React from 'react'
import { useLocation, Link } from 'react-router-dom'

const NotFound = () => {
    const { pathname } = useLocation()
    return (
        <div>
            <h1>Page not found</h1>
            <p>No route matches <code>{pathname}</code></p>
            <Link to="/">Back to start</Link>
        </div>
    )
}

export default NotFound