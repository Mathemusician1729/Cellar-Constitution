import React from 'react'
import { useEffect } from 'react'
import { useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

const Storages = () => {
    const [storages, setStorages] = useState([])

    useEffect(()=>{
	const fetchAllStorages = async() =>{
	    try{
		const res = await axios.get("http://localhost:8080/storages")
		console.log(res)
		setStorages(res.data);
	    }catch(err){
		console.log(err)
	    }
	};
	fetchAllStorages();
    }, []);

    const handleDelete = async (storage_name) =>{
	try{
	    await axios.delete("http://localhost:8080/storages/"+storage_name)
	    window.location.reload()
	}catch(err){
	    console.log(err)
	}
    }
    
    return( 
	<div>
	    <h1>Storages</h1>
	    <div className="storages">
		{storages.map(storage=>(
		    <div className="storage" key={storage.storage_name}>
	      		<h2>{storage.storage_name}</h2>
	      		<p>Storage Type: {storage.type_name}</p>
			<p>Capacity: {storage.capacity}L</p>
	     		<p>Location: {storage.location}</p>
			<button className="delete" onClick={()=>handleDelete(storage.storage_name)}>Delete</button>
			<button className="edit"><Link to={`/storages/edit/${storage.storage_name}`}>Update</Link></button>
	 	    </div>
		))}
	    </div>
	    <div className="navButtons">
		
		<button className="navButton"><Link to="/storages/add">Add new storage</Link></button>
		<button className="navButton"><Link to="/storage-types">View storage types</Link></button>
		<button className="navButton"><Link to="/inventory">Back to inventory</Link></button>
	    </div>
	    
	</div> )	    
};

export default Storages

//display temperature
//(figure out how foreign keys work)
