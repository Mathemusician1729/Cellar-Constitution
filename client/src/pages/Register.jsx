import React from 'react';
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {Link} from 'react-router-dom'



const Register = () =>  {

    const [login, setLogin] = useState({
	email: "",
	password1:"",
	password2:""
    });

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    
    const generateSalt = (n_bytes) =>{
	const salt = window.crypto.getRandomValues(new Int8Array(n_bytes))
    }
    
    const navigate = useNavigate()
    const handleClick = async e =>{
	e.preventDefault()
	try{
	    
	    if (login.email = ""){
		window.alert("Email is empty")
	    }
	    else{
		// check if already registered (should never happen for admin registration)
		const res = axios.get("http://localhost:8080/internal-contacts/"+login.email)
		console.log(res)
		if (res.data.length > 0 && res.data[0][1] != null){
		    window.alert("This email is already registered.")
		}
		else if (login.password1 != login.password2){
		    window.alert("Passwords don't match");
		    
		}
		else if (login.password1 === ""){
		    window.alert("Password cannot be empty.")
		}
		else{
		    // compute hash and salt

		    const password = encoder.encode(login.password1);

		    const salt = generateSalt(32)
		    
		    const sha256sum = window.crypto.hash('sha256', password+salt)
		    const data = {email: login.email, sha256sum: decoder.decode(sha256sum), salt: decoder.decode(salt)}
		    console.log(data)
		    await axios.post("http://localhost:8080/internal-contacts", data)
		    navigate("/")
		}
	    }
	}
	
	catch(err){
	    console.log(err)
	}
    }

    const handleChange = (e) => {
	setLogin((prev) => ({...prev, [e.target.name]: e.target.value}));
    };

    return (
        <div className='form'>
	    <title>Register organization</title>
	    <p>Please use your organization email for this.</p>
	    <p>Email: <input type="text" name="admin-email"/></p>
	    <p>Password: <input type="password" onChange={handleChange}name="password1"/></p>
	    <p>Re-enter password: <input type="password" onChange={handleChange}name="password2"/></p>
	    <button className="formButton" onClick={handleClick}>Register</button>
        </div>
    )
}

export default Register
