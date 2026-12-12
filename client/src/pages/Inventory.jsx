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
		console.log(res)
		setStoredItems(res.data);
	    }catch(err){
		console.log(err)
	    }
	};
	fetchAllStoredItems();
    }, []);

    const handleDelete = async (id) =>{
	try{
	    await axios.delete("http://localhost:8080/inventory/"+id)
	    window.location.reload()
	}catch(err){
	    console.log(err)
	}
    }
    
    return(
	<div>
 	    <h1>Inventory</h1>
	    <table cellspacing="0" cellpadding="0" border="0">
		<thead>
		    <tr>
			<th scope="col">Batch ID</th>
			<th scope="col">Item Type</th>	
			<th scope="col">Quantity</th>
			<th scope="col">Date Received</th>
			<th scope="col">Edit</th>
			<th scope="col">Delete</th>
		    </tr>
		</thead>
 		<tbody className="storedItems">
 		    {storedItems.map(storedItem=>(
			<tr className="storedItem" key={storedItem.id}>			
			    <th scope="row">{storedItem.batch_id}</th>
 	      		    <td>{storedItem.item_type_name}</td>
 	     		    <td>{storedItem.quantity}</td>
			    <td>{storedItem.date_received == null ? "[null]" : (new Date(storedItem.date_received)).toDateString()}</td>
 			    <td><button className="edit"><Link to={`/inventory/edit/${storedItem.batch_id}`}>Edit</Link></button></td>
			    <td><button className="delete" onClick={()=>handleDelete(storedItem.batch_id)}>Delete</button></td>
 	 		</tr>
 		    ))}
 		</tbody>

	    </table>
    	    <div className="navButtons">
 		<button className="navButton"><Link to="/inventory/add">Add new item</Link></button>
		<button className="navButton"><Link to="/item-types">View item types</Link></button>
		<button className="navButton"><Link to="/storages">View Storages</Link></button>
		<button className="navButton"><Link to="/storage-types">View storage types</Link></button>
		<button className="navButton"><Link to="/">Home</Link></button>
	    </div>
	</div>
    )	    
};

export default Inventory

// Display item type info
