import React from 'react';
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

let df = [] // dietary flags

const AddItemType = () => {
    const [itemType,setItemType] = useState({
	item_type_name:"",
	unit_quantity: null,
	measurement_unit: null,
	perishable: null,
	storage_type_name: "",
	dietary_flags: "",
	
	//expiration date?
    });

    const navigate = useNavigate()
    const handleClick = async e =>{
	e.preventDefault()
	try{
	    
	    const res = await axios.post("http://localhost:8080/item-types", itemType)
	    console.log(res)
	    for(let i=0; i<df.length; i++){
		const data = {item_type_name: itemType.type_name, dietary_flag: df[i]}
		await axios.post("http://localhost:8080/dietary-flags", data)
	    }
	    if (res === "Item type added successfully." || res.data === "Item type added successfully."){
		navigate("/staff/item-types")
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
	e.target.value = (e.target.type == "checkbox" ? e.target.checked : e.target.value)

	if(e.target.name == "dietary_flags"){
	    df = e.target.value.split(",")
	}
	
	setItemType((prev) => ({...prev, [e.target.name]: e.target.value}));
    };

    console.log(itemType)
    
    return (
     	<div className='form'>
	    <h1>Add New Item Type</h1>
	    <input type="text" placeholder='type_name' onChange={handleChange} name="type_name"/>
	    <input type="number" placeholder='unit_quantity' onChange={handleChange} name="unit_quantity"/>
	    <input type="text" placeholder='measurement_unit' onChange={handleChange} name="measurement_unit"/>
	    <p>perishable <input type="checkbox" onChange={handleChange} name="perishable"/></p>
	    <input type="text" placeholder='storage_type_name' onChange={handleChange} name="storage_type_name"/>
	    <input type="text" placeholder='dietary flags (separate with commas)' onChange={handleChange} name="dietary_flags"/>
	    <button className="formButton" onClick={handleClick}>Add</button>
	</div>
	
    )
}
//expiration date (popup menu)
//replace storage_type_name with a dropdown, later
export default AddItemType

