import React from 'react';
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const AddStorageType = () => {
    const [storageType,setStorageType] = useState({
	type_name:"",
	temperature:null
    });

    const navigate = useNavigate()
    const handleClick = async e =>{
	e.preventDefault()
	try{
	    await axios.post("http://localhost:8080/storage-types", storageType)
	    navigate("/staff/storage-types")
	}
	catch(err){
	    console.log(err)
	}
	
    }
    const handleChange = (e) => {
	setStorageType((prev) => ({...prev, [e.target.name]: e.target.value}));
    };

    console.log(storageType)
    
    return (
     	<div className='form'>
	    <h1>Add New Storage Type</h1>
	    <input type="text" placeholder='type_name' onChange={handleChange} name="type_name"/>
	    <input type="number" placeholder='temperature (°C)' onChange={handleChange} name="temperature"/>
	     <button className="formButton" onClick={handleClick}>Add</button>
	 </div>
	
    )
}

export default AddStorageType

