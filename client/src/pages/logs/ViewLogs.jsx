import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { getRole } from "../../auth";

const ViewLogs = () => {
  const role = getRole();
  const isStaff = role === "staff";
  const [tab, setTab] = useState("Donations"); // default state
  const [deductions, setDeductions] = useState([]);
  const [itemDonations, setItemDonations] = useState([]);
  const [monetaryDonations, setMonetaryDonations] = useState([]);
  const [purchases, setPurchases] = useState([]);

  useEffect(() => {
    const fetchLog = async (address, setter) => {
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
    fetchLog("ItemDonationLog", setItemDonations);
    fetchLog("MonetaryDonationLog", setMonetaryDonations);
    fetchLog("DeductionLog", setDeductions);
    fetchLog("PurchaseLog", setPurchases);
  }, []);

  const donations = [
    ...itemDonations.map((d) => ({
      date: d.date_donated,
      donor: d.donor,
      type: "Item",
      details: d.item_type_name + " × " + d.quantity,
    })),
    ...monetaryDonations.map((d) => ({
      date: d.timestamp,
      donor: d.donor,
      type: "Money",
      details: "$" + d.amount,
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  const tabClass = (name) => (tab === name ? "cc-tab selected" : "cc-tab");

  const tabButton = (name) => (
    <button
      role="tab"
      aria-selected={tab === name}
      className={tabClass(name)}
      onClick={() => setTab(name)}
    >
      {name}
    </button>
  );

  return (
    <article className="cc-page">
      <header className="cc-header">
        <hgroup>
          <p className="cc-role">
            {role === "volunteer" ? (
                <span className="volunteer">Volunteer</span>
            ) : (
                <>
                    <span className="staff">Staff</span> / <span className="admin">Admin</span>
                </>
            )}
          </p>
          <h1 className="cc-title">Logs</h1>
          <p className="cc-subtitle">
            Search and filter past {isStaff ? "donations, deductions, and purchases." : "donations and deductions."}
          </p>
        </hgroup>

        {isStaff && (
            <nav className="cc-row-btns">
                <Link className="cc-btn-outline" to="/staff/logs/donation">
                    Log donation / purchase
                </Link>
                <Link className="cc-btn-outline" to="/staff/logs/deduction">
                    Log deduction
                </Link>
            </nav>
        )}
      </header>

      <section className="cc-card">
        <div className="cc-row-btns" role="tablist">
          {tabButton("Donations")}
          {tabButton("Deductions")}
          {isStaff && tabButton("Purchases")}
        </div>

        <div
          className="cc-scroll"
          role="tabpanel"
          style={{ marginTop: "32px" }}
        >
          {tab === "Donations" && (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Donor</th>
                  <th>Type</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {donations.map((d, i) => (
                  <tr key={i}>
                    <td>
                      <time dateTime={d.date}>
                        {new Date(d.date).toDateString()}
                      </time>
                    </td>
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
                  <th>Date</th>
                  <th>Type</th>
                  <th>Item</th>
                  <th>Quantity</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {deductions.map((d, i) => (
                  <tr key={i}>
                    <td>
                      <time dateTime={d.timestamp}>
                        {new Date(d.timestamp).toDateString()}
                      </time>
                    </td>
                    <td>{d.type}</td>
                    <td>{d.item_type_name}</td>
                    <td>{d.quantity}</td>
                    <td>{d.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {isStaff && tab === "Purchases" && (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Seller</th>
                  <th>Item</th>
                  <th>Quantity</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map((d, i) => (
                  <tr key={i}>
                    <td>
                      <time dateTime={d.date_purchased}>
                        {new Date(d.date_purchased).toDateString()}
                      </time>
                    </td>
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
      </section>
    </article>
  );
};

export default ViewLogs;
