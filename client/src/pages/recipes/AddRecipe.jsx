import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const fetchList = async (address, setter) => {
  try {
    const res = await axios.get("http://localhost:8080/" + address);
    if (Array.isArray(res.data)) {
      setter(res.data);
    } else {
      console.log(res.data);
    }
  } catch (err) {
    console.log(err);
  }
};

const AddRecipe = () => {
  const [itemTypes, setItemTypes] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [recipeName, setRecipeName] = useState("");
  const [error, setError] = useState("");
  const [ingredients, setIngredients] = useState([
    { ingredient_name: "", quantity: 1 },
  ]); // one row by default
  const [flags, setFlags] = useState([]);
  const [newFlag, setNewFlag] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchList("Item-types", setItemTypes);
    fetchList("Recipes", setRecipes);
  }, []);

  useEffect(() => {
    setError("");
  }, [recipeName, ingredients, flags]);

  // a recipe must be an item type
  const available = itemTypes.filter(
    (t) => !recipes.some((r) => r.item_type_name === t.type_name),
  );

  /* ingredients */
  const addIngredientRow = () => {
    setIngredients((prev) => [...prev, { ingredient_name: "", quantity: 1 }]);
  };
  const removeIngredientRow = (index) => {
    setIngredients((prev) => prev.filter((row, i) => i !== index));
  };
  const changeIngredientRow = (index, field, value) => {
    setIngredients((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  };

  /* dietary flags */
  const addFlag = () => {
    const flag = newFlag.trim();
    if (flag === "") {
      return;
    }
    if (flags.some((f) => f.toLowerCase() === flag.toLowerCase())) {
      return setError(`${flag} is already added.`);
    }
    setFlags((prev) => [...prev, flag]);
    setNewFlag("");
  };
  const removeFlag = (flag) => {
    setFlags((prev) => prev.filter((f) => f !== flag));
  };

  const onClick = async (e) => {
    e.preventDefault();
    setError("");
    if (recipeName === "") {
      return setError("Select what the recipe makes.");
    }
    if (ingredients.length === 0) {
      return setError("Need at least one ingredient.");
    }

    // edge cases
    for (const row of ingredients) {
      if (row.ingredient_name === "") {
        return setError("Select an item for every ingredient row.");
      }
      if (row.ingredient_name === recipeName) {
        return setError("Cannot use a recipe as its own ingredient.");
      }
      if (!(Number(row.quantity) >= 1)) {
        return setError(`${row.ingredient_name} needs quantity of at least 1.`);
      }
    }

    const names = ingredients.map((row) => row.ingredient_name);
    if (new Set(names).size !== names.length) {
      return setError("An ingredient is listed more than once.");
    }

    const name = encodeURIComponent(recipeName);
    try {
      let res = await axios.post("http://localhost:8080/Recipes", {
        item_type_name: recipeName,
      });
      if (res.data.sqlMessage) {
        return setError(res.data.sqlMessage);
      }

      for (const row of ingredients) {
        res = await axios.post(
          `http://localhost:8080/Recipes/${name}/Ingredients`,
          row,
        );
        if (res.data.sqlMessage) {
          return setError(`${row.ingredient_name}: ${res.data.sqlMessage}`);
        }
      }

      for (const flag of flags) {
        res = await axios.post(`http://localhost:8080/Recipes/${name}/Flags`, {
          dietary_flag: flag,
        });
        if (res.data.sqlMessage) {
          return setError(`${flag}: ${res.data.sqlMessage}`);
        }
      }

      navigate("/staff/recipes");
    } catch (err) {
      console.log(err);
      setError("Cannot reach the server.");
    }
  };

  return (
    <article className="cc-page">
      <form onSubmit={onClick}>
        <header className="cc-header">
          <hgroup>
            <p className="cc-role">
              <span className="staff">Staff</span>
            </p>
            <h1 className="cc-title">Add a recipe</h1>
          </hgroup>
          <button type="submit" className="cc-btn-primary">
            Save recipe
          </button>
        </header>
        <nav>
          <Link className="cc-back" to="/staff/recipes">
            Back to recipes
          </Link>
        </nav>

        <section className="cc-card">
          <h2 id="recipe-makes">Recipe makes</h2>
          <select
            aria-labelledby="recipe-makes"
            value={recipeName}
            onChange={(e) => setRecipeName(e.target.value)}
            style={{ maxWidth: "420px" }}
          >
            <option value="">Choose an item type</option>
            {available.map(t=> (
              <option key={t.type_name} value={t.type_name}>
                {t.type_name}
              </option>
            ))}
          </select>
        </section>

        <section className="cc-card">
          <h2>Ingredients</h2>
          <ul className="addrecipe-ingredients">
            {ingredients.map((row, index) => (
              <li className="addrecipe-ingredient" key={index}>
                <select
                  aria-label={`Ingredient ${index + 1}`}
                  value={row.ingredient_name}
                  onChange={(e) =>
                    changeIngredientRow(
                      index,
                      "ingredient_name",
                      e.target.value,
                    )
                  }
                >
                  <option value="">Choose an ingredient</option>
                  {itemTypes.map(t=> (
                    <option key={t.type_name} value={t.type_name}>
                      {t.type_name}
                    </option>
                  ))}
                </select>
                <input
                  aria-label={`Quantity ${index + 1}`}
                  type="number"
                  min="1"
                  valufe={row.quantity}
                  onChange={(e) =>
                    changeIngredientRow(index, "quantity", e.target.value)
                  }
                />
                <button
                  type="button"
                  className="cc-btn-small"
                  onClick={() => removeIngredientRow(index)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="cc-btn-outline" onClick={addIngredientRow}>+ Add ingredient</button>
        </section>

        <section className="cc-card">
          <h2>Dietary flags</h2>
          <div className="addrecipe-flag-input">
            <input
              aria-label="New dietary flag"
              type="text"
              placeholder="e.g. Vegan"
              value={newFlag}
              onChange={e=> setNewFlag(e.target.value)}
              onKeyDown={e=> {if (e.key === "Enter") { e.preventDefault(); addFlag() }}}
            />
            <button type="button" className="cc-btn-outline" onClick={addFlag}>Add flag</button>
          </div>

          {flags.length > 0 && (
            <ul className="cc-pills" style={{marginTop: "18px"}}>
              {flags.map(f=> (
                <li className="cc-pill" key={f}>
                  {f} <button type="button" aria-label={`Remove ${f}`} onClick={() => removeFlag(f)}>×</button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {error && <p className="cc-error" role="alert">{error}</p>}
      </form>
    </article>
  )
};

export default AddRecipe;
