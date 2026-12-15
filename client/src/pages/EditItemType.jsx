import React from 'react';
import { useEffect } from "react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

let df2 = []
let dfs_changed = false;

const EditItemType = () => {
    const [itemType,setItemType] = useState({
	type_name:"",
	unit_quantity: null,
	measurement_unit: "",
	perishable: null,
	storage_type_name: "",
    });

    const [dietaryFlags,setDietaryFlags] = useState([])

    const navigate = useNavigate()
    const location = useLocation()

    //console.log(location.pathname.split("/")[4])
    const type_name = location.pathname.split("/")[4]

    useEffect(()=>{
	const fetchItemType = async () =>{
	    try{
		const res = await axios.get("http://localhost:8080/item-types/"+type_name)
		//console.log(res)

		setItemType(res.data[0])
	    }catch(err){
		console.log(err)
	    }
	};
	fetchItemType();
    }, [type_name]);

    useEffect(()=>{
	const fetchDietaryFlags = async () =>{
	    try{
		const res = await axios.get("http://localhost:8080/dietary-flags/"+type_name)
		console.log(res)
		setDietaryFlags(res.data)
	    }catch(err){
		console.log(err)
	    }
	};
	fetchDietaryFlags();
    }, [type_name]);
    
    const handleClick = async e =>{
	e.preventDefault()
	
	try{
	    const res = await axios.put("http://localhost:8080/item-types/"+type_name, itemType)
	    if(dfs_changed){

		// delete existing dietary flags for this item type
		const res = await axios.delete("http://localhost:8080/dietary-flags/"+type_name)
		for(let i=0; i<df2.length; i++){ // add each new dietary flag the user entered
		    const data = {item_type_name: type_name, dietary_flag: df2[i]}
		    await axios.post("http://localhost:8080/dietary-flags/"+type_name, data)
		}
	    }
	    if (res.data === "Item type updated successfully."){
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
	e.target.value = (e.target.type === "checkbox" ? e.target.checked : e.target.value)
	setItemType((prev) => ({...prev, [e.target.name]: e.target.value}));
	if(e.target.type === "checkbox")
	    e.target.checked  = (e.target.checked === 1 ? 0 : 1)
	if(e.target.name === "dietary_flags"){
	    df2 = e.target.value.split(",")
	    dfs_changed = true
	}
    };


    //console.log(itemType)
    //console.log(dietaryFlags)

    // convert dietaryFlags into an array so it can be displayed
    let df = []
    for (let i=0; i<dietaryFlags.length; i++){
	df.push(dietaryFlags[i].dietary_flag);
    };

    //console.log(df)
    
    return (
	<div className='form'>
	    <h1>Edit Item Type: {itemType.type_name}</h1>
	    <p> Unit Quantity: 
		<input type="number" defaultValue={itemType.unit_quantity} onChange={handleChange} name="unit_quantity"/>
	    <input type="text" placeholder={itemType.measurement_unit === null ? itemType.type_name : itemType.measurement_unit} onChange={handleChange} name="measurement_unit"/></p>
	    <p>Perishable: <input type="checkbox" checked={itemType.perishable===1 || itemType.perishable==="true"} onChange={handleChange} name="perishable" /> </p>
	    <p>Proper Storage Type: <input type="text" placeholder={itemType.storage_type_name == null ? "any" : itemType.storage_type_name} onChange={handleChange} name="storage_type_name"/></p>
	    <p>Dietary Flags: <input type="text" placeholder={df} onChange={handleChange} name="dietary_flags"/></p>
	    <button className="formButton" onClick={handleClick}>Update</button>
	</div>
    )
}

export default EditItemType
