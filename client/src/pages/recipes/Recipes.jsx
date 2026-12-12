import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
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

const Recipes = () => {
  const [recipes, setRecipes] = useState([])
  const [selected, setSelected] = useState("") // the selected recipe
  const [ingredients, setIngredients] = useState([])
  const [flags, setFlags] = useState([]) // dietary flags
  const [error, setError] = useState("")

  useEffect(()=> {
    fetchList("Recipes", setRecipes);
  }, []);

  // this reruns everytime a new recipe is selected
  useEffect(()=> {
    setIngredients([])
    setFlags([])

    if (selected === "") { return }

    const name = encodeURIComponent(selected) // encodeURIComponent allows slashes and whitespace 
    fetchList(`Recipes/${name}/Ingredients`, setIngredients);
    fetchList(`Recipes/${name}/Flags`, setFlags)
  }, [selected]);

  useEffect(()=> {
    setError("")
  }, [selected]);

  const removeIngredient = async (ingredientName) => {
    setError("")
    try{
      const res = await axios.delete(
        `http://localhost:8080/Recipes/${encodeURIComponent(selected)}/Ingredients/${encodeURIComponent(ingredientName)}`
      )
      if (res.data.sqlMessage) { return setError(res.data.sqlMessage) }
      fetchList(`Recipes/${encodeURIComponent(selected)}/Ingredients`, setIngredients)
      } catch(err) {
        console.log(err)
        setError("Cannot reach the server.")
    }
  }

  const removeFlag = async (flag) => {
    setError("")
    try{
      const res = await axios.delete(
        `http://localhost:8080/Recipes/${encodeURIComponent(selected)}/Flags/${encodeURIComponent(flag)}`
      )
      if (res.data.sqlMessage) { return setError(res.data.sqlMessage) }
      fetchList(`Recipes/${encodeURIComponent(selected)}/Flags`, setFlags)
      } catch(err) {
        console.log(err)
        setError("Cannot reach the server.")
    }
  }

  const deleteRecipe = async () => {
    if (!window.confirm(`Delete the recipe for ${selected}?`)) { return }
    setError("")
    try{
      const res = await axios.delete(
        `http://localhost:8080/Recipes/${encodeURIComponent(selected)}`
      )
      if (res.data !== "Recipe successfully deleted.") { return setError(res.data.sqlMessage || res.data) }
      setSelected("")
      fetchList("Recipes", setRecipes) // reloads recipe buttons
      } catch(err) {
        console.log(err)
        setError("Cannot reach the server.")
    }
  }

    return (
      <div>
        <h1>Recipes</h1>
        <Link to="/staff/recipes/add">+ Add recipe</Link>

        <div className="form">
          <h3>All recipes</h3>
          {recipes.length === 0 && <p>No recipes yet.</p>}
          <div className="navButtons">
            {recipes.map(r=> (
              <button key={r.item_type_name} className={selected === r.item_type_name ? "navButton selected" : "navButton"}
                      onClick={()=>setSelected(r.item_type_name)}>
                {r.item_type_name}
              </button>
            ))}
          </div>
        </div>
        {selected && (
            <div className="form">
                <h2>{selected}</h2>
                <h3>Ingredients</h3>

                {ingredients.length === 0 ? <p>No ingredients.</p> : (
                  <table>
                    <thead>
                      <tr>
                        <th>Ingredient</th>
                        <th>Quantity</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {ingredients.map(i=> (
                        <tr key={i.ingredient_name}>
                          <td>{i.ingredient_name}</td>
                          <td>{i.quantity}</td>
                          <td>
                            <button onClick={()=>removeIngredient(i.ingredient_name)}>Remove</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                <h3>Dietary flags</h3>
                {flags.length === 0 ? <p>None.</p> : (
                  <ul>
                    {flags.map(f=> (
                      <li key={f.dietary_flag}>
                        {f.dietary_flag}{" "}
                        <button onClick={()=>removeFlag(f.dietary_flag)}>Remove</button>
                      </li>
                    ))}
                  </ul>
                )}

                {error && <p style={{color: "red"}}>{error}</p>}
                <button className="formButton" onClick={deleteRecipe}>Delete recipe</button>
            </div>
          )}
      </div>
    )
};

export default Recipes
