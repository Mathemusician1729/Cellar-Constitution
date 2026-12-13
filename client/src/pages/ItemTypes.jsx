import React from 'react'
import { useEffect } from 'react'
import { useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

const ItemTypes = () => {
    const [itemTypes, setItemTypes] = useState([])

    useEffect(()=>{
	const fetchAllItemTypes = async() =>{
	    try{
		const res = await axios.get("http://localhost:8080/item-types")
		//console.log(res)
		setItemTypes(res.data);
	    }catch(err){
		console.log(err)
	    }
	};
	fetchAllItemTypes();
    }, []);

    // Dietary flags for all item types
    const [dietaryFlags, setDietaryFlags] = useState([])

    useEffect(()=>{
	const fetchAllDietaryFlags = async() => {
	    try{
		const res = await axios.get("http://localhost:8080/dietary-flags")
		//console.log(res)
		setDietaryFlags(res.data)
		
	    }catch(err){
		console.log(err)
	    }
	};
	fetchAllDietaryFlags();
    }, [])

    // easy access to specific item type's dietary flag
    const getDietaryFlags = (type_name) =>{
	let df=[]
	dietaryFlags.forEach (function(value, key) {
	    if(value.item_type_name === type_name){
		df.push(value.dietary_flag)
	    }
	    
	})
	return df
    }
    
    const handleDelete = async (type_name) =>{
	try{
	    await axios.delete("http://localhost:8080/item-types/"+type_name)
	    window.location.reload()
	}catch(err){
	    console.log(err)
	}
    }

    //console.log(dietaryFlags)
    
    return( 
	<div>
	    <h1>Item Types</h1>
	    <table className="itemTypes">
		<thead>
		    <tr>
			<th scope="col">Item Type Name</th>
			<th scope="col">Unit Quantity</th>
			<th scope="col">Perishable</th>
			<th scope="col">Proper Storage</th>
			<th scope="col">Dietary flags</th>
			<th scope="col">Nutrition Facts</th>
			<th scope="col">Recipes</th>
			<th scope="col">Edit</th>
			<th scope="col">Delete</th>
		    </tr>
		</thead>
		<tbody>
		    {itemTypes.map(itemType=>(
			<tr className="itemType" key={itemType.type_name}> 
	      		    <th scope="row">{itemType.type_name}</th>
	      		    <td>{itemType.unit_quantity} {itemType.measurement_unit == null ? itemType.type_name : itemType.measurement_unit}</td>
			    <td>{(itemType.perishable == 1) ? "yes" : "no"}</td>
	     		    <td>{itemType.storage_type_name == null ? "—" : itemType.storage_type_name}</td>
			    <td>{getDietaryFlags(itemType.type_name).toString() === "" ? "—" : getDietaryFlags(itemType.type_name).toString()}</td>
			    <td><Link to={`/staff/nutrition-facts/${itemType.type_name}`}>Nutrition Facts</Link></td>
			    <td>[used-in link here]</td>
			    <td><button className="edit"><Link to={`/staff/item-types/edit/${itemType.type_name}`}>Update</Link></button></td>
			    <td><button className="delete" onClick={()=>handleDelete(itemType.type_name)}>Delete</button></td>	
	 		</tr>
		    ))}
		</tbody>
	    </table>

	    <div className="navButtons">
		<button className="navButton"><Link to="/staff/item-types/add">Add new item type</Link></button>
		<button className="navButton"><Link to="/staff/storage-types">View storage types</Link></button>
		<button className="navButton"><Link to="/staff/inventory">Back to inventory</Link></button>
	    </div>
	    
	</div> )	    
};

export default ItemTypes
