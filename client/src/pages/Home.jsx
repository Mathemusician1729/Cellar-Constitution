import React from 'react';
import { Link } from 'react-router-dom';

// dashboard page
const Home = () => {
    return( 
	  <div>
        <title>Home | Cellar Constitution</title>
        <h1>HOMEPAGE DASHBOARD</h1>
        <Link to="/home/calendar">View Calendar</Link>
        <br></br>
        <Link to="/home/inventory">View Inventory</Link>
        <br></br>
        <Link to="/home/email">Send Email</Link>
        <br></br>
        <Link to="/home/donations">Log Donations</Link>
      </div>
    )
}

export default Home
