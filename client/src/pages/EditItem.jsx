import React from 'react';
import { useEffect } from "react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

const EditItem = () => {
    const [item,setItem] = useState({
	item_type_name:"",
	quantity: null,
	date_received: null,
	    });
    
    const navigate = useNavigate()
    const location = useLocation()

    //console.log(location.pathname.split("/")[3])
    const batch_id = location.pathname.split("/")[3]

    useEffect(()=>{
	const fetchItem = async (itemName) =>{
	    try{
		const res = await axios.get("http://localhost:8080/inventory/"+batch_id)
		//console.log(res)
		setItem(res.data[0])
	    }catch(err){
		console.log(err)
	    }
	};
	fetchItem();
    }, []);

    const handleClick = async e =>{
	e.preventDefault()
	try{
	    await axios.put("http://localhost:8080/inventory/"+batch_id, item)
	    navigate("/inventory")
	}
	catch(err){
	    console.log(err)
	}
	
    }
    const handleChange = (e) => {
	// if(e.target.type == "date" && e.target.date_received == null) {
	//     e.target.value =null;
	// }

	setItem((prev) => ({...prev, [e.target.name]: e.target.value}));

    };


    console.log(item)
    return (
	<div className='form'>
	    <div className="item">
		<h1>Edit Batch Id: {item.batch_id}</h1>
		<input type="text" placeholder={item.item_type_name} onChange={handleChange} name="item_type_name"/>
		<input type="number" placeholder={item.quantity} onChange={handleChange} name="quantity"/>
		
		<input type="date" placeholder={new Date(item.date_received).toLocaleDateString('en-CA')} onChange={handleChange} name="date_received"/>
	    </div>
	    <button className="formButton" onClick={handleClick}>Update</button>
	</div>
    )
}

export default EditItem

//temperature
// I guess we can just accept that you can't nullify dates, for now.
