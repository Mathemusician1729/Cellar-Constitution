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
	    <table className="storages">
		<thead>
		    <th scope="col">Storage Name</th>
		    <th scope="col">Storage Type</th>
		    <th scope="col">Temperature</th>
		    <th scope="col">Capacity (L)</th>
		    <th scope="col">Location</th>
		    <th scope="col">Edit</th>
		    <th scope="col">Delete</th>
		</thead>
		<tbody>
		    {storages.map(storage=>(
			<tr className="storage" key={storage.storage_name}>
	      		    <th scope="row">{storage.storage_name}</th>
	      		    <td>Storage Type: {storage.type_name}</td>
			    <td>todo: get temp from superclass</td>
			    <td>Capacity: {storage.capacity}L</td>
	     		    <td>Location: {storage.location}</td>
			    <td><button className="edit"><Link to={`/storages/edit/${storage.storage_name}`}>Update</Link></button></td>
			    <td><button className="delete" onClick={()=>handleDelete(storage.storage_name)}>Delete</button></td>	    
	 		</tr>
		    ))}
		</tbody>
	    </table>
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
