import React from 'react';
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const AddItem = () => {
    const [storedItem, setStoredItem] = useState({
	item_type_name:"",
	quantity: null,
	date_received: null,
	expiration_date: null,
	storage_name: ""
    });

    const navigate = useNavigate()
    const handleClick = async e =>{
	e.preventEvent?.()
	e.preventDefault()

	if (storedItem.quantity <= 0) {
	    alert("Quantity must be greater than 0.")
	    return
	}
	try{
	    const res = await axios.post("http://localhost:8080/inventory", storedItem)
	    //console.log(res.data)
	    if(res.data === "Stored item added successfully."){
		navigate("/staff/inventory")
		return
	    }
	    else{
		window.alert(res.data.sqlMessage)
		return
	    }
	}
	catch(err){
	    console.log(err)
	}
    }

    const handleChange = (e) => {
	setStoredItem((prev) => ({...prev, [e.target.name]: e.target.value}));
    };

    //console.log(storedItem)
    return (
	<div className='form'>
	    <h1>Add New Item</h1>
	    <input type="text" placeholder='Item Type Name' onChange={handleChange} name="item_type_name"/>
	    <input type="number" placeholder='Quantity' min="1" onChange={handleChange} name="quantity"/>
	    <input type="date" placeholder='Date received' onChange={handleChange} name="date_received"/>
	    <input type="date" placeholder='Expiration date' onChange={handleChange} name="expiration_date"/>
	    <input type="text" placeholder='Storage name' onChange={handleChange} name="storage_name"/>
	    <button className="formButton" onClick={handleClick}>Add</button>
	</div>
	
    )
}

export default AddItem
