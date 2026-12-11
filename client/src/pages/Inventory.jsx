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
 	 <div className="storedItems">
 	     {storedItems.map(stored_item=>(
		 <div className="stored_item" key={stored_item.id}>
 	      	    <h2>{stored_item.item_type_name}</h2>
 	      	     <p>Batch ID: {stored_item.batch_id}</p>
 	     	     <p>Quantity: {stored_item.quantity}</p>
		     <p>Date received: {stored_item.date_received == null ? "[null]" : (new Date(stored_item.date_received)).toDateString()}</p>
 		     <button className="delete" onClick={()=>handleDelete(stored_item.batch_id)}>Delete</button>
 		     <button className="edit"><Link to={`/inventory/edit/${stored_item.batch_id}`}>Update</Link></button>
 	 	</div>
 	     ))}
 	 </div>
 	<button><Link to="/inventory/add">Add new item</Link></button>
	<button><Link to="/item-types">View item types</Link></button>
	<button><Link to="/storages">View Storages</Link></button>
	<button><Link to="/storage-types">View storage types</Link></button>
	<button><Link to="/">"</Link></button>
     </div> )	    
	     };

export default Inventory

// Display item type info
