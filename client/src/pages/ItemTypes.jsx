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
		{itemTypes.map(item_type=>(
		    <div className="item_type" key={item_type.type_name}>
	      		<h2>{item_type.type_name}</h2>
	      		<p>Quantity: {item_type.unit_quantity} {item_type.measurement_unit}</p>
			<p>Perishable: {(item_type.perishable == true) ? "yes" : "no"}</p>
	     		<span>Proper Storage: {item_type.storage_type_name == null ? "[any]" : item_type.storage_type_name}</span>
			<button className="delete" onClick={()=>handleDelete(item_type.type_name)}>Delete</button>
			<button className="edit"><Link to={`/item-types/edit/${item_type.type_name}`}>Update</Link></button>
	 	    </div>
		))}
	    </div>
	    <button><Link to="/item-types/add">Add new item type</Link></button>
	    <button><Link to="/storage-types">View storage types</Link></button>
	    <button><Link to="/inventory">Back to inventory</Link></button>

	    
	</div> )	    
};

export default ItemTypes
