import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const todayDate = () => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

const LogDonation = () => {
    const [logType, setlogType] = useState("donation")
    const [donationType, setdonationType] = useState("item")
    const [contacts, setContacts] = useState([])
    const [itemTypes, setItemTypes] = useState([])
    const [storages, setStorages] = useState([])
    const [error, setError] = useState("")
    const [entry, setEntry] = useState({
        contact_id: "",
        item_type_name: "",
        quantity: 1,
        storage_name: "",
        date: todayDate(),
        expiration_date: "",
        price: "",
        amount: ""
    })
    const navigate = useNavigate()

    useEffect(()=>{
        const fetchList = async (address, setter) => {
            try{
                const res = await axios.get("http://localhost:8080/" + address)
                if (Array.isArray(res.data)) { setter(res.data) }
                else { console.log(res.data)}
            }catch(err) {
                console.log(err)
            }
        };
        fetchList("External-contacts", setContacts);
        fetchList("Item-types", setItemTypes);
        fetchList("storages", setStorages);
    }, []);

    useEffect(()=>{
        setError("")
    }, [logType, donationType, entry]);

    const isMoney = (logType === "donation" && donationType === "money")
    
    // asks for an expiration date if the chosen item type is perishable 
    const chosenType = itemTypes.find(t => t.type_name === entry.item_type_name)
    const perishable = chosenType && (chosenType.perishable === 1 || chosenType.perishable === true)

    const onChange = (e) => {
        setEntry((prev) => ({...prev, [e.target.name]: e.target.value}));
    };
    const onClick = async e => {
        e.preventDefault()
        setError("")
        if (entry.contact_id === "") { return setError(`Choose a ${logType === "purchase" ? "seller" : "donor"}.`)}
        if (!isMoney && perishable && entry.expiration_date === "") { return setError("Must have an expiration date for this item.")}
        try{
            let res
            if (isMoney) {
                res = await axios.post("http://localhost:8080/MonetaryDonationLog", {
                    donor_id: entry.contact_id,
                    amount: entry.amount
                })
            } else if (logType === "donation") {
                res = await axios.post("http://localhost:8080/ItemDonationLog", {
                    donor_id: entry.contact_id,
                    item_type_name: entry.item_type_name,
                    quantity: entry.quantity,
                    storage_name: entry.storage_name,
                    date_donated: entry.date,
                    expiration_date: perishable ? entry.expiration_date : null
                })
            } else {
                res = await axios.post("http://localhost:8080/PurchaseLog", {
                    seller_id: entry.contact_id,
                    item_type_name: entry.item_type_name,
                    quantity: entry.quantity,
                    storage_name: entry.storage_name,
                    price: entry.price,
                    date_purchased: entry.date,
                    expiration_date: perishable ? entry.expiration_date : null
                })
            }

            if (res.data.sqlMessage) { return setError(res.data.sqlMessage)}
            navigate("/staff/logs")
        } catch(err) {
            console.log(err)
            setError("Cannot reach the server.")
        }
    }
    
    return (
	  <div>
        <h1>Log a donation or purchase</h1>
        <Link to="/staff/logs">Back to logs</Link>

        <div className="form">
            <p>Select an option to log.</p>
            <div className="navButtons">
                <button className={logType === "donation" ? "navButton selected" : "navButton"}
                    onClick={()=>setlogType("donation")}>Donation</button>
                <button className={logType === "purchase" ? "navButton selected" : "navButton"}
                    onClick={()=>setlogType("purchase")}>Purchase</button>
            </div>

            {logType === "donation" && (
                <div className="navButtons">
                    <button className={donationType === "item" ? "navButton selected" : "navButton"}
                    onClick={()=>setdonationType("item")}>Items</button>
                    <button className={donationType === "money" ? "navButton selected" : "navButton"}
                    onClick={()=>setdonationType("money")}>Money</button>
                </div>
            )}

            <h3>{logType === "purchase" ? "Seller" : "Donor"}</h3>
            <select name="contact_id" value={entry.contact_id} onChange={onChange}>
                <option value="">Choose a contact</option>
                {contacts.map(c=> (
                    <option key={c.external_id} value={c.external_id}>
                        {c.name} ({c.type})
                    </option>
                ))}
            </select>
            
            {isMoney ? (
                <>
                    <h3>Amount ($)</h3>
                    <input type="number" name="amount" min="0" step="0.01"
                        value={entry.amount} onChange={onChange}/>
                </>
            ) : (
                <>
                    <h3>Item type</h3>
                    <select name="item_type_name" value={entry.item_type_name} onChange={onChange}>
                        <option value="">Choose an item type</option>
                        {itemTypes.map(t=> (
                            <option key={t.type_name} value={t.type_name}>{t.type_name}</option>
                        ))}
                    </select>

                    <h3>Quantity</h3>
                    <input type="number" name="quantity" min="1" value={entry.quantity} onChange={onChange}/>

                    <h3>Store in</h3>
                    <select name="storage_name" value={entry.storage_name} onChange={onChange}>
                        <option value="">Choose a storage</option>
                        {storages.map(s=> (
                            <option key={s.storage_name} value={s.storage_name}>{s.storage_name} ({s.type_name})</option>
                        ))}
                    </select>

                    {perishable && (
                        <>
                            <h3>Expiration date</h3>
                            <input type="date" name="expiration_date" value={entry.expiration_date} onChange={onChange}/>
                        </>
                    )}

                    {logType === "purchase" && (
                        <>
                            <h3>Price paid</h3>
                            <input type="number" name="price" min="0" step="0.01" value={entry.price} onChange={onChange}/>
                        </>
                    )}

                    <h3>Date received</h3>
                    <input type="date" name="date" value={entry.date} onChange={onChange}/>
                </>
            )}

            {error && <p style={{color: "red"}}>{error}</p>}
            <button className="formButton" onClick={onClick}>Save entry</button>
        </div>
      </div>
    )
}

export default LogDonation
