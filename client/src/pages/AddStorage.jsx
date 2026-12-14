import React from 'react';
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const AddStorage = () => {
    const [storage, setStorage] = useState({
	storage_name:"",
	type_name: "",
	capacity: null,
	location: ""
//expiration date?
    });

    const navigate = useNavigate()
    const handleClick = async e =>{
	e.preventDefault()
	try{
	    const res = await axios.post("http://localhost:8080/storages", storage)
	     if (res.data === "Storage added successfully."){
		navigate("/staff/storages")
	    }
	    else{
		window.alert(res.data.sqlMessage)
	    }
	}
	catch(err){
	    console.log(err)
	}
	
    }
    const handleChange = (e) => {
	setStorage((prev) => ({...prev, [e.target.name]: e.target.value}));
    };

    console.log(storage)
    return (
	<div className='form'>
	    <h1>Add New Storage</h1>
	    <input type="text" placeholder='Storage name' onChange={handleChange} name="storage_name"/>
	    <input type="text" placeholder='Storage type name' onChange={handleChange} name="type_name"/>
	    <input type="number" placeholder='Capacity (L)' onChange={handleChange} name="capacity"/>
	    <input type="text" placeholder='Location' onChange={handleChange} name="location"/>
	    <button className="formButton" onClick={handleClick}>Add</button>
	</div>
	
    )
}

export default AddStorage
