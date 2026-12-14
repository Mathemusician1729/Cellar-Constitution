// LoginPage component
import React, {useState} from 'react'
import {useParams, useNavigate, Link} from 'react-router-dom'
import { login, homeFor } from '../auth'
import axios from 'axios'

const API = 'http://localhost:8080'

const LoginPage = () =>  {
    const encoder = new TextEncoder();
    const {role} = useParams() // get role (admin, staff, volunteer) from the link
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [keepSignin, setkeepSignin] = useState(false)
    const [showpassword, setshowpassword] = useState(false) // TODO add show password toggle
    const [loginError, setLoginError] = useState('')
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        const SigninRole = String(role).toLowerCase()
        const identifier = username.trim()
        setLoginError('')

	if (SigninRole === 'volunteer' && !identifier) {
            setLoginError('Enter the organization email associated with your volunteer account.')
            return
        }


	// check if email is empty
	if (username === "" || username === null){
	    window.alert("Email cannot be empty.")
	    return
	}

	
	var res
	var salt = new Uint8Array(16)
	try{
	    // get salt from server
	    res = await axios.get("http://localhost:8080/get-salt/"+username)
	    console.log(res)
	    salt.setFromHex(res.data[0][0].salt)
	    console.log("salt: "+salt.toHex())
	} catch (err){
	    window.alert("email not registered")
	    return
	}
	
	

	// compute hash
	const enc_pwd = encoder.encode(password)
	
	var toHash = new Uint8Array(enc_pwd.length + salt.length)
	toHash.set(enc_pwd)
	toHash.set(salt, enc_pwd.length)
	const sha256sum = new Uint8Array(await window.crypto.subtle.digest("SHA-256", toHash)).toHex()
	//console.log("sha256sum: "+sha256sum)

	// compare hashes on server
	const data = {client_hash: sha256sum}
	//console.log(data)
	
	const res2 = await axios.post("http://localhost:8080/check-password/"+username, data)
	//console.log(res2)
	
	if (res2.data.message === "success"){
	    // successful login
	    if (SigninRole === 'volunteer') {
		try {
                    const response = await axios.post(`${API}/login/volunteer`, { email: identifier })
                    login(SigninRole, keepSignin, String(response.data.internal_id))
		} catch (err) {
                    if (err.response?.status === 404) {
			setLoginError('That organization email is not registered as a volunteer.')
			setUsername('')
                    } else {
			setLoginError(err.response?.data?.error || 'Could not verify the organization email.')
                    }
                    return
		}
            } else {
		login(SigninRole, keepSignin)
            }

            navigate(homeFor(role))
	}
	else{
	    // error message
	    window.alert("Incorect password")
	    return
	}
    }

    return (
        <div>
            <title>Log In</title>
            <Link to='/'>Go to a different portal</Link>
            <h1>{role ? role.charAt(0).toUpperCase() + role.slice(1) : ""} Login</h1>
            <form onSubmit={handleSubmit}> 
                <h3>Organization Email</h3>
                <input type='text' name='email' value={username} placeholder='name@yourorganization.org' onChange={(e) => setUsername(e.target.value)}/>

                <h3>Password</h3>
                <input type='password' name='password' onChange={(e) => setPassword(e.target.value)}/>
                <label>
                    <input type='checkbox' checked={keepSignin} onChange={(e) => setkeepSignin(e.target.checked)}/> Keep me signed in
                </label>
                <br></br>
                {loginError && <p role='alert'>{loginError}</p>}

                <button type='submit'>Log In</button>
            </form>
            <form>
		{role === 'volunteer' && (
                    <p>
			Not a Volunteer yet? <Link to='/volunteer-signup'>Sign up to volunteer</Link>
                    </p>
		)}
            </form>
        </div>
    )
}

export default LoginPage
