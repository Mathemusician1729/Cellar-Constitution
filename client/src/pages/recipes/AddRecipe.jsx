import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const fetchList = async (address, setter) => {
  try{
    const res = await axios.get("http://localhost:8080/" + address)
    if (Array.isArray(res.data)) { setter(res.data) }
    else { console.log(res.data) }
  } catch(err) { 
    console.log(err) 
  }
};

const AddRecipe = () => {
  const [itemTypes, setItemTypes] = useState([])
  const [recipes, setRecipes] = useState([])
  const [recipeName, setRecipeName] = useState("")
  const [error, setError] = useState("")
  const navigate = useNavigate()

  useEffect(()=> {
    fetchList("Item-types", setItemTypes);
    fetchList("Recipes", setRecipes);
  }, []);

  useEffect(()=> {
    setError("")
  }, [recipeName]);

  // a recipe must be an item type
  const available = itemTypes.filter(t => !recipes.some(r=>r.item_type_name === t.type_name))

  const onClick = async e => {
    e.preventDefault()
    setError("")
    if (recipeName === "") { return setError("Select what the recipe makes.")}
    
    try{
      const res = await axios.post("http://localhost:8080/Recipes", 
        {item_type_name: recipeName})
      if (res.data.sqlMessage) { return setError(res.data.sqlMessage) }
      navigate("/staff/recipes")
    } catch(err) {
      console.log(err)
      setError("Cannot reach the server.")
    }
  }
  
  return (
    <div>
      <h1>Add a recipe</h1>
      <Link to="/staff/recipes">Back to recipes</Link>

      <div className="form">
        <h3>Recipe makes</h3>
        <select value={recipeName} onChange={e=>setRecipeName(e.target.value)}>
          <option value="">Choose an item type</option>
          {available.map(t=> (
            <option key={t.type_name} value={t.type_name}>{t.type_name}</option>
          ))}
        </select>

        {error && <p style={{color: "red"}}>{error}</p>}
        <button className="formButton" onClick={onClick}>Save recipe</button>
      </div>
    </div>
  )
}

export default AddRecipe
