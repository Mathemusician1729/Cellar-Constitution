import React from 'react';
import { useEffect } from "react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

const EditItem = () => {
    const [item,setItem] = useState({
	batch_id:null,
	item_type_name:"",
	quantity: null,
	date_received: null,
	expiration_date: null,
	storage_name: ""
    });
    
    const navigate = useNavigate()
    const location = useLocation()

    //console.log(location.pathname.split("/")[4])
    const batch_id = location.pathname.split("/")[4]

    useEffect(()=>{
	const fetchItem = async () =>{
	    try{
		const res = await axios.get("http://localhost:8080/inventory/"+batch_id)
		//console.log(res)
		setItem(res.data[0])
	    }catch(err){
		console.log(err)
	    }
	};
	fetchItem();
    }, [batch_id]);

    const handleClick = async e =>{
	e.preventDefault()
	try{
	    const res = await axios.put("http://localhost:8080/inventory/"+batch_id, item)
	    //console.log(res)
	    if (res.data === "Stored item updated successfully."){
		navigate("/staff/inventory")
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
	if(e.target.type === "date" && e.target.value === "") {
	    e.target.value = null;
	}

	setItem((prev) => ({...prev, [e.target.name]: e.target.value}));

    };


    console.log(item)
    return (
	<div className='form'>
	    <h1>Edit batch ID: {item.batch_id}</h1>
	    <p>Item type name: <input type="text" placeholder={item.item_type_name} onChange={handleChange} name="item_type_name"/></p>
	    <p>Quantity (number of units): <input type="number" defaultValue={item.quantity} onChange={handleChange} name="quantity"/></p>	    
	    <p>Date received: <input type="date" defaultValue={item.date_received != null ? item.date_received.toString().slice(0,10) : null} onChange={handleChange} onInput={handleChange} name="date_received"/></p>
	    <p>Expiration date: <input type="date" defaultValue={item.expiration_date != null ? item.expiration_date.toString().slice(0,10) : null} onChange={handleChange} onInput={handleChange} name="expiration_date"/></p>
	    <p>Storage name: <input type="text" placeholder={item.storage_name} onChange={handleChange} name="storage_name"/></p>
	    <button className="formButton" onClick={handleClick}>Update</button>
	</div>
    )
}

export default EditItem

//temperature
// I guess we can just accept that you can't nullify dates, for now.
