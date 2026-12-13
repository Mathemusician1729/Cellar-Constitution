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
	    <table className="storageTypes">
		<thead>
		    <tr>
			<th scope="col">Storage Type Name</th>
			<th scope="col">Temperature</th>
			<th scope="col">Edit</th>
			<th scope="col">Delete</th>
		    </tr>
		</thead>
		<tbody>
		    {storageTypes.map(storageType=>(
			<tr className="storageType" key={storageType.type_name}>
	      		    <th scope="row">{storageType.type_name}</th>
	      		    <td>{storageType.temperature}°C</td>
			    <td><button className="edit"><Link to={`/staff/storage-types/edit/${storageType.type_name}`}>Update</Link></button></td>
			    <td><button className="delete" onClick={()=>handleDelete(storageType.type_name)}>Delete</button></td>
	 		</tr>
		    ))}
		</tbody>
	    </table>
	    <div className="navButtons">
		<button className="navButton"><Link to="/staff/storage-types/add">Add new storage type</Link></button>
		<button className="navButton"><Link to="/staff/storages">View storages</Link></button>
		<button className="navButton"><Link to="/staff/inventory">Back to inventory</Link></button>
	    </div>
	</div> )	    
};

export default StorageTypes
