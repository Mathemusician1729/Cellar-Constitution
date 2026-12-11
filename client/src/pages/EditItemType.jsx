import React from 'react';
import { useEffect } from "react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

const EditItemType = () => {
    const [itemType,setItemType] = useState({
	type_name:"",
	unit_quantity: null,
	perishable: null,
	storage_type_name: "",
    });
    
    const navigate = useNavigate()
    const location = useLocation()

    //console.log(location.pathname.split("/")[2])
    const type_name = location.pathname.split("/")[3]

    useEffect(()=>{
	const fetchItemType = async (itemTypeName) =>{
	    try{
		const res = await axios.get("http://localhost:8080/item-types/"+type_name)
		console.log(res)
		setItemType(res.data[0])
	    }catch(err){
		console.log(err)
	    }
	};
	fetchItemType();
    }, []);

    const handleClick = async e =>{
	e.preventDefault()
	try{
	    await axios.put("http://localhost:8080/item-types/"+type_name, itemType)
	    navigate("/item-types")
	}
	catch(err){
	    console.log(err)
	}
	
    }
    const handleChange = (e) => {
	e.target.value = (e.target.type == "checkbox" ? e.target.checked : e.target.value)
	setItemType((prev) => ({...prev, [e.target.name]: e.target.value}));
	if(e.target.type == "checkbox")
	    e.target.checked  = (e.target.checked == 1 ? 0 : 1)
    };


    console.log(itemType)
    return (
	<div className='form'>
	    <div className="itemType">
		<h1>Edit Item Type: {itemType.type_name}</h1>
		<input type="number" placeholder={itemType.unit_quantity} onChange={handleChange} name="unit_quantity"/>
		<input type="number" placeholder={itemType.measurement_unit} onChange={handleChange} name="measurement_unit"/>
		<input type="checkbox" checked={itemType.perishable==1 || itemType.perishable=="true"} onChange={handleChange} name="perishable" />
		
		<input type="text" placeholder={itemType.storage_type_name} onChange={handleChange} name="storage_type_name"/>
	    </div>
	    <button className="formButton" onClick={handleClick}>Update</button>
	</div>
    )
}

export default EditItemType
