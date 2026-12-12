// homepage component
import React from 'react'
import {Link} from 'react-router-dom'

const Homepage = () =>  {
    return (
        <div className='home'>
            <title>Cellar Constitution</title>
            <h1>Welcome to Cellar Constitution</h1>
            <h2>All your food bank needs, all in one place!</h2>
            <h3>Administrator</h3>
            <Link to='/login/admin' className='button'>Administrator Login</Link>
            <h3>Staff</h3>
            <Link to='/login/staff' className='button'>Staff Login</Link>
            <h3>Volunteer</h3>
            <Link to='/login/volunteer' className='button'>Volunteer Login</Link>
            <br></br>
            <Link to ='/volunteer-signup' className='button'>Sign Up to Volunteer</Link>
        </div>
    )
}

export default Homepage