import React from 'react';
import { useEffect } from "react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

const EditStorageType = () => {
    const [storageType,setStorageType] = useState({
	type_name:"",
	temperature: null,
    });
    
    const navigate = useNavigate()
    const location = useLocation()

    //console.log(location.pathname.split("/")[2])
    const type_name = location.pathname.split("/")[2]

    useEffect(()=>{
	const fetchStorageType = async (storageTypeName) =>{
	    try{
		const res = await axios.get("http://localhost:8080/StorageTypes/"+type_name)
		console.log(res)
		setStorageType(res.data[0])
		
	    }catch(err){
		console.log(err)
	    }
	};
	fetchStorageType();
    }, []);

    const handleClick = async e =>{
	e.preventDefault()
	try{
	    await axios.put("http://localhost:8080/StorageTypes/"+type_name, storageType)
	    navigate("/StorageTypes")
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
	    <div className="storageType">
		<h1>Edit Storage Type: {storageType.type_name}</h1>
		<input type="number" placeholder={storageType.temperature} onChange={handleChange} name="temperature"/>
	    </div>
	    <button className="formButton" onClick={handleClick}>Update</button>
	</div>
    )
}

export default EditStorageType
