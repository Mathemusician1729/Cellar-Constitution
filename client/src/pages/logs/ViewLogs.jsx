import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { getRole } from "../../auth";

const ViewLogs = () => {
  const role = getRole();
  const isStaff = role === "staff" || role === "admin";
  const [tab, setTab] = useState("Donations"); // default state
  const [deductions, setDeductions] = useState([]);
  const [itemDonations, setItemDonations] = useState([]);
  const [monetaryDonations, setMonetaryDonations] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [type, setType] = useState("All");
  const [contact, setContact] = useState("");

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

  const TYPES = {
    Donations: ["Item", "Money"],
    Deductions: ["Distributed", "Discarded", "Used in recipe"],
    Purchases: [],
  };

  const getDay = (value) => {
    const d = new Date(value);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const filterMatch = (date, rowType, person) => {
    const day = getDay(date);
    if (from !== "" && day < from) {
      return false;
    }
    if (to !== "" && day > to) {
      return false;
    }
    if (type !== "All" && rowType !== type) {
      return false;
    }
    if (
      !String(person ?? "")
        .toLowerCase()
        .includes(contact.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  };

  const showDonations = donations.filter((d) =>
    filterMatch(d.date, d.type, d.donor),
  );
  const showDeductions = deductions.filter((d) =>
    filterMatch(d.timestamp, d.type, d.detail),
  );
  const showPurchases = purchases.filter((d) =>
    filterMatch(d.date_purchased, "All", d.seller),
  );
  const showRows = {
    Donations: showDonations,
    Deductions: showDeductions,
    Purchases: showPurchases,
  }[tab];

  const openTab = (name) => {
    setTab(name);
    setType("All");
  };

  const tabClass = (name) => (tab === name ? "cc-tab selected" : "cc-tab");

  const tabButton = (name) => (
    <button
      role="tab"
      aria-selected={tab === name}
      className={tabClass(name)}
      onClick={() => openTab(name)}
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
                <span className="staff">Staff</span> /{" "}
                <span className="admin">Admin</span>
              </>
            )}
          </p>
          <h1 className="cc-title">Logs</h1>
          <p className="cc-subtitle">
            Search and filter past{" "}
            {isStaff
              ? "donations, deductions, and purchases."
              : "donations and deductions."}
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

        <fieldset className="logs-filters">
          <legend className="visually-hidden">Filter logs</legend>
          <label>
            From
            <input
              type="date"
              value={from}
              max={to || undefined}
              onChange={e=>setFrom(e.target.value)}
            />
          </label>

          <label>
            To
            <input
              type="date"
              value={to}
              min={from || undefined}
              onChange={e=>setTo(e.target.value)}
            />
          </label>

          {TYPES[tab].length > 0 && (
            <label>
              Type
              <select value={type} onChange={e=>setType(e.target.value)}>
                <option>All</option>
                {TYPES[tab].map(t=> (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          )}

          <label className="logs-filter-contact">
            Search contact
            <input
              type="search"
              placeholder={
                tab === "Purchases"
                  ? "Seller name..."
                  : tab === "Deductions"
                    ? "Given to..."
                    : "Donor name..."
              }
              value={contact}
              onChange={e=>setContact(e.target.value)}
            />
          </label>
        </fieldset>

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
                {showDonations.map((d, i) => (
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
                {showDeductions.map((d, i) => (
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
                {showPurchases.map((d, i) => (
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

          {showRows.length === 0 && <p>No entries match these filters</p>}
        </div>
      </section>
    </article>
  );
};

export default ViewLogs;
