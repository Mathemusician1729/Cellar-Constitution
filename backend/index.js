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
        ec.name,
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
  const {externalId, contactType, email, phone_number, name, address, email_opt_out, householdSize} = req.body;
  const p = db.promise(); // create a promise-based connection to use await 
  try {
    await p.beginTransaction();

    // insert into contact first
    await p.query(
        "INSERT INTO contact (email, phone_number, name, address, email_opt_out) VALUES (?, ?, ?, ?, ?)",
        [email, phone_number, name, address, email_opt_out]
    );

    // insert into external contact next
    await p.query(
        "INSERT INTO external_contact (external_id, email, phone_number, name, address) VALUES (?, ?, ?, ?, ?)",
        [externalId, email, phone_number, name, address]
    );

    // insert into contactTypes
    // donor
    if (contactType === 'Donor') { 
        await p.query(
            "INSERT INTO donor (donor_id) VALUES (?)",
            [externalId]
        );
    } else if (contactType === 'Supplier') { // supplier
        await p.query(
            "INSERT INTO supplier (supplier_id) VALUES (?)", 
            [externalId]
        );
    } else if (contactType === 'Household') { // household
        await p.query( // add as organization first since a household is also an org
            "INSERT INTO external_org (org_id, org_name) VALUES (?, ?)", 
            [externalId, name]
        );
        await p.query( // then add as a household
            "INSERT INTO household (household_id, household_size) VALUES (?, ?)",
            [externalId, householdSize]
        );
    } else if (contactType === 'Organization') { // organization
        await p.query(
            "INSERT INTO external_org (org_id, org_name) VALUES (?, ?)", 
            [externalId, name]
        );
    } 
    await p.commit();
    return res.status(201).json({
      message: "Contact added successfully",
      externalId,
      contactType,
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
app.put("/contact/:id", async (req, res) => {
    const { name, phone_number, address, email_opt_out } = req.body
    const p = db.promise()
    try {
        await p.beginTransaction()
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
        await p.commit()
        return res.json({message: 'Contact Updated'})
    } catch (err) {
        await p.rollback()
        return res.status(500).json(err)
    }
});

// // delete contact
// app.post()

// ========================= inventory ===========================
// display inventory
app.get("/Inventory", (req,res)=>{
    const q = "SELECT * FROM stored_item"
    db.query(q,(err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// fetch stored item
app.get("/Inventory/:batch_id", (req, res)=>{
    const batch_id = req.params.batch_id;
    const q =  "SELECT * FROM stored_item WHERE batch_id = ?"

    db.query(q,[batch_id], (err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// add stored item
app.post("/Inventory", (req, res)=>{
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
app.delete("/Inventory/:batch_id", (req, res)=>{
    const batch_id = req.params.batch_id;
    const q =  "DELETE FROM stored_item WHERE batch_id = ?"

    db.query(q,[batch_id], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Stored Item deleted successfully.")
    })
})

// edit stored item
app.put("/Inventory/:batch_id", (req, res)=>{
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
app.get("/Storages", (req,res)=>{
    const q = "SELECT * FROM storage"
    db.query(q,(err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// fetch storage
app.get("/Storages/:storage_name", (req, res)=>{
    const storage_name = req.params.storage_name;
    const q =  "SELECT * FROM storage WHERE storage.storage_name = ?"

    db.query(q,[storage_name], (err,data)=>{
	if(err) return res.json(err)
	console.log(data)
	return res.json(data)
    })
})

// add storage
app.post("/Storages", (req, res)=>{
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
app.delete("/Storages/:storage_name", (req, res)=>{
    const storage_name = req.params.storage_name;
    const q =  "DELETE FROM storage WHERE storage_name = ?"

    db.query(q,[storage_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Storage deleted successfully.")
    })
})

// edit storage
app.put("/Storages/:storage_name", (req, res)=>{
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
app.get("/ItemTypes", (req,res)=>{
    const q = "SELECT * FROM item_type"
    db.query(q,(err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// fetch item type
app.get("/ItemTypes/:type_name", (req, res)=>{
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
app.post("/ItemTypes", (req, res)=>{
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
app.delete("/ItemTypes/:type_name", (req, res)=>{
    const type_name = req.params.type_name;
    const q =  "DELETE FROM item_type WHERE type_name = ?"

    db.query(q,[type_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Item Type deleted successfully.")
    })
})

// edit item type
app.put("/ItemTypes/:type_name", (req, res)=>{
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
app.get("/StorageTypes", (req,res)=>{
    const q = "SELECT * FROM storage_type"
    db.query(q,(err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// fetch storage type
app.get("/StorageTypes/:type_name", (req, res)=>{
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
app.post("/StorageTypes", (req, res)=>{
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
app.delete("/StorageTypes/:type_name", (req, res)=>{
    const type_name = req.params.type_name;
    const q =  "DELETE FROM storage_type WHERE type_name = ?"

    db.query(q,[type_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Storage Type deleted successfully.")
    })
})

// edit storage type
app.put("/StorageTypes/:type_name", (req, res)=>{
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
