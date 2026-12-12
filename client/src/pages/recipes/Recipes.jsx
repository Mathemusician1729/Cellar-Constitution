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
  const [selected, setSelected] = useState("")

  useEffect(()=> {
    fetchList("Recipes", setRecipes)
  }, []);

    return (
      <div>
        <h1>Recipes</h1>
        <Link to="/staff/recipes/add">+ Add recipe</Link>

        <div className="form">
          <h3>All recipes</h3>
          {recipes.length === 0 && <p>No recipes yet.</p>}
          <div className="navButtons">
            {recipes.map(r=> {
              <button key={r.item_type_name} className={selected === r.item_type_name ? "navButton selected" : "navButton"}
                      onClick={()=>setSelected(r.item_type_name)}>
                {r.item_type_name}
              </button>
            })}
          </div>
          {selected && <p>Selected: <b>{selected}</b></p>}
        </div>
      </div>
    )
};

export default Recipes
