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
    
    const generateSalt = (n_bytes) =>{
	const salt = window.crypto.getRandomValues(new Uint8Array(n_bytes))
	return salt
    }
    
    const navigate = useNavigate()
    const handleClick = async e =>{
	e.preventDefault()
	try{

	    // First, check if an admin is already registered
	    const res0 = await axios.get("http://localhost:8080/check-registered")
	    if(res0.data.has_admin){
		window.alert("Error: Admin account already registered.")
		navigate("/")
		return
	    }

	    if (login.email === ""){
		window.alert("Email is empty")
	    }
	    else{
		// check if already registered (should never happen for admin registration)
		const res = await axios.get("http://localhost:8080/is-registered/"+login.email)
		//console.log(res)
		if (res.data.length === 0  && res.data[0] != null){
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

		    const password = encoder.encode(login.password1); // Uint8Array
		    const salt = generateSalt(16) // Uint8array
		    console.log(salt.toHex())
		    var toHash = new Uint8Array(password.length + salt.length)
		    toHash.set(password)
		    toHash.set(salt, password.length)
		    const sha256sum = await window.crypto.subtle.digest("SHA-256", toHash)
		    
		    const data = {email: login.email, sha256sum: (new Uint8Array(sha256sum)).toHex() , salt: salt.toHex()}
		    console.log(data)
		    const res2 = await axios.put("http://localhost:8080/register-organization", data)
		    console.log(res2)
		    if (res2.data.message === "Admin account added successfully"){
			window.alert("Organization registered successfully. You can now log in.")
		    }
		    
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

    //console.log(login);

    return (
        <div className='form'>
	    <title>Register organization</title>
	    <p>Please use your organization email for this.</p>
	    <p>Email: <input type="text" onChange={handleChange} name="email"/></p>
	    <p>Password: <input type="password" onChange={handleChange}name="password1"/></p>
	    <p>Re-enter password: <input type="password" onChange={handleChange}name="password2"/></p>
	    <button className="formButton" onClick={handleClick}>Register</button>
        </div>
    )
}

export default Register
