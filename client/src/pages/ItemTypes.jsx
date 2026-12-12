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
		console.log(res)
		setItemTypes(res.data);
	    }catch(err){
		console.log(err)
	    }
	};
	fetchAllItemTypes();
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
	    <div className="itemTypes">
		{itemTypes.map(itemType=>(
		    <div className="itemType" key={itemType.type_name}>
	      		<h2>{itemType.type_name}</h2>
	      		<p>Quantity: {itemType.unit_quantity} {itemType.measurement_unit}</p>
			<p>Perishable: {(itemType.perishable == true) ? "yes" : "no"}</p>
	     		<span>Proper Storage: {itemType.storage_type_name == null ? "[any]" : itemType.storage_type_name}</span>
			<button className="delete" onClick={()=>handleDelete(itemType.type_name)}>Delete</button>
			<button className="edit"><Link to={`/item-types/edit/${itemType.type_name}`}>Update</Link></button>
	 	    </div>
		))}
	    </div>

	    <div className="navButtons">
		<button className="navButton"><Link to="/item-types/add">Add new item type</Link></button>
		<button className="navButton"><Link to="/storage-types">View storage types</Link></button>
		<button className="navButton"><Link to="/inventory">Back to inventory</Link></button>
	    </div>
	    
	</div> )	    
};

export default ItemTypes
