import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const ViewLogs = () => {
    const [deductions, setDeductions] = useState([])

    useEffect(()=>{
        const fetchDeductions = async() =>{
            try{
                const res = await axios.get("http://localhost:8080/DeductionLog")
                if (Array.isArray(res.data)) { setDeductions(res.data) }
                else { console.log(res.data)}
            }catch(err) {
                console.log(err)
            }
        };
        fetchDeductions();
    }, []);

    return (
	  <div>
        <h1>Logs</h1>
        <div className="navButtons">
            <button className="navButton">
                <Link to="/staff/logs/donation">Log donation / purchase</Link>
            </button>
            <button className="navButton">
                <Link to="/staff/logs/deduction">Log deduction</Link>
            </button>
        </div>

        <h2>Deductions</h2>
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
      </div>
    )
};

export default ViewLogs
