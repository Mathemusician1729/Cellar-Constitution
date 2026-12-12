import React from 'react'
import { useEffect } from 'react'
import { useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

const ItemTypes = () => {
    const [dietaryFlags, setDietaryFlags] = useState([])

    useEffect(()=>{
	const fetchAllDietaryFlags = async() =>{
	    try{
		const res = await axios.get("http://localhost:8080/item-types")
		console.log(res)
		setDietaryFlags(res.data);
	    }catch(err){
		console.log(err)
	    }
	};
	fetchAllDietaryFlags();
    }, []);

    const handleDelete = async (type_name) =>{
	try{
	    await axios.delete("http://localhost:8080/item-types/"+type_name)
	    window.location.reload()
	}catch(err){
	    console.log(err)
	}
    }
    
    return( 
	<div>
	    <h1>Item Types</h1>
	    <table className="dietaryFlags">
		<thead>
		    <th scope="col">Item Type Name</th>
		    <th scope="col">Unit Quantity</th>
		    <th scope="col">Perishable</th>
		    <th scope="col">Proper Storage</th>
		    <th scope="col">Dietary flags</th>
		    <th scope="col">Recipes</th>
		    <th scope="col">Edit</th>
		    <th scope="col">Delete</th>
		</thead>
		<tbody>
		    {dietaryFlags.map(dietaryFlag=>(
			<tr className="dietaryFlag" key={dietaryFlag.type_name}>
			    
	      		    <th scope="row">{dietaryFlag.type_name}</th>
	      		    <td>Quantity: {dietaryFlag.unit_quantity} {dietaryFlag.measurement_unit}</td>
			    <td>Perishable: {(dietaryFlag.perishable == true) ? "yes" : "no"}</td>
	     		    <td>Proper Storage: {dietaryFlag.storage_type_name == null ? "[any]" : dietaryFlag.storage_type_name}</td>
			    <td>[list dietary flags inline]</td>
			    <td>[used-in link here]</td>
			    <td><button className="edit"><Link to={`/item-types/edit/${dietaryFlag.type_name}`}>Update</Link></button></td>
			    <td><button className="delete" onClick={()=>handleDelete(dietaryFlag.type_name)}>Delete</button></td>	
	 		</tr>
		    ))}
		</tbody>
	    </table>

	    <div className="navButtons">
		<button className="navButton"><Link to="/item-types/add">Add new item type</Link></button>
		<button className="navButton"><Link to="/storage-types">View storage types</Link></button>
		<button className="navButton"><Link to="/inventory">Back to inventory</Link></button>
	    </div>
	    
	</div> )	    
};

export default DietaryFlags
