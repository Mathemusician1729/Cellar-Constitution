// homepage component
import React from 'react'
import { useEffect } from 'react'
import { useState } from 'react'
import {Link} from 'react-router-dom'
import axios from "axios";


const Homepage = () =>  {


    // const checkRegistered = async() => {
    // 	try{
    // 	    const reg = await axios.get("http://localhost:8080/check-registered")
    // 	    console.log()

    // 	    if (reg) {
    // 		<Link to='/register' className='button'>Administrator Login</Link>
    // 	    }
	    
    // 	}catch(err){
    // 	    console.log(err)
	    
    // 	}
    // }


    


    return (
        <div className='home'>
            <title>Cellar Constitution</title>
            <h1>Welcome to Cellar Constitution</h1>
            <h2>All your food bank needs, all in one place!</h2>
	    <Link to='/register' className='button'>Register Organization</Link>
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
