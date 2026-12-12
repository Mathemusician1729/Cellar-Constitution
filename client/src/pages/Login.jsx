// LoginPage component
import React, {useState} from 'react'
import {useParams, useNavigate, Link} from 'react-router-dom'
import { login, homeFor } from '../auth'

const LoginPage = () =>  {
    const {role} = useParams() // get role (admin, staff, volunteer) from the link
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [keepSignin, setkeepSignin] = useState(false)
    const [showpassword, setshowpassword] = useState(false) // TODO add show password toggle
    const navigate = useNavigate()

    const handleSubmit = (e) => {
        e.preventDefault()
        const SigninRole = String(role).toLowerCase()
        const identifier = username.trim()

        if (SigninRole === 'volunteer' && !identifier) {
            alert('Enter the organization email associated with your volunteer account.')
            return
        }

        login(SigninRole, keepSignin, SigninRole === 'volunteer' ? identifier : undefined)
        navigate(homeFor(role))
    }

    return (
        <div>
            <title>Log In</title>
            <Link to='/'>Go to a different portal</Link>
            <h1>{role ? role.charAt(0).toUpperCase() + role.slice(1) : ""} Login</h1>
            <form onSubmit={handleSubmit}> 
                <h3>Organization Email</h3>
                <input type='text' name='email' placeholder='name@yourorganization.org' onChange={(e) => setUsername(e.target.value)}/>

                <h3>Password</h3>
                <input type='password' name='password' onChange={(e) => setPassword(e.target.value)}/>
                <label>
                    <input type='checkbox' checked={keepSignin} onChange={(e) => setkeepSignin(e.target.checked)}/> Keep me signed in
                </label>
                <br></br>

                <button type='submit'>Log In</button>
            </form>
            <form>
            {role === 'Volunteer' && (
                <p>
                    Not a Volunteer yet? <Link to='/volunteer-signup'>Sign up to volunteer</Link>
                </p>
            )}
            </form>
        </div>
    )
}

export default LoginPage
