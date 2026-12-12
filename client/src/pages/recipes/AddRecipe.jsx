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
  const [ingredients, setIngredients] = useState([{ ingredient_name: "", quantity: 1 }]) // one row by default
  const [flags, setFlags] = useState([])
  const [newFlag, setNewFlag] = useState("")
  const navigate = useNavigate()

  useEffect(()=> {
    fetchList("Item-types", setItemTypes);
    fetchList("Recipes", setRecipes);
  }, []);

  useEffect(()=> {
    setError("")
  }, [recipeName, ingredients, flags]);

  // a recipe must be an item type
  const available = itemTypes.filter(t => !recipes.some(r=>r.item_type_name === t.type_name))

  /* ingredients */
  const addIngredientRow = () => {
    setIngredients((prev)=> [...prev, { ingredient_name: "", quantity: 1 }])
  }
  const removeIngredientRow = (index) => {
    setIngredients((prev)=> prev.filter((row, i)=> i !== index))
  }
  const changeIngredientRow = (index, field, value) => {
    setIngredients((prev)=> prev.map((row, i)=> i === index ? {...row, [field]: value} : row))
  }

  /* dietary flags */
  const addFlag = () => {
    const flag = newFlag.trim()
    if (flag === "") { return }
    if (flags.some(f=> f.toLowerCase() === flag.toLowerCase())) { return setError(`${flag} is already added.`)}
    setFlags((prev)=> [...prev, flag])
    setNewFlag("")
  }
  const removeFlag = (flag) => {
    setFlags((prev) => prev.filter(f=> f !== flag))
  }

  const onClick = async e => {
    e.preventDefault()
    setError("")
    if (recipeName === "") { return setError("Select what the recipe makes.")}
    if (ingredients.length === 0) { return setError("Need at least one ingredient.")}
    
    // edge cases
    for (const row of ingredients) {
      if (row.ingredient_name === "") { return setError("Select an item for every ingredient row.")}
      if (row.ingredient_name === recipeName) { return setError("Cannot use a recipe as its own ingredient.")}
      if (!(Number(row.quantity) >= 1)) { return setError(`${row.ingredient_name} needs quantity of at least 1.`)}
    }

    const names = ingredients.map(row=> row.ingredient_name)
    if (new Set(names).size !== names.length) { return setError("An ingredient is listed more than once.")}

    const name = encodeURIComponent(recipeName)
    try{
      let res = await axios.post("http://localhost:8080/Recipes", 
        { item_type_name: recipeName })
      if (res.data.sqlMessage) { return setError(res.data.sqlMessage) }

      for (const row of ingredients) {
        res = await axios.post(`http://localhost:8080/Recipes/${name}/Ingredients`, row)
        if (res.data.sqlMessage) { return setError(`${row.ingredient_name}: ${res.data.sqlMessage}`)}
      }

      for (const flag of flags) {
        res = await axios.post(`http://localhost:8080/Recipes/${name}/Flags`, { dietary_flag: flag })
        if (res.data.sqlMessage) { return setError(`${flag}: ${res.data.sqlMessage}`)}
      }
      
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

        <h3>Ingredients</h3>
        {ingredients.map((row, index)=> (
          <div key={index}>
            <select value={row.ingredient_name} 
                    onChange={e=>changeIngredientRow(index, "ingredient_name", e.target.value)}>
              <option value="">Choose an ingredient</option>
              {itemTypes.map(t=> (
                <option key={t.type_name} value={t.type_name}>{t.type_name}</option>
              ))}
            </select>

            {" "}
            <input type="number" min="1" value={row.quantity} onChange={e=>changeIngredientRow(index, "quantity", e.target.value)}/>
            {" "}
            
            <button onClick={()=>removeIngredientRow(index)}>Remove</button>
          </div>
        ))}

        <button onClick={addIngredientRow}>+ Add ingredient</button>

        <h3>Dietary flags</h3>
        <div>
          <input type="text" placeholder="e.g. Vegan" value={newFlag} onChange={e=>setNewFlag(e.target.value)}/>

          {" "}
          <button onClick={addFlag}>Add flag</button>
        </div>

        {flags.length > 0 && (
          <ul>
            {flags.map(f=> (
              <li key={f}>
                {f}{" "}
                <button onClick={()=>removeFlag(f)}>Remove</button>
              </li>
            ))}
          </ul>
        )}

        {error && <p style={{color: "red"}}>{error}</p>}
        <button className="formButton" onClick={onClick}>Save recipe</button>
      </div>
    </div>
  )
}

export default AddRecipe
