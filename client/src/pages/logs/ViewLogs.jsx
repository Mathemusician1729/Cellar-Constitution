import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const ViewLogs = () => {
    const [tab, setTab] = useState("Donations") // default state
    const [deductions, setDeductions] = useState([])
    const [itemDonations, setItemDonations] = useState([])
    const [monetaryDonations, setMonetaryDonations] = useState([])
    const [purchases, setPurchases] = useState([])

    useEffect(()=>{
        const fetchLog = async(address, setter) =>{
            try{
                const res = await axios.get("http://localhost:8080/" + address)
                if (Array.isArray(res.data)) { setter(res.data) }
                else { console.log(res.data)}
            }catch(err) {
                console.log(err)
            }
        };
        fetchLog("ItemDonationLog", setItemDonations);
        fetchLog("MonetaryDonationLog", setMonetaryDonations);
        fetchLog("DeductionLog", setDeductions);
        fetchLog("PurchaseLog", setPurchases);
    }, []);

    const donations = [
        ...itemDonations.map(d=> ({
            date: d.date_donated, donor: d.donor, type: "Item",
            details: d.item_type_name + "x" + d.quantity
        })),
        ...monetaryDonations.map(d=> ({
            date: d.timestamp, donor: d.donor, type: "Money",
            details: "$" + d.amount
        }))
    ].sort((a,b) => new Date(b.date) - new Date(a.date))

    return (
        <div>
            <h1>Logs</h1>
            <p>Search and filter past donations, deductions, and purchases.</p>

            <div className="navButtons">
                <button className="navButton">
                    <Link to="/staff/logs/donation">Log donation / purchase</Link>
                </button>
                <button className="navButton">
                    <Link to="/staff/logs/deduction">Log deduction</Link>
                </button>
            </div>
            <div className="navButtons">
                <button onClick={()=>setTab("Donations")}>Donations</button>
                <button onClick={()=>setTab("Deductions")}>Deductions</button>
                <button onClick={()=>setTab("Purchases")}>Purchases</button>
            </div>

            {tab === "Donations" && (
                <table>
                    <thead>
                        <tr>
                            <th>Date</th><th>Donor</th><th>Type</th><th>Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {donations.map((d, i)=>(
                            <tr key={i}>
                                <td>{(new Date(d.date)).toDateString()}</td>
                                <td>{d.donor}</td>
                                <td>{d.type}</td>
                                <td>{d.details}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {tab === "Deductions" && (
                <table>
                    <thead>
                        <tr>
                            <th>Date</th><th>Type</th><th>Item</th><th>Quantity</th><th>Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {deductions.map((d, i)=>(
                            <tr key={i}>
                                <td>{(new Date(d.timestamp)).toDateString()}</td>
                                <td>{d.type}</td>
                                <td>{d.item_type_name}</td>
                                <td>{d.quantity}</td>
                                <td>{d.detail}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {tab === "Purchases" && (
                <table>
                    <thead>
                        <tr>
                            <th>Date</th><th>Seller</th><th>Item</th><th>Quantity</th><th>Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        {purchases.map((d, i)=>(
                            <tr key={i}>
                                <td>{(new Date(d.date_purchased)).toDateString()}</td>
                                <td>{d.seller}</td>
                                <td>{d.item_type_name}</td>
                                <td>{d.quantity}</td>
                                <td>${d.price}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    )
};

export default ViewLogs
