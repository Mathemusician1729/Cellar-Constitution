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
app.get("/Recipes", (req,res)=>{
    const q = "SELECT * FROM recipe JOIN item_type ON recipe.item_type_name = item_type.type_name"
    
    db.query(q,(err,data)=>{
    if(err) return res.json(err)
    return res.json(data)
    })
})

// get recipe
app.get("/Recipes/:item_type_name", (req,res)=>{
    const item_type_name = req.params.item_type_name;
    const q = "SELECT * FROM recipe JOIN item_type ON recipe.item_type_name = item_type.type_name WHERE recipe.item_type_name = ?"
    
    db.query(q,[item_type_name], (err,data)=>{
    if(err) return res.json(err)
    return res.json(data)
    })
})

// display recipe ingredients
app.get("/Recipes/:item_type_name/Ingredients", (req,res)=>{
    const item_type_name = req.params.item_type_name;
    const q = "SELECT * FROM ingredient_for WHERE recipe_name = ?"

    db.query(q,[item_type_name], (err,data)=>{
    if(err) return res.json(err)
    return res.json(data)
    })
})

// display recipe dietary flags
app.get("/Recipes/:item_type_name/Flags", (req,res)=>{
    const item_type_name = req.params.item_type_name;
    const q = "SELECT * FROM dietary_flags WHERE item_type_name = ?"

    db.query(q,[item_type_name], (err,data)=>{
    if(err) return res.json(err)
    return res.json(data)
    })
})

// add recipe
app.post("/Recipes", (req,res)=>{
    const q = "INSERT INTO recipe (item_type_name) VALUES (?)"
    const values = [
    req.body.item_type_name
    ]

    db.query(q,[values], (err,data)=>{
    if(err) return res.json(err)
    return res.json("Recipe successfully added.")
    })
})

// delete recipe
app.delete("/Recipes/:item_type_name", (req,res)=>{
    const item_type_name = req.params.item_type_name;
    const q0 = "SELECT * FROM used_in WHERE recipe_name = ?"
    const q1 = "DELETE FROM ingredient_for WHERE recipe_name = ?"
    const q2 = "DELETE FROM recipe WHERE item_type_name = ?"

    db.query(q0,[item_type_name], (err,data)=>{
    if(err) return res.json(err)
    if(data.length > 0) return res.json("Cannot delete recipe because it's been used in a deduction.")

    db.query(q1,[item_type_name], (err,data)=>{
    if(err) return res.json(err)

    db.query(q2,[item_type_name], (err,data)=>{
    if(err) return res.json(err)
    return res.json("Recipe successfully deleted.")
    })
    })
    })
})
// add ingredient to recipe
app.post("/Recipes/:item_type_name/Ingredients", (req, res)=>{
    const q = "INSERT INTO ingredient_for (ingredient_name, recipe_name, quantity) VALUES (?)"
    const values = [
    req.body.ingredient_name,
    req.params.item_type_name,
    req.body.quantity,
    ]

    db.query(q,[values], (err,data)=>{
    if(err) return res.json(err)
    return res.json("Ingredient successfully added.")
    })
})

// remove ingredient from recipe
app.delete("/Recipes/:item_type_name/Ingredients/:ingredient_name", (req,res)=>{
    const item_type_name = req.params.item_type_name;
    const ingredient_name = req.params.ingredient_name;
    const q = "DELETE FROM ingredient_for WHERE recipe_name = ? AND ingredient_name = ?"

    db.query(q,[item_type_name, ingredient_name], (err,data)=>{
    if(err) return res.json(err)
    return res.json("Ingredient successfully removed.")
    })
})

// edit ingredient quantity
app.put("/Recipes/:item_type_name/Ingredients/:ingredient_name", (req,res)=>{
    const item_type_name = req.params.item_type_name;
    const ingredient_name = req.params.ingredient_name;
    const q = "UPDATE ingredient_for SET quantity = ? WHERE recipe_name = ? AND ingredient_name = ?"

    const values=[
    req.body.quantity
    ]

    db.query(q,[...values, item_type_name, ingredient_name], (err,data)=>{
    if(err) return res.json(err)
    return res.json("Ingriedent quantity successfully updated.")
    })
})

// add dietary flag
app.post("/Recipes/:item_type_name/Flags", (req,res)=>{
    const q = "INSERT INTO dietary_flags (item_type_name, dietary_flag) VALUES (?)"
    const values = [
    req.params.item_type_name,
    req.body.dietary_flag,
    ]

    db.query(q,[values], (err,data)=>{
    if(err) return res.json(err)
    return res.json("Dietary flag successfully added.")
    })
})

// remove dietary flag
app.delete("/Recipes/:item_type_name/Flags/:dietary_flag", (req,res)=>{
    const item_type_name = req.params.item_type_name;
    const dietary_flag = req.params.dietary_flag;
    const q = "DELETE FROM dietary_flags WHERE item_type_name = ? AND dietary_flag = ?"

    db.query(q,[item_type_name, dietary_flag], (err,data)=>{
    if(err) return res.json(err)
    return res.json("Dietary flag sucessfully removed.")
    })
})

// ========================= logs ===========================
// display item donation log
app.get("/ItemDonationLog", (req,res)=>{
    const q = "SELECT * FROM donation_log ORDER by date_donated DESC"
    db.query(q,(err,data)=>{
    if(err) return res.json(err)
    return res.json(data)
    })
})

// display monetary donation log
app.get("/MonetaryDonationLog", (req,res)=>{
    const q = "SELECT * FROM monetary_donation_log ORDER by timestamp DESC"
    db.query(q,(err,data)=>{
    if(err) return res.json(err)
    return res.json(data)
    })
})

// display purchase log
app.get("/PurchaseLog", (req,res)=>{
    const q = "SELECT * FROM purchase_log ORDER by date_purchased DESC"
    db.query(q,(err,data)=>{
    if(err) return res.json(err)
    return res.json(data)
    })
})

// display deduction log
app.get("/DeductionLog", (req,res)=>{
    const q = "SELECT * FROM deduction_log ORDER by timestamp DESC"
    db.query(q,(err,data)=>{
    if(err) return res.json(err)
    return res.json(data)
    })
})

// log item donation
app.post("/ItemDonationLog", (req,res)=>{
    const q = "CALL log_item_donation(?)"
    const values = [
    req.body.donor_id,
    req.body.item_type_name,
    req.body.quantity,
    req.body.storage_name,
    req.body.date_donated,
    req.body.expiration_date == null 
    || req.body.expiration_date == "" ? null : req.body.expiration_date
    ]

    db.query(q,[values], (err,data)=>{
    if(err) return res.json(err)
    return res.json("Item donation successfully logged.")
    })
})

// log monetary donation
app.post("/MonetaryDonationLog", (req,res)=>{
    const q = "CALL log_monetary_donation(?)"
    const values = [
    req.body.donor_id,
    req.body.amount
    ]

    db.query(q,[values], (err,data)=>{
    if(err) return res.json(err)
    return res.json("Monetary donation successfully logged.")
    })
})

// log purchase
app.post("/PurchaseLog", (req,res)=>{
    const q = "CALL log_purchase(?)"
    const values = [
    req.body.seller_id,
    req.body.item_type_name,
    req.body.quantity,
    req.body.storage_name,
    req.body.price,
    req.body.date_purchased,
    req.body.expiration_date == null 
    || req.body.expiration_date == "" ? null : req.body.expiration_date
    ]

    db.query(q,[values], (err,data)=>{
    if(err) return res.json(err)
    return res.json("Purchase successfully logged.")
    })
})
// log deduction
app.post("/DeductionLog", (req,res)=>{
    const q = "CALL log_deduction(?)"
    const values = [
    req.body.batch_id,
    req.body.quantity,
    req.body.type,
    req.body.reason == null ? null : req.body.reason,
    req.body.external_id == null ? null : req.body.external_id,
    req.body.recipe_name == null ? null : req.body.recipe_name
    ]

    db.query(q,[values], (err,data)=>{
    if(err) return res.json(err)
    return res.json("Deduction successfully logged.")
    })
})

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
