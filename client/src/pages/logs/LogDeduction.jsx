import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const REASONS = ["Expired", "Damaged", "Spoiled", "Recalled"]

const LogDeduction = () => {
    const [type, setType] = useState("distributed") // default type
    const [batches, setBatches] = useState([])
    const [amounts, setAmounts] = useState({})
    const [search, setSearch] = useState("")
    const [recipients, setRecipients] = useState([])
    const [externalId, setExternalId] = useState("")
    const [error, setError] = useState("")
    const [reason, setReason] = useState("Expired") // default reason
    const [recipes, setRecipes] = useState([])
    const [recipeName, setRecipeName] = useState("")
    const navigate = useNavigate()

    useEffect(()=>{
        const fetchList = async (address, setter) => {
            try{
                const res = await axios.get("http://localhost:8080/" + address)
                if (Array.isArray(res.data)) { setter(res.data) }
                else console.log(res.data)
            } catch(err) { console.log(err) }
        };
        fetchList("Inventory", setBatches); 
        fetchList("External-contacts", (contacts)=>
            setRecipients(contacts.filter(c => c.type === "Household" || c.type === "Organization")));
        fetchList("Recipes", setRecipes);
    }, []);

    useEffect(()=>{
        setError("")
    }, [type, amounts, externalId, recipeName, reason]);

    // (+/-) buttons in inventory list
    const selectAmount = (batch, change) => {
        const current = amounts[batch.batch_id] || 0
        const next = Math.min(Math.max(current + change, 0), batch.quantity)
        setAmounts((prev) => ({...prev, [batch.batch_id]: next}))
    }

    // shows batches that match the search box
    const showBatches = batches.filter(b =>
        b.quantity > 0 && b.item_type_name.toLowerCase().includes(search.toLowerCase())
    )
    const chosenBatch = batches.filter(b => (amounts[b.batch_id] || 0) > 0)

    const onClick = async e => {
        e.preventDefault()
        setError("")
        if (chosenBatch.length === 0) { return setError("Select at least one item.")}
        if (type === "distributed" && externalId === "") { return setError("Select who received the items.")}
        if (type === "used_in" && recipeName === "") { return setError("Select a recipe.")}

        for (const batch of chosenBatch) {
            try{
                const res = await axios.post("http://localhost:8080/DeductionLog", {
                    batch_id: batch.batch_id,
                    quantity: amounts[batch.batch_id],
                    type: type,
                    reason: type === "discarded" ? reason : null,
                    external_id: type === "distributed" ? externalId : null,
                    recipe_name: type === "used_in" ? recipeName : null
                })
                if (res.data.sqlMessage) {
                    return setError(batch.item_type_name + ": " + res.data.sqlMessage)
                }
            } catch(err) {
                console.log(err)
                return setError("Cannot reach the server.")
            }
        }
        navigate("/staff/logs")
    }

    const typeLabel = {distributed: "Distributed", discarded: "Discarded", used_in: "Used in recipe"}[type]
    
    return (
        <div>
            <h1>Log an inventory deduction</h1>
            <Link to="/staff/logs">Back to logs</Link>

            <div className="form">
                <p>What happened to the item(s)? Select an option.</p>
                <div className="navButtons">
                    <button className={type === "distributed" ? "navButton selected" : "navButton"} 
                            onClick={()=>setType("distributed")}>Distributed</button>
                    <button className={type === "discarded" ? "navButton selected" : "navButton"} 
                            onClick={()=>setType("discarded")}>Discarded</button>
                    <button className={type === "used_in" ? "navButton selected" : "navButton"} 
                            onClick={()=>setType("used_in")}>Used in recipe</button>
                </div>

                <h3>Items</h3>
                <input type="text" placeholder="Search stored items..." 
                        value={search} onChange={e=>setSearch(e.target.value)}/>
                <div className="logTable">
                    <table>
                        <tbody>
                            {showBatches.map(b=> (
                                <tr key={b.batch_id}>
                                    <td>
                                        <b>{b.item_type_name}</b><br/>
                                        Batch {b.batch_id} • qty: {b.quantity}
                                    </td>
                                    <td>
                                        <button onClick={()=>selectAmount(b, -1)}>-</button>
                                        {" "}{amounts[b.batch_id] || 0}{" "}
                                        <button onClick={()=>selectAmount(b, 1)}>+</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {type === "distributed" && (
                    <>
                        <h3>Given to</h3>
                        <select value={externalId} onChange={e=>setExternalId(e.target.value)}>
                            <option value="">Choose an organization or household</option>
                            {recipients.map(r=> (
                                <option key={r.external_id} value={r.external_id}>
                                    {r.name}{r.type === "Household" ? " (household of " + r.household.size + ")" : ""}
                                </option>
                            ))}
                        </select>
                    </>
                )}

                {type === "discarded" && (
                    <>
                        <h3>Reason</h3>
                        <select value={reason} onChange={e=>setReason(e.target.value)}>
                            {REASONS.map(r=> <option key={r}>{r}</option>)}
                        </select>
                    </>
                )}

                {type === "used_in" && (
                    <>
                        <h3>Recipe</h3>
                        <select value={recipeName} onChange={e=>setRecipeName(e.target.value)}>
                            <option value="">Choose a recipe</option>
                            {recipes.map(r=> <option key={r.item_type_name} value={r.item_type_name}>{r.item_type_name}</option>)}
                        </select>
                    </>
                )}
            </div>
            <div className="form">
                <h3>Summary</h3>
                <p><b>{typeLabel}</b> - {chosenBatch.length}{" "}
                        item{chosenBatch.length === 1 ? "" : "s"} selected</p>
                {error && <p style={{color: "red"}}>{error}</p>}
                <button className="formButton" onClick={onClick}>Save deduction</button>
            </div>
        </div>
    )
};

export default LogDeduction
