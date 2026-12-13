import React from 'react';
import { useEffect } from "react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { Link } from 'react-router-dom';

const NutritionFacts = () => {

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

    const [nutritionFacts, setNutritionFacts] = useState([])

    useEffect(()=>{
	const fetchNutritionFacts = async() => {
	    try{
		const res = await axios.get("http://localhost:8080/nutrition-facts/"+item_type_name)
		//console.log(res)
		setNutritionFacts(res.data)
		
	    }catch(err){
		console.log(err)
	    }
	};
	fetchNutritionFacts();
    }, [item_type_name])

    const handleDelete = async (n_type) =>{
	try{
	    await axios.delete("http://localhost:8080/nutrition-facts/"+item_type_name+"/"+n_type)
	    window.location.reload()
	}catch(err){
	    console.log(err)
	}
    }
    
    return (
	<div>
	    <h1>Nutrition facts for {itemType.type_name} ({itemType.unit_quantity} {itemType.measurement_unit == null ? itemType.type_name : itemType.measurement_unit}) </h1>
	    <table className="nutritionFacts">	 
		<tbody>
		    {nutritionFacts.map(nutritionFact=>(
			<tr className="nutritionFact" key={nutritionFact.nutrient_type}>
			    <th scope="row">{nutritionFact.nutrient_type}</th>
			    <td>{nutritionFact.quantity}</td>
			    <td>{nutritionFact.measurement_unit}</td>
			    <td><button className="edit"><Link to={`/staff/nutrition-facts/${itemType.type_name}/${nutritionFact.nutrient_type}/edit`}>Update</Link></button></td>
			    <td><button className="delete" onClick={()=>handleDelete(nutritionFact.nutrient_type)}>Delete</button></td>
			</tr>
		    ))}
		</tbody>
	    </table>
	    <div className="navButtons">
		<button className="navButton"><Link to={`/staff/nutrition-facts/${itemType.type_name}/add`}>Add new nutrition fact for {itemType.type_name}</Link></button>
		<button className="navButton"><Link to="/staff/item-types">View item types</Link></button>
		<button className="navButton"><Link to="/staff/inventory">Back to inventory</Link></button>
	    </div>
	</div>
    )
}

export default NutritionFacts

/*

 */
