import React, { useState, useEffect } from "react";
import axios from "axios";
import { getRole, getUserId } from "../auth";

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

  useEffect(()=> {
    const fetchAccount = async() => {
      if (!email) { return setError("No saved login email. Sign out and log in again.")}
      try{
        const res = await axios.get(`http://localhost:8080/account/${encodeURIComponent(email)}`)
        if (!Array.isArray(res.data)) { return console.log(res.data) }
        if (res.data.length === 0) { return setError(`No account found for ${email}.`) }

        const a = res.data[0]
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
      </div>
    )
};

export default MyAccount
