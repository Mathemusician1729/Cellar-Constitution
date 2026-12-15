import React from 'react';
import { useEffect } from "react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { Link } from 'react-router-dom';

const EditNutritionFact = () => {

    const [itemType,setItemType] = useState({
	type_name:"",
	unit_quantity: null,
	measurement_unit: "",
	perishable: null,
	storage_type_name: ""
    });

    const navigate = useNavigate()
    const location = useLocation()

    //console.log(location.pathname.split("/")[2])
    const item_type_name = location.pathname.split("/")[3]
    const nutrient_value = location.pathname.split("/")[4]

    useEffect(()=>{
	const fetchItemType = async () =>{
	    try{
		const res = await axios.get("http://localhost:8080/item-types/"+item_type_name)
		console.log(res)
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
	measurement_unit: null
    })

    useEffect(()=>{
	const fetchNutritionFact = async () =>{
	    try{
		const res = await axios.get("http://localhost:8080/nutrition-facts/"+item_type_name+"/"+nutrient_value)
		console.log(res)
		setNutritionFact(res.data[0])
	    }catch(err){
		console.log(err)
	    }
	};
	fetchNutritionFact();
    }, [item_type_name, nutrient_value]);

    
    const handleClick = async e =>{
	e.preventDefault()
	try{
	    const res = await axios.put("http://localhost:8080/nutrition-facts/"+item_type_name+"/"+nutrient_value, nutritionFact)
	    console.log(res)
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
	<div className='for'>
	    <h1>Edit nutrition fact "{nutrient_value}" for {item_type_name} ({itemType.unit_quantity} {itemType.measurement_unit == null ? itemType.type_name : itemType.measurement_unit}) </h1>	    <p>Quantity: <input type="number" inputMode="decimal" defaultValue={nutritionFact.quantity} onChange={handleChange} name="quantity"/></p>
	    <p>Measurement unit (leave blank for calories): <input type="text" placeholder={nutritionFact.measurement_unit} onChange={handleChange} name="measurement_unit"/></p>
	    <button className="formButton" onClick={handleClick}>Add</button>
	</div>
    )
}

export default EditNutritionFact
