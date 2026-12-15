import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const todayDate = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const LogDonation = () => {
  const [logType, setlogType] = useState("donation");
  const [donationType, setdonationType] = useState("item");
  const [contacts, setContacts] = useState([]);
  const [itemTypes, setItemTypes] = useState([]);
  const [storages, setStorages] = useState([]);
  const [error, setError] = useState("");
  const [entry, setEntry] = useState({
    contact_id: "",
    item_type_name: "",
    quantity: 1,
    storage_name: "",
    date: todayDate(),
    expiration_date: "",
    price: "",
    amount: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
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
    fetchList("External-contacts", setContacts);
    fetchList("Item-types", setItemTypes);
    fetchList("storages", setStorages);
  }, []);

  useEffect(() => {
    setError("");
  }, [logType, donationType, entry]);

  const isMoney = logType === "donation" && donationType === "money";

  // asks for an expiration date if the chosen item type is perishable
  const chosenType = itemTypes.find(
    (t) => t.type_name === entry.item_type_name,
  );
  const perishable =
    chosenType &&
    (chosenType.perishable === 1 || chosenType.perishable === true);

  const onChange = (e) => {
    setEntry((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };
  const onClick = async (e) => {
    e.preventDefault();
    setError("");
    if (entry.contact_id === "") {
      return setError(
        `Choose a ${logType === "purchase" ? "seller" : "donor"}.`,
      );
    }

    // error checks
    if (isMoney) {
      if (!(Number(entry.amount) > 0)) { return setError("Must enter an amount.");}
    } else {
      if (entry.item_type_name === "") { return setError("Must choose an item type."); }
      if (entry.storage_name === "") { return setError("Must choose where the item is stored."); }
      if (logType === "purchase" && entry.price === "") { return setError("Must enter the price paid."); }
      if (perishable && entry.expiration_date === "") { return setError("Must have an expiration date for this item."); }
    }

    try {
      let res;
      if (isMoney) {
        res = await axios.post("http://localhost:8080/MonetaryDonationLog", {
          donor_id: entry.contact_id,
          amount: entry.amount,
        });
      } else if (logType === "donation") {
        res = await axios.post("http://localhost:8080/ItemDonationLog", {
          donor_id: entry.contact_id,
          item_type_name: entry.item_type_name,
          quantity: entry.quantity,
          storage_name: entry.storage_name,
          date_donated: entry.date,
          expiration_date: perishable ? entry.expiration_date : null,
        });
      } else {
        res = await axios.post("http://localhost:8080/PurchaseLog", {
          seller_id: entry.contact_id,
          item_type_name: entry.item_type_name,
          quantity: entry.quantity,
          storage_name: entry.storage_name,
          price: entry.price,
          date_purchased: entry.date,
          expiration_date: perishable ? entry.expiration_date : null,
        });
      }

      if (res.data.sqlMessage) {
        return setError(res.data.sqlMessage);
      }
      navigate("/staff/logs");
    } catch (err) {
      console.log(err);
      setError("Cannot reach the server.");
    }
  };

  const typeClass = (selected) => (selected ? "cc-type selected" : "cc-type");

  const typeButton = (selected, label, onPick) => (
    <button type="button" className={typeClass(selected)} onClick={onPick}>
      {label}
    </button>
  );

  return (
    <article className="cc-page">
      <form onSubmit={onClick}>
        <header className="cc-header">
          <hgroup>
            <p className="cc-role">
              <span className="staff">Staff</span> /{" "}
              <span className="admin">Admin</span>
            </p>
            <h1 className="cc-title">Log a donation or purchase</h1>
          </hgroup>
          <button type="submit" className="cc-btn-primary">
            Save entry
          </button>
        </header>
        <nav>
          <Link className="cc-back" to="/staff/logs">
            Back to logs
          </Link>
        </nav>

        <section className="cc-card">
          <fieldset>
            <legend className="cc-hint">Select an option to log.</legend>
            <div className="cc-row-btns">
              {typeButton(logType === "donation", "Donation", () =>
                setlogType("donation"),
              )}
              {typeButton(logType === "purchase", "Purchase", () =>
                setlogType("purchase"),
              )}

              {logType === "donation" && (
                <>
                  <span style={{ width: "24px" }}></span>
                  {typeButton(donationType === "item", "Items", () =>
                    setdonationType("item"),
                  )}
                  {typeButton(donationType === "money", "Money", () =>
                    setdonationType("money"),
                  )}
                </>
              )}
            </div>
          </fieldset>
        </section>

        <section className="cc-card">
          <h2>Details</h2>
          <fieldset className="cc-fields">
            <label>
              {logType === "purchase" ? "Seller" : "Donor"}
              <select
                name="contact_id"
                value={entry.contact_id}
                onChange={onChange}
              >
                <option value="">Choose a contact</option>
                {contacts.map(c=> (
                  <option key={c.external_id} value={c.external_id}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
            </label>

            {isMoney ? (
              <label>
                Amount ($)
                <input
                  type="number"
                  name="amount"
                  min="0"
                  step="0.01"
                  value={entry.amount}
                  onChange={onChange}
                />
              </label>
            ) : (
              <>
                <label>
                  Item type
                  <select
                    name="item_type_name"
                    value={entry.item_type_name}
                    onChange={onChange}
                  >
                    <option value="">Choose an item type</option>
                    {itemTypes.map(t=> (
                      <option key={t.type_name} value={t.type_name}>
                        {t.type_name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Quantity
                  <input
                    type="number"
                    name="quantity"
                    min="1"
                    value={entry.quantity}
                    onChange={onChange}
                  />
                </label>

                <label>
                  Store in
                  <select
                    name="storage_name"
                    value={entry.storage_name}
                    onChange={onChange}
                  >
                    <option value="">Choose a storage</option>
                    {storages.map(s=> (
                      <option key={s.storage_name} value={s.storage_name}>
                        {s.storage_name} ({s.type_name})
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Date received
                  <input
                    type="date"
                    name="date"
                    value={entry.date}
                    onChange={onChange}
                  />
                </label>

                {perishable && (
                  <label>
                    Expiration date
                    <input
                      type="date"
                      name="expiration_date"
                      value={entry.expiration_date}
                      onChange={onChange}
                    />
                  </label>
                )}

                {logType === "purchase" && (
                  <label>
                    Price paid ($)
                    <input
                      type="number"
                      name="price"
                      min="0"
                      step="0.01"
                      value={entry.price}
                      onChange={onChange}
                    />
                  </label>
                )}
              </>
            )}
          </fieldset>
          {error && (
            <p className="cc-error" role="alert">
              {error}
            </p>
          )}
        </section>
      </form>
    </article>
  );
};

export default LogDonation;
