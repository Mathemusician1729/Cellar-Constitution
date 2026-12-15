import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { getRole } from "../../auth";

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

const Recipes = () => {
  const role = getRole();
  const isStaff = role === "staff" || role === "admin";
  const [recipes, setRecipes] = useState([]);
  const [selected, setSelected] = useState(""); // the selected recipe
  const [ingredients, setIngredients] = useState([]);
  const [flags, setFlags] = useState([]); // dietary flags
  const [error, setError] = useState("");

  useEffect(() => {
    fetchList("Recipes", setRecipes);
  }, []);

  // this reruns everytime a new recipe is selected
  useEffect(() => {
    setIngredients([]);
    setFlags([]);

    if (selected === "") {
      return;
    }

    const name = encodeURIComponent(selected); // encodeURIComponent allows slashes and whitespace
    fetchList(`Recipes/${name}/Ingredients`, setIngredients);
    fetchList(`Recipes/${name}/Flags`, setFlags);
  }, [selected]);

  useEffect(() => {
    setError("");
  }, [selected]);

  const removeIngredient = async (ingredientName) => {
    setError("");
    try {
      const res = await axios.delete(
        `http://localhost:8080/Recipes/${encodeURIComponent(selected)}/Ingredients/${encodeURIComponent(ingredientName)}`,
      );
      if (res.data.sqlMessage) {
        return setError(res.data.sqlMessage);
      }
      fetchList(
        `Recipes/${encodeURIComponent(selected)}/Ingredients`,
        setIngredients,
      );
    } catch (err) {
      console.log(err);
      setError("Cannot reach the server.");
    }
  };

  const removeFlag = async (flag) => {
    setError("");
    try {
      const res = await axios.delete(
        `http://localhost:8080/Recipes/${encodeURIComponent(selected)}/Flags/${encodeURIComponent(flag)}`,
      );
      if (res.data.sqlMessage) {
        return setError(res.data.sqlMessage);
      }
      fetchList(`Recipes/${encodeURIComponent(selected)}/Flags`, setFlags);
    } catch (err) {
      console.log(err);
      setError("Cannot reach the server.");
    }
  };

  const deleteRecipe = async () => {
    if (!window.confirm(`Delete the recipe for ${selected}?`)) {
      return;
    }
    setError("");
    try {
      const res = await axios.delete(
        `http://localhost:8080/Recipes/${encodeURIComponent(selected)}`,
      );
      if (res.data !== "Recipe successfully deleted.") {
        return setError(res.data.sqlMessage || res.data);
      }
      setSelected("");
      fetchList("Recipes", setRecipes); // reloads recipe buttons
    } catch (err) {
      console.log(err);
      setError("Cannot reach the server.");
    }
  };

  return (
    <article className="cc-page">
      <header className="cc-header">
        <hgroup>
          <p className="cc-role">
            {role === "volunteer" ? (
              <span className="volunteer">Volunteer</span>
            ) : (
              <>
                <span className="staff">Staff</span> /{" "}
                <span className="admin">Admin</span>
              </>
            )}
          </p>
          <h1 className="cc-title">Recipes</h1>
        </hgroup>
        {isStaff && (
          <nav>
            <Link className="cc-btn-primary" to="/staff/recipes/add">
              + Add recipe
            </Link>
          </nav>
        )}
      </header>

      <div className="recipes-layout">
        <section
          className="cc-card"
          aria-label="All recipes"
          style={{ padding: "28px 22px" }}
        >
          {recipes.length === 0 && <p>No recipes yet.</p>}
          <ul className="recipes-list">
            {recipes.map((r) => (
              <li key={r.item_type_name}>
                <button
                  aria-pressed={selected === r.item_type_name}
                  className={
                    selected === r.item_type_name
                      ? "recipes-item selected"
                      : "recipes-item"
                  }
                  onClick={() => setSelected(r.item_type_name)}
                >
                  {r.item_type_name}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="cc-card">
          {!selected ? (
            <p>Select a recipe to see its ingredients.</p>
          ) : (
            <>
              <header className="recipes-detail-header">
                <h2>{selected}</h2>
                {isStaff && (
                  <button className="cc-btn-danger" onClick={deleteRecipe}>
                    Delete recipe
                  </button>
                )}
              </header>

              {flags.length === 0 ? (
                <p>No dietary flags.</p>
              ) : (
                <ul className="cc-pills" aria-label="Dietary flags">
                  {flags.map((f) => (
                    <li className="cc-pill" key={f.dietary_flag}>
                      {f.dietary_flag}
                      {isStaff && (
                        <button
                          aria-label={`Remove ${f.dietary_flag}`}
                          onClick={() => removeFlag(f.dietary_flag)}
                        >
                          ×
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              <h3 className="cc-section-label">Ingredients (item types)</h3>
              {ingredients.length === 0 ? (
                <p>No ingredients.</p>
              ) : (
                <div className="cc-scroll">
                  <table>
                    <tbody>
                      {ingredients.map((i) => (
                        <tr key={i.ingredient_name}>
                          <td>{i.ingredient_name}</td>
                          <td>× {i.quantity}</td>
                          {isStaff && (
                            <td style={{ textAlign: "right" }}>
                              <button
                                className="cc-btn-small"
                                onClick={() =>
                                  removeIngredient(i.ingredient_name)
                                }
                              >
                                Remove
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {error && (
                <p className="cc-error" role="alert">
                  {error}
                </p>
              )}
            </>
          )}
        </section>
      </div>
    </article>
  );
};

export default Recipes;
