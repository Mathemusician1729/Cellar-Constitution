// LoginPage component
import React, {useState} from 'react'
import {useParams, useNavigate, Link} from 'react-router-dom'
import { login, homeFor } from '../auth'
import axios from 'axios'

const API = 'http://localhost:8080'

const LoginPage = () =>  {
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
