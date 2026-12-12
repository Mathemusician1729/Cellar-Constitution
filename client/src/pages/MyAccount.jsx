import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"
import { getRole, getUserId, logout } from "../auth";

const LABELS = {admin: "Admin", staff: "Staff", volunteer: "Volunteer"}

const MyAccount = () => {
  const role = getRole()
  const email = getUserId()
  const [account, setAccount] = useState({
    name: "",
    email: "",
    phone_number: "",
    address: ""
  })
  const [error, setError] = useState("")
  const [message, setMessage] = useState("") // "saved" message
  const [internalId, setInternalId] = useState(null) // required for deleting volunteer account
  const navigate = useNavigate()

  useEffect(()=> {
    const fetchAccount = async() => {
      if (!email) { return setError("No saved login email. Sign out and log in again.")}
      try{
        const res = await axios.get(`http://localhost:8080/account/${encodeURIComponent(email)}`)
        if (!Array.isArray(res.data)) { return console.log(res.data) }
        if (res.data.length === 0) { return setError(`No account found for ${email}.`) }

        const a = res.data[0]
        setInternalId(a.internal_id)
        setAccount({
          name: a.name || "",
          email: a.email,
          phone_number: a.phone_number || "",
          address: a.address || ""
        })
      } catch(err) {
        console.log(err)
        setError("Cannot reach the server.")
      }
    }
    fetchAccount()
  }, [email]);

  useEffect(()=> {
    setError("");
    setMessage("")
  }, [account]);

  const onChange = (e) => {
    setAccount((prev)=> ({...prev, [e.target.name]: e.target.value}));
  };

  const saveChanges = async e => {
    e.preventDefault()
    setError("")
    setMessage("")
    if (account.name.trim() === "") { return setError("Name must not be empty.")}
    if (account.email.trim() === "") { return setError("Email must not be empty.")}

    try{
      const res = await axios.put(`http://localhost:8080/account/${encodeURIComponent(email)}`, account)
      if (res.data.sqlMessage) { return setError(res.data.sqlMessage) }
      if (account.email !== email) {
        const storage = localStorage.getItem("userId") ? localStorage : sessionStorage
        storage.setItem("userId", account.email)
        window.location.reload()
        return
      }
      setMessage("Changes saved.")
    } catch(err) {
      console.log(err)
      setError("Cannot reach the server.")
    }
  }
  
  // for volunteer only
  const deleteAccount = async () => {
    if (!window.confirm("Delete your account? This also cancels your upcoming shifts.")) { return }
    setError("")
    
    try{
      await axios.delete(`http://localhost:8080/volunteer/${internalId}`)
      logout()
      navigate("/")
    } catch(err) {
      console.log(err)
      setError(err.response ? err.response.data.error : "Cannot reach the server.")
    }
  }

    return( 
      <div>
        <title>My Account | Cellar Constitution</title>
        <p><b>{LABELS[role]}</b></p>
        <h1>My Account</h1>
        <p>Update your details.</p>
        <button className="formButton" onClick={saveChanges}>Save changes</button>

        <div className="form">
          <h3>Personal Information</h3>
          <label>Name</label>
          <input type="text" name="name" value={account.name} onChange={onChange}/>
        </div>

        <div className="form">
          <h3>Contact Information</h3>
          <label>Email</label>
          <input type="email" name="email" value={account.email} onChange={onChange}/>
          <label>Phone</label>
          <input type="text" name="phone_number" value={account.phone_number} onChange={onChange}/>
          <label>Address</label>
          <input type="text" name="address" value={account.address} onChange={onChange}/>
        </div>

        {error && <p style={{color: "red"}}>{error}</p>}
        {message && <p style={{color: "green"}}>{message}</p>}
        {role === "volunteer" && (
          <div className="form">
              <h3>Delete my account</h3>
              <p>This will cancel any upcoming shifts and removes your account.</p>
              <button className="formButton" onClick={deleteAccount}>Delete account</button>
          </div>
        )}
      </div>
    )
};

export default MyAccount
