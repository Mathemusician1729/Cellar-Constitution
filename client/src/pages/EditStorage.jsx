import React from 'react';
import { useEffect } from "react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

const EditStorage = () => {
    const [storage,setStorage] = useState({
	storage_name:"",
	type_name: "",
	capacity: null,
	location: "",
    });
    
    const navigate = useNavigate()
    const location = useLocation()

    //console.log(location.pathname.split("/")[2])
    const storage_name = location.pathname.split("/")[2]

    useEffect(()=>{
	const fetchStorage = async (storageName) =>{
	    try{
		const res = await axios.get("http://localhost:8080/Storages/"+storage_name)
		console.log(res)
		setStorage(res.data[0])
	    }catch(err){
		console.log(err)
	    }
	};
	fetchStorage();
    }, []);

    const handleClick = async e =>{
	e.preventDefault()
	try{
	    await axios.put("http://localhost:8080/Storages/"+storage_name, storage)
	    navigate("/Storages")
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
	    <div className="storage">
		<h1>Edit Storage: {storage.storage_name}</h1>
		<input type="text" placeholder={storage.type_name} onChange={handleChange} name="type_name"/>
		<input type="number" placeholder={storage.capacity} onChange={handleChange} name="capacity"/>
		
		<input type="text" placeholder={storage.location} onChange={handleChange} name="location"/>
	    </div>
	    <button className="formButton" onClick={handleClick}>Update</button>
	</div>
    )
}

export default EditStorage

//temperature
