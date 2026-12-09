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
app.post("/external-contacts", (req, res) => {
  const {externalId, contactType, email, phone_number, name, address, email_opt_out = false, householdSize,} = req.body;

  // debugger
  const rollbackWithError = (err, status = 500, message = "Failed to add contact") => {
    console.error("Error adding contact:", err);
    db.rollback(() => {
        return res.status(status).json({
        error: message,
        code: err?.code,
        sqlMessage: err?.sqlMessage,
        });
    });
};

  db.beginTransaction((err) => {
    if (err) {
      console.error("Transaction start failed:", err);
      return res.status(500).json({ error: "Failed to start transaction" });
    }

    // 1. Insert into general contact
    db.query(
      "INSERT INTO contact (email, phone_number, name, address, email_opt_out) VALUES (?, ?, ?, ?, ?)",
      [email, phone_number, name, address, email_opt_out],
      (err) => {
        if (err) return rollbackWithError(err);

        // 2. Insert into external_contact
        db.query(
          "INSERT INTO external_contact (external_id, email, phone_number, name, address) VALUES (?, ?, ?, ?, ?)",
          [externalId, email, phone_number, name, address],
          (err, externalContact) => {
            if (err) return rollbackWithError(err);

            const Contacttype = (err) => {
              if (err) return rollbackWithError(err);
              db.commit((commitErr) => {
                if (commitErr) return rollbackWithError(commitErr);
                return res.status(201).json({message: "Contact added successfully", externalId, contactType});
              });
            };

            // Insert into contactTypes tables
            // donor
            if (contactType === "Donor") { 
              db.query(
                "INSERT INTO donor (donor_id) VALUES (?)",
                [externalId],
                Contacttype
              );

            // supplier
            } else if (contactType === "Supplier") { 
              db.query(
                "INSERT INTO supplier (supplier_id) VALUES (?)",
                [externalId],
                Contacttype
              );

            // household
            } else if (contactType === "Household") {
              db.query(
                "INSERT INTO external_org (org_id, org_name) VALUES (?, ?)",
                [externalId, name],
                (err) => {
                  if (err) return rollbackWithError(err);
                  db.query(
                    "INSERT INTO household (household_id, household_size) VALUES (?, ?)",
                    [externalId, householdSize],
                    Contacttype
                  );
                }
              );

            // organization
            } else if (contactType === "Organization") {
              db.query(
                "INSERT INTO external_org (org_id, org_name) VALUES (?, ?)",
                [externalId, name],
                Contacttype
              );
            } else {
              Contacttype(null);
            }
          }
        );
      }
    );
  });
});

// update contact

// delete contact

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
