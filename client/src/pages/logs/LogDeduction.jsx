import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const REASONS = ["Expired", "Damaged", "Spoiled", "Recalled"];

const LogDeduction = () => {
  const [type, setType] = useState("distributed"); // default type
  const [batches, setBatches] = useState([]);
  const [amounts, setAmounts] = useState({});
  const [search, setSearch] = useState("");
  const [recipients, setRecipients] = useState([]);
  const [externalId, setExternalId] = useState("");
  const [error, setError] = useState("");
  const [reason, setReason] = useState("Expired"); // default reason
  const [recipes, setRecipes] = useState([]);
  const [recipeName, setRecipeName] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchList = async (address, setter) => {
      try {
        const res = await axios.get("http://localhost:8080/" + address);
        if (Array.isArray(res.data)) {
          setter(res.data);
        } else console.log(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetchList("Inventory", setBatches);
    fetchList("External-contacts", (contacts) =>
      setRecipients(
        contacts.filter(
          (c) => c.type === "Household" || c.type === "Organization",
        ),
      ),
    );
    fetchList("Recipes", setRecipes);
  }, []);

  useEffect(() => {
    setError("");
  }, [type, amounts, externalId, recipeName, reason]);

  // (+/-) buttons in inventory list
  const selectAmount = (batch, change) => {
    const current = amounts[batch.batch_id] || 0;
    const next = Math.min(Math.max(current + change, 0), Math.floor(batch.quantity));
    setAmounts((prev) => ({ ...prev, [batch.batch_id]: next }));
  };

  // shows batches that match the search box
  const showBatches = batches.filter(
    (b) =>
      b.quantity > 0 &&
      b.item_type_name.toLowerCase().includes(search.toLowerCase()),
  );
  const chosenBatch = batches.filter((b) => (amounts[b.batch_id] || 0) > 0);

  const onClick = async (e) => {
    e.preventDefault();
    setError("");
    if (chosenBatch.length === 0) {
      return setError("Select at least one item.");
    }
    if (type === "distributed" && externalId === "") {
      return setError("Select who received the items.");
    }
    if (type === "used_in" && recipeName === "") {
      return setError("Select a recipe.");
    }

    for (const batch of chosenBatch) {
      try {
        const res = await axios.post("http://localhost:8080/DeductionLog", {
          batch_id: batch.batch_id,
          quantity: amounts[batch.batch_id],
          type: type,
          reason: type === "discarded" ? reason : null,
          external_id: type === "distributed" ? externalId : null,
          recipe_name: type === "used_in" ? recipeName : null,
        });
        if (res.data.sqlMessage) {
          return setError(batch.item_type_name + ": " + res.data.sqlMessage);
        }
      } catch (err) {
        console.log(err);
        return setError("Cannot reach the server.");
      }
    }
    navigate("/staff/logs");
  };

  const typeLabel = {
    distributed: "Distributed",
    discarded: "Discarded",
    used_in: "Used in recipe",
  }[type];

  const typeClass = (name) => (type === name ? "cc-type selected" : "cc-type");

  const typeButton = (name, label) => (
    <button
      type="button"
      className={typeClass(name)}
      onClick={() => setType(name)}
    >
      {label}
    </button>
  );

  return (
    <article className="cc-page">
      <header className="cc-header">
        <hgroup>
          <p className="cc-role">
            <span className="staff">Staff</span> /{" "}
            <span className="admin">Admin</span>
          </p>
          <h1 className="cc-title">Log an inventory deduction</h1>
        </hgroup>
      </header>
      <nav>
        <Link className="cc-back" to="/staff/logs">
          Back to logs
        </Link>
      </nav>

      <form className="deduction-layout" onSubmit={onClick}>
        <section className="cc-card">
          <fieldset>
            <legend className="cc-hint">
              What happened to the item(s)? Select an option.
            </legend>
            <div className="cc-row-btns">
              {typeButton("distributed", "Distributed")}
              {typeButton("discarded", "Discarded")}
              {typeButton("used_in", "Used in recipe")}
            </div>
          </fieldset>

          <label className="cc-section-label">
            Items
            <input
              type="text"
              placeholder="Search stored items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                }
              }}
            />
          </label>
          <ul className="deduction-items" style={{ marginTop: "12px" }}>
            {showBatches.map(b=> (
              <li className="deduction-item" key={b.batch_id}>
                <p>
                  <b>{b.item_type_name}</b>
                  Batch {b.batch_id} • qty: {Math.round(b.quantity * 100) / 100}
                </p>
                <div className="deduction-step">
                  <button
                    type="button"
                    aria-label={`One less ${b.item_type_name}`}
                    onClick={() => selectAmount(b, -1)}
                  >
                    -
                  </button>
                  <output>{amounts[b.batch_id] || 0}</output>

                  <button
                    type="button"
                    aria-label={`One more ${b.item_type_name}`}
                    onClick={() => selectAmount(b, 1)}
                  >
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {type === "distributed" && (
            <label className="cc-section-label">
              Given to
              <select
                value={externalId}
                onChange={e=> setExternalId(e.target.value)}
              >
                <option value="">Choose an organization or household</option>
                {recipients.map(r=> (
                  <option key={r.external_id} value={r.external_id}>
                    {r.name}
                    {r.type === "Household"
                      ? " (household of " + r.household_size + ")"
                      : ""}
                  </option>
                ))}
              </select>
            </label>
          )}

          {type === "discarded" && (
            <label className="cc-section-label">
              Reason
              <select
                value={reason}
                onChange={e=> setReason(e.target.value)}
              >
                {REASONS.map(r=> (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
          )}

          {type === "used_in" && (
            <label className="cc-section-label">
              Recipe
              <select
                value={recipeName}
                onChange={e=> setRecipeName(e.target.value)}
              >
                <option value="">Choose a recipe</option>
                {recipes.map(r=> (
                  <option key={r.item_type_name} value={r.item_type_name}>
                    {r.item_type_name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </section>

        <aside className="cc-card deduction-summary">
          <h2 style={{marginBottom: "4px"}}>Summary</h2>
          <p style={{margin: 0}}>
            <b>{typeLabel}</b> - {chosenBatch.length}{" "}
            item{chosenBatch.length === 1 ? "" : "s"} selected
          </p>
          {error && <p className="cc-error" role="alert">{error}</p>}
          <button type="submit" className="cc-btn-primary">
            Save deduction
          </button>
        </aside>
      </form>
    </article>
  )
};

export default LogDeduction;
