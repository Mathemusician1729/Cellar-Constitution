import express from "express"
import mysql from "mysql2"
import cors from "cors"

const app = express()

app.get("/", (req,res)=>{
    res.json("hello this is the backend")
})

app.use(express.json())
app.use(cors())

const db = mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"changeme",
    database:"cellar_constitution_db"
})

// ========================= contacts ===========================
// read contacts (all, external)
app.get("/external-contacts", (req,res)=>{
    const q = `
    SELECT 
        ec.external_id,
        ec.name,
        h.household_size,
        CASE
            WHEN h.household_id IS NOT NULL THEN 'Household'
            WHEN s.supplier_id IS NOT NULL THEN 'Supplier'
            WHEN d.donor_id IS NOT NULL THEN 'Donor'
            WHEN o.org_id IS NOT NULL THEN 'Organization'
            ELSE 'Other'
        END AS type,
        ec.email, ec.phone_number, ec.address
    FROM external_contact ec
    LEFT JOIN household h ON ec.external_id = h.household_id
    LEFT JOIN supplier s ON ec.external_id = s.supplier_id
    LEFT JOIN donor d ON ec.external_id = d.donor_id
    LEFT JOIN external_org o ON ec.external_id = o.org_id
    `
    db.query(q,(err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
});

// insert contact
app.post("/external-contacts", async (req, res) => {
  const {type, email, phone_number, name, address, email_opt_out, household_size} = req.body;
  if (!['Donor', 'Supplier', 'Household', 'Organization'].includes(type)) {
    return res.status(400).json({error: "Choose a valid contact type"})
  }
  if (type === 'Household' && (!Number.isInteger(Number(household_size)) || Number(household_size) < 1)) {
    return res.status(400).json({error: "Household size must be a positive whole number"})
  }
  const p = db.promise(); // create a promise-based connection to use await 
  try {
    await p.beginTransaction();

    // insert into contact first
    await p.query(
        "INSERT INTO contact (email, phone_number, name, address, email_opt_out) VALUES (?, ?, ?, ?, ?)",
        [email, phone_number, name, address, email_opt_out]
    );

    // insert into external contact next
    const [insertResult] = await p.query(
        "INSERT INTO external_contact (email, phone_number, name, address) VALUES (?, ?, ?, ?)",
        [email, phone_number, name, address]
    );
    const externalId = insertResult.insertId;

    // insert into contactTypes
    // donor
    if (type === 'Donor') { 
        await p.query(
            "INSERT INTO donor (donor_id) VALUES (?)",
            [externalId]
        );
    } else if (type === 'Supplier') { // supplier
        await p.query(
            "INSERT INTO supplier (supplier_id) VALUES (?)", 
            [externalId]
        );
    } else if (type === 'Household') { // household
        await p.query( // add as organization first since a household is also an org
            "INSERT INTO external_org (org_id, org_name) VALUES (?, ?)", 
            [externalId, name]
        );
        await p.query( // then add as a household
            "INSERT INTO household (household_id, household_size) VALUES (?, ?)",
            [externalId, household_size]
        );
    } else if (type === 'Organization') { // organization
        await p.query(
            "INSERT INTO external_org (org_id, org_name) VALUES (?, ?)", 
            [externalId, name]
        );
    } 
    await p.commit();
    return res.status(201).json({
      message: "Contact added successfully",
      externalId,
      type,
    });

  } catch (err) {
    await p.rollback(); // roll back all inserts if any query fails
    console.error("Error adding contact:", err);
    return res.status(500).json({
      error: "Failed to add contact",
      code: err?.code,
      sqlMessage: err?.sqlMessage,
    });
  }
});

// update contact
app.put("/external-contacts/:id", async (req, res) => {
    const { type, name, phone_number, address, email_opt_out, household_size } = req.body
    if (!['Donor', 'Supplier', 'Household', 'Organization'].includes(type)) {
        return res.status(400).json({error: "Choose a valid contact type"})
    }
    if (type === 'Household' && (!Number.isInteger(Number(household_size)) || Number(household_size) < 1)) {
        return res.status(400).json({error: "Household size must be a positive whole number"})
    }
    const p = db.promise()
    try {
        await p.beginTransaction()
        const [typeRows] = await p.query(
            `SELECT CASE
                WHEN h.household_id IS NOT NULL THEN 'Household'
                WHEN s.supplier_id IS NOT NULL THEN 'Supplier'
                WHEN d.donor_id IS NOT NULL THEN 'Donor'
                WHEN o.org_id IS NOT NULL THEN 'Organization'
                ELSE 'Other'
             END AS type
             FROM external_contact ec
             LEFT JOIN household h ON ec.external_id = h.household_id
             LEFT JOIN supplier s ON ec.external_id = s.supplier_id
             LEFT JOIN donor d ON ec.external_id = d.donor_id
             LEFT JOIN external_org o ON ec.external_id = o.org_id
             WHERE ec.external_id = ?`,
            [req.params.id]
        )
        if (!typeRows.length) {
            await p.rollback()
            return res.status(404).json({error: "Contact not found"})
        }
        await p.query(
            "UPDATE external_contact SET name = ?, phone_number = ?, address = ? WHERE external_id = ?",
            [name, phone_number || null, address || null, req.params.id]
        )
        await p.query(
            `UPDATE contact c
             JOIN external_contact ec ON ec.email = c.email
             SET c.name = ?, c.phone_number = ?, c.address = ?, c.email_opt_out = ?
             WHERE ec.external_id = ?`,
            [name, phone_number || null, address || null, email_opt_out ? 1 : 0, req.params.id]
        )
        const previousType = typeRows[0].type
        if (previousType !== type) {
            if (previousType === 'Household') {
                await p.query("DELETE FROM household WHERE household_id = ?", [req.params.id])
            }
            if (previousType === 'Household' || previousType === 'Organization') {
                await p.query("DELETE FROM external_org WHERE org_id = ?", [req.params.id])
            } else if (previousType === 'Supplier') {
                await p.query("DELETE FROM supplier WHERE supplier_id = ?", [req.params.id])
            } else if (previousType === 'Donor') {
                await p.query("DELETE FROM donor WHERE donor_id = ?", [req.params.id])
            }

            if (type === 'Donor') {
                await p.query("INSERT INTO donor (donor_id) VALUES (?)", [req.params.id])
            } else if (type === 'Supplier') {
                await p.query("INSERT INTO supplier (supplier_id) VALUES (?)", [req.params.id])
            } else if (type === 'Household') {
                await p.query(
                    "INSERT INTO external_org (org_id, org_name) VALUES (?, ?)",
                    [req.params.id, name]
                )
                await p.query(
                    "INSERT INTO household (household_id, household_size) VALUES (?, ?)",
                    [req.params.id, household_size]
                )
            } else {
                await p.query(
                    "INSERT INTO external_org (org_id, org_name) VALUES (?, ?)",
                    [req.params.id, name]
                )
            }
        } else if (type === 'Household') {
            await p.query("UPDATE external_org SET org_name = ? WHERE org_id = ?", [name, req.params.id])
            await p.query(
                "UPDATE household SET household_size = ? WHERE household_id = ?",
                [household_size, req.params.id]
            )
        } else if (type === 'Organization') {
            await p.query("UPDATE external_org SET org_name = ? WHERE org_id = ?", [name, req.params.id])
        }
        await p.commit()
        return res.json({message: 'Contact Updated'})
    } catch (err) {
        await p.rollback()
        console.error("Error updating contact:", err)
        return res.status(500).json(err)
    }
});

// delete contact
app.delete("/external-contacts/:id", async (req, res) => {
    const externalId = Number(req.params.id)
    if (!Number.isInteger(externalId) || externalId < 1) {
        return res.status(400).json({error: "Invalid contact ID"})
    }

    const p = db.promise()
    try {
        await p.beginTransaction()
        const [contacts] = await p.query(
            "SELECT email FROM external_contact WHERE external_id = ? FOR UPDATE",
            [externalId]
        )
        if (!contacts.length) {
            await p.rollback()
            return res.status(404).json({error: "Contact not found"})
        }

        const {email} = contacts[0]
        await p.query("DELETE FROM household WHERE household_id = ?", [externalId])
        await p.query("DELETE FROM external_org WHERE org_id = ?", [externalId])
        await p.query("DELETE FROM supplier WHERE supplier_id = ?", [externalId])
        await p.query("DELETE FROM donor WHERE donor_id = ?", [externalId])
        await p.query("DELETE FROM ext_id_surrogate_key WHERE external_id = ?", [externalId])
        await p.query("DELETE FROM external_contact WHERE external_id = ?", [externalId])

        if (email) {
            await p.query(
                `DELETE FROM contact
                 WHERE email = ?
                   AND NOT EXISTS (SELECT 1 FROM external_contact WHERE email = ?)
                   AND NOT EXISTS (SELECT 1 FROM internal_contact WHERE email = ?)`,
                [email, email, email]
            )
        }

        await p.commit()
        return res.json({message: "Contact deleted", externalId})
    } catch (err) {
        await p.rollback()
        if (err?.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                error: "Cannot delete this contact because other records depend on it",
                code: err.code,
            })
        }
        console.error("Error deleting contact:", err)
        return res.status(500).json({
            error: "Failed to delete contact",
            code: err?.code,
            sqlMessage: err?.sqlMessage,
        })
    }
});

// ========================= inventory ===========================
// display inventory
app.get("/inventory", (req,res)=>{
    const q = "SELECT * FROM stored_item"
    db.query(q,(err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// fetch stored item
app.get("/inventory/:batch_id", (req, res)=>{
    const batch_id = req.params.batch_id;
    const q =  "SELECT * FROM stored_item WHERE batch_id = ?"

    db.query(q,[batch_id], (err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// add stored item
app.post("/inventory", (req, res)=>{
    const q = "INSERT INTO stored_item (item_type_name, quantity, date_received) VALUES (?)"
    const values = [
	req.body.item_type_name,
	req.body.quantity,
	req.body.date_received,
    ]

    db.query(q,[values], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Stored item added successfully.")
    })
})

// delete stored item
app.delete("/inventory/:batch_id", (req, res)=>{
    const batch_id = req.params.batch_id;
    const q =  "DELETE FROM stored_item WHERE batch_id = ?"

    db.query(q,[batch_id], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Stored Item deleted successfully.")
    })
})

// edit stored item
app.put("/inventory/:batch_id", (req, res)=>{
    const batch_id = req.params.batch_id;
    const q =  "UPDATE stored_item SET item_type_name = ?, quantity = ?, date_received = ? WHERE batch_id = ?";

    const values=[
	req.body.item_type_name,
	req.body.quantity,
	req.body.date_received
    ]

    db.query(q,[...values,batch_id], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Stored item updated successfully.")
    })
})

// display storages
app.get("/storages", (req,res)=>{
    const q = "SELECT * FROM storage"
    db.query(q,(err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// fetch storage
app.get("/storages/:storage_name", (req, res)=>{
    const storage_name = req.params.storage_name;
    const q =  "SELECT * FROM storage WHERE storage.storage_name = ?"

    db.query(q,[storage_name], (err,data)=>{
	if(err) return res.json(err)
	console.log(data)
	return res.json(data)
    })
})

// add storage
app.post("/storages", (req, res)=>{
    const q = "INSERT INTO storage (`storage_name`, `type_name`, capacity, location) VALUES (?)"
    const values = [
	req.body.storage_name,
	req.body.type_name,
	req.body.capacity,
	req.body.location
    ]

    db.query(q,[values], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Storage added successfully.")
    })
})

// delete storage
app.delete("/storages/:storage_name", (req, res)=>{
    const storage_name = req.params.storage_name;
    const q =  "DELETE FROM storage WHERE storage_name = ?"

    db.query(q,[storage_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Storage deleted successfully.")
    })
})

// edit storage
app.put("/storages/:storage_name", (req, res)=>{
    const storage_name = req.params.storage_name;
    const q =  "UPDATE storage SET type_name=?, capacity = ?, location = ? WHERE storage_name = ?";

    const values=[
	req.body.type_name,
	req.body.capacity,
	req.body.location
    ]

    db.query(q,[...values,storage_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Storage updated successfully.")
    })
})

// display item types
app.get("/item-types", (req,res)=>{
    const q = "SELECT * FROM item_type"
    db.query(q,(err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// fetch item type
app.get("/item-types/:type_name", (req, res)=>{
    const type_name = req.params.type_name;
    console.log(type_name)
    const q =  "SELECT * FROM item_type WHERE item_type.type_name = ?"

    db.query(q,[type_name], (err,data)=>{
	if(err) return res.json(err)
	console.log(data)
	return res.json(data)
    })
})


// add item type
app.post("/item-types", (req, res)=>{
    const q = "INSERT INTO item_type (`type_name`, `unit_quantity`, perishable, storage_type_name) VALUES (?)"
    //nutrition values?
    const values = [
	req.body.type_name,
	req.body.unit_quantity == null ? 1 : req.body.unit_quantity,
	req.body.perishable == "true" ? true : false,
	(req.body.storage_type_name == "") ? null : req.body.storage_type_name
    ]

    db.query(q,[values], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Item type added successfully.")
    })
})

// delete item type
app.delete("/item-types/:type_name", (req, res)=>{
    const type_name = req.params.type_name;
    const q =  "DELETE FROM item_type WHERE type_name = ?"

    db.query(q,[type_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Item Type deleted successfully.")
    })
})

// edit item type
app.put("/item-types/:type_name", (req, res)=>{
    const type_name = req.params.type_name;
    const q =  "UPDATE item_type SET `unit_quantity`=?, `perishable`=?, `storage_type_name`=? WHERE type_name = ?";

    const values=[
	req.body.unit_quantity,
	req.body.perishable == "true" ? true : false,
	(req.body.storage_type_name == "") ? null : req.body.storage_type_name
    ]

    db.query(q,[...values,type_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Item Type updated successfully.")
    })
})

// display storage types
app.get("/storage-types", (req,res)=>{
    const q = "SELECT * FROM storage_type"
    db.query(q,(err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// fetch storage type
app.get("/storage-types/:type_name", (req, res)=>{
    const type_name = req.params.type_name;
    console.log(type_name)
    const q =  "SELECT * FROM storage_type WHERE storage_type.type_name = ?"

    db.query(q,[type_name], (err,data)=>{
	if(err) return res.json(err)
	console.log(data)
	return res.json(data)
    })
})
// add storage type
app.post("/storage-types", (req, res)=>{
    const q = "INSERT INTO storage_type (`type_name`, `temperature`) VALUES (?)"

    const values = [
	req.body.type_name,
	req.body.temperature
    ]

    db.query(q,[values], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Storage type added successfully.")
    })
})

// delete storage type
app.delete("/storage-types/:type_name", (req, res)=>{
    const type_name = req.params.type_name;
    const q =  "DELETE FROM storage_type WHERE type_name = ?"

    db.query(q,[type_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Storage Type deleted successfully.")
    })
})

// edit storage type
app.put("/storage-types/:type_name", (req, res)=>{
    const type_name = req.params.type_name;
    const q =  "UPDATE storage_type SET `temperature`=?";

    const values=[
	req.body.temperature,
    ]

    db.query(q,[...values,type_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Storage Type updated successfully.")
    })
})

// ========================= recipes ===========================

// display recipes
// get recipe
// add recipe
// delete recipe
// add ingredient to recipe
// remove ingredient from recipe
// edit ingredient quantity
// add dietary flag
// remove dietary flag

// display admin calendar
// add volunteer shift
// edit volunteer shift
// remove volunteer shift

// display volunteer tasks
// add volunteer task
// edit volunteer task
// remove volunteer task

app.listen(8080, ()=>{
    console.log("Connected to backend")
})

// // test database connection
// db.connect((err) => {if (err) {console.error("DB connection failed"), err.code, err.message} console.log('connected to database successfully')})
