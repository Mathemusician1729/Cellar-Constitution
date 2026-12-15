import React from 'react';
import { useEffect } from "react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { Link } from 'react-router-dom';

const AddNutritionFact = () => {

    const [itemType,setItemType] = useState({
	type_name:"",
	unit_quantity: null,
	measurement_unit: "",
	perishable: null,
	storage_type_name: ""
    });

    const navigate = useNavigate()
    const location = useLocation()

    //console.log(location.pathname.split("/")[3])
    const item_type_name = location.pathname.split("/")[3]

    useEffect(()=>{
	const fetchItemType = async () =>{
	    try{
		const res = await axios.get("http://localhost:8080/item-types/"+item_type_name)
		//console.log(res)

		setItemType(res.data[0])
	    }catch(err){
		console.log(err)
	    }
	};
	fetchItemType();
    }, [item_type_name]);


    const [nutritionFact, setNutritionFact] = useState({
	item_type_name:"",
	nutrient_type:"",
	quantity: null,
	measurement_unit: ""
    })

    const handleClick = async e =>{
	e.preventDefault()
	try{
	    await axios.post("http://localhost:8080/nutrition-facts/"+item_type_name, nutritionFact)
	    navigate("/staff/nutrition-facts/"+item_type_name)
	}
	catch(err){
	    console.log(err)
	}	
    }

    const handleChange = (e) => {
	
	setNutritionFact((prev) => ({...prev, [e.target.name]: e.target.value}));
    };

    //console.log(nutritionFact)

    return (
	<div className='form'>
	    <h1>Add nutrition fact for {itemType.type_name} ({itemType.unit_quantity} {itemType.measurement_unit == null ? itemType.type_name : itemType.measurement_unit}) </h1>
	    <input type="text" placeholder='nutrient type' onChange={handleChange} name="nutrient_type"/>
	    <input type="number" placeholder='quantity' onChange={handleChange} name="quantity"/>
	    <input type="text" placeholder='measurement unit (leave blank for calories)' onChange={handleChange} name="measurement_unit"/>
	    <button className="formButton" onClick={handleClick}>Add</button>
	</div>
    )
}

export default AddNutritionFact
