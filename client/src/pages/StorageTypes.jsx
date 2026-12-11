import React from 'react'
import { useEffect } from 'react'
import { useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

const StorageTypes = () => {
    const [storageTypes, setStorageTypes] = useState([])

    useEffect(()=>{
	const fetchAllStorageTypes = async() =>{
	    try{
		const res = await axios.get("http://localhost:8080/storage-types")
		console.log(res)
		setStorageTypes(res.data);
	    }catch(err){
		console.log(err)
	    }
	};
	fetchAllStorageTypes();
    }, []);

    const handleDelete = async (type_name) =>{
	try{
	    await axios.delete("http://localhost:8080/storage-types/"+type_name)
	    window.location.reload()
	}catch(err){
	    console.log(err)
	}
    }
    
    return( 
    <div>
	 <h1>Storage Types</h1>
	 <div className="storageTypes">
	     {storageTypes.map(storage_type=>(
		 <div className="storage_type" key={storage_type.type_name}>
	      	    <h2>{storage_type.type_name}</h2>
	      	     <p>Temperature: {storage_type.temperature}°C</p>
		     <button className="delete" onClick={()=>handleDelete(storage_type.type_name)}>Delete</button>
		     <button className="edit"><Link to={`/storage-types/edit/${storage_type.type_name}`}>Update</Link></button>
	 	</div>
	     ))}
	 </div>
	<button><Link to="/storage-types/add">Add new storage type</Link></button>
	<button><Link to="/storages">View storages</Link></button>
	<button><Link to="/inventory">Back to inventory</Link></button>
    </div> )	    
	     };

export default StorageTypes
