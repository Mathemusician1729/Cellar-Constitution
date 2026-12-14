import React from 'react'
import { useEffect } from 'react'
import { useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

const Inventory = () => {
    const [storedItems, setStoredItems] = useState([])

    useEffect(()=>{
	const fetchAllStoredItems = async() =>{
	    try{
		const res = await axios.get("http://localhost:8080/inventory")
		setStoredItems(Array.isArray(res.data) ? res.data : [])
	    } catch(err){
			console.log(err)
			setStoredItems([])
	    }
	};
	fetchAllStoredItems();
    }, []);

    const handleDelete = async (id) =>{
	try{
	    await axios.delete("http://localhost:8080/inventory/"+id)
	    window.location.reload()
	} catch(err){
	    console.log(err)
	}
    }

    // Dietary flags for every item type
    const [dietaryFlags, setDietaryFlags] = useState([])

    useEffect(()=>{
	const fetchAllDietaryFlags = async() => {
	    try{
		const res = await axios.get("http://localhost:8080/dietary-flags")
		setDietaryFlags(Array.isArray(res.data) ? res.data : [])
		
	    }catch(err){
		console.log(err)
		setDietaryFlags([])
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
    
    return(
	<div>
 	    <h1>Inventory</h1>
 	    <table className="storedItems">
		<thead>
		    <tr>
			<th scope="col">Batch ID</th>
			<th scope="col">Item Type</th>	
			<th scope="col">Quantity</th>
			<th scopt="col">Unit Quantity</th>
			<th scopt="col">Storage</th>
			<th scope="col">Date Received</th>
			<th scope="col">Dietary Flags</th>
			<th scope="col">Nutrition Facts</th>
			<th scope="col">Perishable</th>
			<th scope="col">Expiration Date</th>
			<th scope="col">Edit</th>
			<th scope="col">Delete</th>
		    </tr>
		</thead>
		<tbody>
 		    {storedItems.map(storedItem=>(
			<tr className="storedItem" key={storedItem.batch_id}>			
			    <th scope="row">{storedItem.batch_id}</th>
 	      		    <td>{storedItem.item_type_name}</td>
 	     		    <td>{storedItem.quantity}</td>
			    <td>{storedItem.unit_quantity} {storedItem.measurement_unit == null ? storedItem.item_type_name : storedItem.measurement_unit}</td>
			    <td>{storedItem.storage_name === null || storedItem.storage_name === "" ? "—" : storedItem.storage_name}</td>
			    <td>{storedItem.date_received == null ? "—" : (new Date(storedItem.date_received)).toDateString()}</td>
			    <td>{getDietaryFlags(storedItem.item_type_name).toString() === "" ? "—" : getDietaryFlags(storedItem.item_type_name).toString()}</td>
			    <td><Link to={`/staff/nutrition-facts/${storedItem.item_type_name}`}>Nutrition Facts</Link></td>
			    <td>{storedItem.perishable == 1 ? "yes" : "no"}</td>
			    <td>{storedItem.expiration_date == null ? "—" : (new Date(storedItem.expiration_date)).toDateString()}</td>
 			    <td><button className="edit"><Link to={`/staff/inventory/edit/${storedItem.batch_id}`}>Edit</Link></button></td>
			    <td><button className="delete" onClick={()=>handleDelete(storedItem.batch_id)}>Delete</button></td>
 	 		</tr>
 		    ))}
 		</tbody>
	    </table>
    	    <div className="navButtons">
 		<button className="navButton"><Link to="/staff/inventory/add">Add new item</Link></button>
		<button className="navButton"><Link to="/staff/item-types">View item types</Link></button>
		<button className="navButton"><Link to="/staff/storages">View Storages</Link></button>
		<button className="navButton"><Link to="/staff/storage-types">View storage types</Link></button>
		<button className="navButton"><Link to="/staff">Home</Link></button>
	    </div>
	</div>
    )	    
};

export default Inventory
