import express from "express"
import mysql from "mysql2"
import cors from "cors"
import nodemailer from "nodemailer" // required for mailing
import crypto from 'crypto' // required for passwords


const app = express()

app.get("/", (req,res)=>{
    res.json("hello this is the backend")
})

app.use(express.json())
app.use(cors())


// db connection
const db = mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"changeme",
    database:"cellar_constitution_db"
});

// ========================= login ===========================

// get salt for email
app.get("/get-salt/:email", async (req, res) => {
    const p = db.promise();
    await p.beginTransaction();
    const data = await p.query("SELECT salt FROM internal_contact WHERE email=?", req.params.email)

    await p.commit()
    return res.json(data)
    	
})

// compare-hash
app.post("/check-password/:email", async (req, res) => {
    const p = db.promise()
    await p.beginTransaction()
    const [[server_hash_obj]] = (await p.query("SELECT sha256sum FROM internal_contact WHERE email=?", req.params.email))
    const server_hash = server_hash_obj.sha256sum
    
    await p.commit()

    await req
    //console.log(req.body.client_hash)
    //console.log(server_hash)
    
    if (server_hash === req.body.client_hash){
	return res.json({message: "success"})
    }
    else{
	return res.json({message: "failure"})
    }
    	
})

// check if admin
app.get("/check-registered", async (req, res) =>{
    
const q = "SELECT * FROM `admin`"
    db.query(q, (err,data)=>{

	//console.log(data)
	if(err) return res.json(err)
	if(data.length > 0){
	    return res.json({has_admin: true})}
	else{
	    return res.json({has_admin: false})
	}
	
    })
})

// register organization
app.put("/register-organization", async (req, res) => {
    const p = db.promise()
    await p.beginTransaction()
    // insert email into contact
    await p.query("INSERT IGNORE INTO contact (email) VALUES (?)", req.body.email)


    // insert email, login, password into internal contact
    const values = [
	1,
	req.body.email,
	req.body.sha256sum,
	req.body.salt
    ]

    await p.query("REPLACE INTO internal_contact (internal_id, email, sha256sum, salt) VALUES (?)", [values])

    const [[internal_id]] = (await p.query("SELECT internal_id FROM internal_contact WHERE internal_contact.email=?", req.body.email))
    const int_id = internal_id.internal_id

    await p.query("REPLACE INTO staff (internal_id) VALUES (?)", [int_id])

    // insert email, login, password into internal contact
    await p.query("REPLACE INTO \`admin\` (internal_id) VALUES (?)", [int_id])
    
    await p.commit()
    return res.json({ message: "Admin account added successfully" })

})

app.get("/is-registered/:email", async (req, res) => {
    const q =
	  `SELECT email
        FROM internal_contact AS IC
        WHERE email= ?`
            
    db.query(q,req.params.email, (err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

app.post("/login", async (req, res) => {
    const role = req.body.role
    const email = req.body.email
    const password = req.body.password

    // query password, based on role
    const p = db.promise()
    const account = await p.query(
	`SELECT
        ic.internal_id,
        ic.email,
        ic.sha256sum,
        ic.salt,
        CASE
            WHEN a.internal_id IS NOT NULL THEN 'admin'
            WHEN s.internal_id IS NOT NULL THEN 'staff'
            WHEN v.internal_id IS NOT NULL THEN 'volunteer'
            ELSE NULL
        END AS account_role
        FROM internal_contact ic
        LEFT JOIN admin a ON a.internal_id = ic.internal_id
        LEFT JOIN staff s ON s.internal_id = ic.internal_id
        LEFT JOIN volunteer v ON v.internal_id = ic.internal_id
        WHERE LOWER(ic.email) = LOWER(?)
        LIMIT 1`,
	[email]
    )

    const hash = crypto.createHash("sha256").update(account.salt + password).digest('hex')
    return res.json({internal_id: account.internal_id, email: account.email, role: account.account_role})
});

// ========================= dashboards ===========================
// staff dashboard 
app.get('/dashboard/staff', async (req, res) => { // get dashboard summary items for staff
    const p = db.promise() // use promise() to execute queries in order along with await/async (source: https://sidorares.github.io/node-mysql2/docs#using-promise-wrapper)
    
    // card values
    // get number of shifts scheduled for today
    const [[shiftsToday]] = await p.query(
	"SELECT COUNT(*) AS shiftCount FROM volunteer_shift WHERE date = CURDATE()"
    )

    // get all items expiring within 7 days 
    const [[expiring]] = await p.query(`
        SELECT COUNT(*) AS expiryCount
        FROM stored_food_item sf
        JOIN stored_item si ON si.batch_id = sf.batch_id
        WHERE si.quantity > 0
            AND sf.expiration_date BETWEEN CURDATE() AND CURDATE() + INTERVAL 7 DAY`
		)

    // get total money donated this month
    const [[money]] = await p.query(`
        SELECT SUM(amount) AS monthTotal
        FROM monetary_donation
        WHERE YEAR(timestamp) = YEAR(CURDATE()) AND MONTH(TIMESTAMP) = MONTH(CURDATE())`
				   )

    // get total # of item donations this month
    const [[items]] = await p.query(`
        SELECT COUNT(*) AS monthCount
        FROM item_donated
        WHERE YEAR(date_donated) = YEAR(CURDATE()) AND MONTH(date_donated) = MONTH(CURDATE())`
				   )

    // get volunteer hours total across x volunteers
    const [[hours]] = await p.query(`
        SELECT
            SUM(TIME_TO_SEC(TIMEDIFF(end_timestamp, start_timestamp))) / 3600 AS hours,
            COUNT(DISTINCT v_id) AS volunteers
        FROM scheduled_for
        WHERE YEAR(date) = YEAR(CURDATE()) AND MONTH(date) = MONTH(CURDATE())
            AND date <= CURDATE()`
				   )

    // get today's shifts with how many volunteers are signed up and the supervisor name
    const [todaysShifts] = await p.query(`
        SELECT
            vs.task_name AS role,
            TIME_FORMAT(vs.start_timestamp, '%H:%i') AS start_time,
            TIME_FORMAT(vs.end_timestamp, '%H:%i') AS end_time,
            vs.location,
            c.name AS manager,
            COUNT(sf.v_id) AS volunteers
        FROM volunteer_shift vs
        LEFT JOIN scheduled_for sf
            ON sf.task_name = vs.task_name
            AND sf.date = vs.date
            AND sf.start_timestamp = vs.start_timestamp
            AND sf.end_timestamp = vs.end_timestamp
            AND sf.location = vs.location
        LEFT JOIN internal_contact ic ON ic.internal_id = vs.manager_id
        LEFT JOIN contact c ON c.email = ic.email
        WHERE vs.date = CURDATE()
        GROUP BY vs.task_name, vs.date, vs.start_timestamp, vs.end_timestamp, vs.location, c.name
        ORDER BY vs.start_timestamp`
					)

    // get list of items expiring soon (within the week/next 7 days)
    const [expiringSoon] = await p.query(`
        SELECT
            si.batch_id,
            si.item_type_name AS item,
            si.quantity,
            GROUP_CONCAT(DISTINCT st.storage_name ORDER BY st.storage_name SEPARATOR ', ') AS storage,
            DATEDIFF(sf.expiration_date, CURDATE()) AS days_left
        FROM stored_food_item sf
        JOIN stored_item si ON si.batch_id = sf.batch_id
        LEFT JOIN stores st ON st.batch_id = si.batch_id
        WHERE si.quantity > 0 AND sf.expiration_date >= CURDATE()
        GROUP BY si.batch_id, si.item_type_name, si.quantity, sf.expiration_date
        ORDER BY sf.expiration_date`
					)

    // return requested dashboard items as a json
    return res.json({
	stats: { // stat card values
	    shiftsToday: shiftsToday.shiftCount,
	    expiringBatches: expiring.expiryCount,
	    donationsTotal: Number(money.monthTotal),
	    itemDonations: items.monthCount,
	    volunteerHours: Math.round(Number(hours.hours)),
	    activeVolunteers: hours.volunteers
	},
        todaysShifts,
        expiringSoon
    })
});

// volunteer dashboard
app.get("/dashboard/volunteer/:id", async (req, res) => {
    const p = db.promise()
    const identifier = req.params.id // request volunteer internal id from db

    // assign requested id as variable 
    let id
    if (Number.isInteger(Number(identifier))) { // assign identifier (numeric) to id variable
	    id = Number(identifier)
    } else { // otherwise, use email identifier to store id
	const [[volunteerId]] = await p.query(`
        SELECT ic.internal_id
        FROM internal_contact ic
        JOIN volunteer v ON v.internal_id = ic.internal_id
        WHERE ic.email = ?`, [identifier])

	id = volunteerId.internal_id
    }

    // get the current logged in volunteer and their supervisor's contact details
    const [[me]] = await p.query(`
      SELECT
        c.name,
        v.hours_worked,
        sc.name AS supervisor_name,
        sc.email AS supervisor_email,
        sc.phone_number AS supervisor_phone
      FROM volunteer v
      JOIN internal_contact ic  ON ic.internal_id = v.internal_id
      JOIN contact c ON c.email = ic.email
      JOIN internal_contact sic ON sic.internal_id = v.supervisor_id
      JOIN contact sc ON sc.email = sic.email
      WHERE v.internal_id = ?`, [id])

    // get completed shifts for that voliunteer
    // CURDATE(): https://www.w3schools.com/sql/func_mysql_curdate.asp
    // TIMEDIFF(): https://www.w3schools.com/sql/func_mysql_timediff.asp
    // TIMESTAMP(): https://www.w3schools.com/sql/func_mysql_timestamp.asp
    const [[stats]] = await p.query(`
      SELECT
        SUM(CASE
          WHEN TIMESTAMP(date, end_timestamp) <= NOW()
           AND YEAR(date) = YEAR(CURDATE()) AND MONTH(date) = MONTH(CURDATE())
          THEN TIME_TO_SEC(TIMEDIFF(end_timestamp, start_timestamp)) END) / 3600 AS hours_this_month,
        SUM(date = CURDATE()) AS shifts_today,
        SUM(TIMESTAMP(date, end_timestamp) <= NOW()) AS shifts_completed
      FROM scheduled_for
      WHERE v_id = ?`, [id])

    // get upcoming shifts and each shift's manager
    const [upcomingShifts] = await p.query(`
      SELECT
        sf.task_name AS role,
        DATE_FORMAT(sf.date, '%Y-%m-%d') AS date,
        TIME_FORMAT(sf.start_timestamp, '%H:%i') AS start_time,
        TIME_FORMAT(sf.end_timestamp, '%H:%i') AS end_time,
        sf.location,
        mc.name AS manager
      FROM scheduled_for sf
      JOIN volunteer_shift vs
        ON vs.task_name = sf.task_name
       AND vs.date = sf.date
       AND vs.start_timestamp = sf.start_timestamp
       AND vs.end_timestamp = sf.end_timestamp
       AND vs.location = sf.location
      LEFT JOIN internal_contact mic ON mic.internal_id = vs.manager_id
      LEFT JOIN contact mc           ON mc.email = mic.email
      WHERE sf.v_id = ?
        AND TIMESTAMP(sf.date, sf.end_timestamp) > NOW()
      ORDER BY sf.date, sf.start_timestamp
      LIMIT 10`, [id])

    // get requested values as a json
    return res.json({
        name: me.name,
        totalHours: me.hours_worked,
        hoursThisMonth: Math.round(Number(stats.hours_this_month) * 10) / 10,
        shiftsToday: Number(stats.shifts_today) || 0,
        shiftsCompleted: Number(stats.shifts_completed) || 0,
        nextShift: upcomingShifts[0] || null,
        upcomingShifts,
        supervisor: { // supervisor details
            name: me.supervisor_name,
            email: me.supervisor_email,
            phone: me.supervisor_phone,
        },
    })
});

// ========================= calendar ===========================
// get all shifts from calendar
app.get("/shifts", async (req, res) => {
    const p = db.promise()

    // get shift information (task name, date/time, location, etc.)
    // DATE_FORMAT(): 
    // TIME_FORMAT(): https://www.w3schools.com/sql/func_mysql_time_format.asp
    const [shifts] = await p.query(`
        SELECT
            vs.task_name AS role,
            DATE_FORMAT(vs.date, '%Y-%m-%d') AS date,
            TIME_FORMAT(vs.start_timestamp, '%H:%i') AS start_time,
            TIME_FORMAT(vs.end_timestamp, '%H:%i') AS end_time,
            vs.location,
            vs.manager_id,
            mc.name AS manager,
            COUNT(DISTINCT sf.v_id) AS volunteers
        FROM volunteer_shift vs
        LEFT JOIN scheduled_for sf
            ON sf.task_name = vs.task_name
            AND sf.date = vs.date
            AND sf.start_timestamp = vs.start_timestamp
            AND sf.end_timestamp = vs.end_timestamp
            AND sf.location = vs.location
        LEFT JOIN internal_contact mi ON mi.internal_id = vs.manager_id
        LEFT JOIN contact mc ON mc.email = mi.email
        GROUP BY
            vs.task_name,
            vs.date,
            vs.start_timestamp,
            vs.end_timestamp,
            vs.location,
            vs.manager_id,
            mc.name
        ORDER BY vs.date, vs.start_timestamp`
	)

    // get all assigned volunteers to the shifts
    const [volunteers] = await p.query(`
        SELECT
            sf.task_name AS role,
            DATE_FORMAT(sf.date, '%Y-%m-%d') AS date,
            TIME_FORMAT(sf.start_timestamp, '%H:%i') AS start_time,
            TIME_FORMAT(sf.end_timestamp, '%H:%i') AS end_time,
            sf.location,
            sf.v_id,
            c.name
        FROM scheduled_for sf
        JOIN internal_contact ic ON ic.internal_id = sf.v_id
        JOIN contact c ON c.email = ic.email`
	)
    
    // maps volutneers to their assigned shifts together
    const result = shifts.map((shift) => ({
	...shift,
	volunteers: volunteers.filter((v) => // filter volunteers who have match shift details 
		v.role === shift.role &&
        v.date === shift.date &&
        v.start_time === shift.start_time &&
        v.end_time === shift.end_time &&
        v.location === shift.location
	).map((v) => ({ id: v.v_id, name: v.name })), 
    }))

    // return mapped volunteers and gets assigned volunteers/which shifts they are assigned to 
    return res.json(result) 
});

// get shifts for specific volunteer
app.get("/shifts/volunteer/:identifier", async (req, res) => {
    const p = db.promise()
    const identifier = req.params.identifier // request volunteer id

    // store in a variable
    let volunteerId
    if (Number.isInteger(Number(identifier))) {
	volunteerId = Number(identifier)
    } else {
	const [[match]] = await p.query(`
        SELECT ic.internal_id
        FROM internal_contact ic
        JOIN volunteer v ON v.internal_id = ic.internal_id
        WHERE ic.email = ?`,
	    [identifier]
	)
	volunteerId = match.internal_id
    }

    // get all shifts the selected volunteer is assigned to 
    const [shifts] = await p.query(`
        SELECT
            vs.task_name AS role,
            DATE_FORMAT(vs.date, '%Y-%m-%d') AS date,
            TIME_FORMAT(vs.start_timestamp, '%H:%i') AS start_time,
            TIME_FORMAT(vs.end_timestamp, '%H:%i') AS end_time,
            vs.location,
            vs.manager_id,
            mc.name AS manager
        FROM volunteer_shift vs
        JOIN scheduled_for sf
            ON sf.task_name = vs.task_name
            AND sf.date = vs.date
            AND sf.start_timestamp = vs.start_timestamp
            AND sf.end_timestamp = vs.end_timestamp
            AND sf.location = vs.location
        LEFT JOIN internal_contact mi ON mi.internal_id = vs.manager_id
        LEFT JOIN contact mc ON mc.email = mi.email
        WHERE sf.v_id = ?
        ORDER BY vs.date, vs.start_timestamp`,
		[volunteerId]
	)

    // get all volunteers (including themselves) who are assigned to this volunteer's shift
    const [volunteers] = await p.query(`
        SELECT
            sf.task_name AS role,
            DATE_FORMAT(sf.date, '%Y-%m-%d') AS date,
            TIME_FORMAT(sf.start_timestamp, '%H:%i') AS start_time,
            TIME_FORMAT(sf.end_timestamp, '%H:%i') AS end_time,
            sf.location,
            sf.v_id,
            c.name
        FROM scheduled_for sf
        JOIN internal_contact ic ON ic.internal_id = sf.v_id
        JOIN contact c ON c.email = ic.email
        WHERE sf.task_name IN (
            SELECT task_name FROM volunteer_shift
        )`,
	)

    // map volunteers to their assigned shifts 
    const result = shifts.map((shift) => ({
	...shift,
	volunteers: volunteers.filter((v) =>
		v.role === shift.role &&
        v.date === shift.date &&
        v.start_time === shift.start_time &&
        v.end_time === shift.end_time &&
        v.location === shift.location
	    ).map((v) => ({ id: v.v_id, name: v.name })),
    }))

    return res.json(result) // return volunteers and assigned shifts
});

// add a shift, assign volunteers
app.post("/shifts", async (req, res) => {
    const {role, date, start_time, end_time, location, manager_id, volunteer_ids} = req.body
    const p = db.promise()
    // start transaction
    await p.beginTransaction()

    // insert shift's task name into volunteer_task table
    await p.query(
	"INSERT INTO volunteer_task (task_name) VALUES (?)",
	[role]
    )

    // get shift supervisor's id and store as variable
    if (manager_id) {
	await p.query(
	    "SELECT internal_id FROM staff WHERE internal_id = ?",
	    [Number(manager_id)]
	)
    }

    // insert details into volunteer_shift
    await p.query(`
        INSERT INTO volunteer_shift
            (task_name, manager_id, date, start_timestamp, end_timestamp, location)
        VALUES (?, ?, ?, ?, ?, ?)`,
		  [role, manager_id, date, start_time, end_time, location,]
	)

    // make empty list of all volunteer ids 
    const ids = [...new Set((Array.isArray(volunteer_ids) ? volunteer_ids : []).map(Number).filter((id) => Number.isInteger(id) && id > 0))]

    // then get id values from the database
    for (const volunteerId of ids) {
	await p.query(
	    "SELECT internal_id FROM volunteer WHERE internal_id = ?",
	    [volunteerId]
	)

    // insert v_id and other details into the scheduled_for table
	await p.query(`
        INSERT INTO scheduled_for
            (v_id, task_name, date, start_timestamp, end_timestamp, location)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [volunteerId, role, date, start_time, end_time, location]
    )
    }
    await p.commit()
    return res.status(201).json({ message: "Shift added" }) 
});

// update shift
app.put("/shifts", async(req, res) => {
    const {original, role, date, start_time, end_time, location, manager_id, volunteer_ids} = req.body
    const p = db.promise()
    await p.beginTransaction()

    // update task name
    await p.query("INSERT IGNORE INTO volunteer_task (task_name) VALUES (?)", [role])

    // update volunteer shift table
    await p.query(`
        UPDATE volunteer_shift
        SET task_name = ?, manager_id = ?, date = ?, start_timestamp = ?, end_timestamp = ?, location = ?
        WHERE task_name = ? AND date = ? AND start_timestamp = ? AND end_timestamp = ? AND location = ?`, 
		  [
		      role, manager_id, date, start_time, end_time, location, 
		      original.role, original.date, original.start_time, original.end_time, original.location,
		  ]
		 )

    // replace volunteer list with updated volunteers
    // delete old entries from scheduled_for
    await p.query(`
        DELETE FROM scheduled_for
        WHERE task_name = ? AND date = ? AND start_timestamp = ? AND end_timestamp = ? AND location = ?`,
		  [role, date, start_time, end_time, location]
		 )

    // insert new entries
    const ids = [...new Set((volunteer_ids || []).map(Number).filter((id) => id > 0))]
    for (const id of ids) {
	await p.query(
            `INSERT INTO scheduled_for (v_id, task_name, date, start_timestamp, end_timestamp, location)
                 VALUES (?, ?, ?, ?, ?, ?)`,
            [id, role, date, start_time, end_time, location]
	)
    }
    
    await p.commit()
    return res.json({ message: "Shift updated" })
});

// delete shift
app.delete("/shifts", async(req, res) => {
    const {role, date, start_time, end_time, location} = req.body
    const p = db.promise()

    // delete shift from volunteer_shift table
    await p.query(
	`DELETE FROM volunteer_shift
    WHERE task_name = ? AND date = ? AND start_timestamp = ? AND end_timestamp = ? AND location = ?`,
	[role, date, start_time, end_time, location]
    )
    return res.json({message: 'Shift Deleted'})
});

// ========================= contacts ===========================
// get all contacts
app.get("/contacts", (req, res) => {
    const q = `
    SELECT * FROM contact
    `
    db.query(q,(err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
});

// read/get external contacts
app.get("/external-contacts", (req,res)=>{
    const q = `
    SELECT 
        ec.external_id,
        ec.name,
        h.household_size,
        mc.contact_external_id AS main_contact_id,
        mc_ec.name AS main_contact_name,
        c.email_opt_out as email_opt_out,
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
    LEFT JOIN main_contact_ext mc ON mc.org_external_id = ec.external_id
    LEFT JOIN external_contact mc_ec ON mc_ec.external_id = mc.contact_external_id
    JOIN contact c on c.email = ec.email
    `
    db.query(q,(err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
});

// insert contact
app.post("/external-contacts", async (req, res) => {
    const {type, email, phone_number, name, address, email_opt_out, household_size} = req.body;
    const p = db.promise()
    await p.beginTransaction() // begin transaction

    // insert into contact first
    await p.query(
	"INSERT IGNORE INTO contact (email, phone_number, name, address, email_opt_out) VALUES (?, ?, ?, ?, ?)",
	[email, phone_number, name, address, email_opt_out]
    );

    // insert into external contact next
    const [insertResult] = await p.query(
	"INSERT INTO external_contact (email, phone_number, name, address) VALUES (?, ?, ?, ?)",
	[email, phone_number, name, address]
    );
    const externalId = insertResult.insertId; // get external_id from new contact to insert into remaining tables below

    // insert into contactTypes
    // donor
    if (type === 'Donor') { 
	await p.query(
	    "INSERT INTO donor (donor_id) VALUES (?)",
	    [externalId]
	);
	await p.query( // also insert into the external id surrogate key, which item_donor refers to
	    "INSERT INTO ext_id_surrogate_key (external_id) VALUES (?)", 
	    [externalId]
	);
	await p.query( // also insert as an item donor 
	    "INSERT INTO item_donor (donor_id) VALUES (?)", 
	    [externalId]
	);

    } else if (type === 'Supplier') { // supplier
	await p.query(
	    "INSERT INTO supplier (supplier_id) VALUES (?)", 
	    [externalId]
	);
	await p.query( // also insert into external id surrogate key, which seller refers to
	    "INSERT INTO ext_id_surrogate_key (external_id) VALUES (?)", 
	    [externalId]
	);
	await p.query( // also insert as a seller
	    "INSERT INTO seller (seller_id) VALUES (?)", 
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
    return res.status(201).json({message: "Contact added successfully",});
});

// update contact
app.put("/external-contacts/:id", async (req, res) => {
    const { name, email, phone_number, address, email_opt_out, type, household_size } = req.body
    const p = db.promise()
    await p.beginTransaction()

    // update email address first if requested
    const [[currentEmail]] = await p.query( // get current email first
	"SELECT email FROM external_contact WHERE external_id = ?",
	[req.params.id]
    )

    if (email !== currentEmail.email) { // if email is different from the current email, run update
	await p.query(
	    "UPDATE contact SET email = ? WHERE email = ?",
	    [email, currentEmail.email]
	);
    }

    await p.query( // update the rest of the contact information if requested
	"UPDATE external_contact SET name = ?, phone_number = ?, address = ? WHERE external_id = ?",
	[name, phone_number || null, address || null, req.params.id]
    )
    
    await p.query( // update the information in the main contact table as well
	`UPDATE contact c
            JOIN external_contact ec ON ec.email = c.email
            SET c.name = ?, c.phone_number = ?, c.address = ?, c.email_opt_out = ?
            WHERE ec.external_id = ?`,
	[name, phone_number || null, address || null, email_opt_out ? 1 : 0, req.params.id]
    )

    // delete if any from the old contact type
    if (type !== 'Household') { // hosuehold
	await p.query("DELETE FROM household WHERE household_id = ?", [req.params.id])
    }

    if (type !== 'Household' && type !== 'Organization') { // if old was household + organization
	await p.query( // also delete from main_contact_ext
	    "DELETE FROM main_contact_ext WHERE org_external_id = ? OR contact_external_id = ?",
	    [req.params.id, req.params.id]
	)

	await p.query( // delete from has_contacts_ext
	    "DELETE FROM has_contacts_ext WHERE org_external_id = ? OR contact_external_id = ?",
	    [req.params.id, req.params.id]
	)

	await p.query( // delete from household
	    "DELETE FROM household WHERE household_id = ?",
	    [req.params.id]
	)

	await p.query( // delete from external_org 
	    "DELETE FROM external_org WHERE org_id = ?",
	    [req.params.id]
	)
    }

    if (type !== 'Donor') { // if old was donor
	    await p.query("DELETE FROM donor WHERE donor_id = ?", [req.params.id])
    }
    if (type !== 'Supplier') { // if old was supplier
	    await p.query("DELETE FROM supplier WHERE supplier_id = ?", [req.params.id])
    }
    
    // add 
    if (type === 'Donor') {
	    await p.query("INSERT IGNORE INTO donor (donor_id) VALUES (?)", [req.params.id])
    }
    if (type === 'Supplier') {
	    await p.query("INSERT IGNORE INTO supplier (supplier_id) VALUES (?)", [req.params.id])
    }
    if (type === 'Organization' || type === 'Household') { // a household is also an organization
	    await p.query(
            "INSERT INTO external_org (org_id, org_name) VALUES (?, ?) ON DUPLICATE KEY UPDATE org_name = ?",
            [req.params.id, name, name]
	    )
    }

    if (type === 'Household') {
        const size = Number(household_size) >= 1 ? Number(household_size) : 1
        await p.query(
            "INSERT INTO household (household_id, household_size) VALUES (?, ?) ON DUPLICATE KEY UPDATE household_size = ?",
            [req.params.id, size, size]
        )
    }

    await p.commit()
    return res.json({message: 'Contact Updated'})
});

// delete contact
app.delete("/external-contacts/:id", async (req, res) => {
    const externalId = Number(req.params.id)
    const p = db.promise()
    await p.beginTransaction()

    // get the contact's email from database that needs to be deleted
    const [contacts] = await p.query(
        "SELECT email FROM external_contact WHERE external_id = ? FOR UPDATE",
        [externalId]
    )
    const {email} = contacts[0] // store contact email that you want to delete

    // delete membership and organization relationships first
    // delete from main_contact_ext table
    await p.query( 
        "DELETE FROM main_contact_ext WHERE org_external_id = ? OR contact_external_id = ?",
        [externalId, externalId]
    )

    // delete from has_contacts_ext table
    await p.query(
        "DELETE FROM has_contacts_ext WHERE org_external_id", 
        [externalId, externalId]
    )

    // delete any related log items (distribution, donations, purcahses)
    // distributed item
    await p.query(
        "DELETE FROM distributed_item WHERE external_id = ?"
        , [externalId]
    )

    // purchased item + seller
    await p.query( // delete from item_purcahsed table
        "DELETE FROM item_purchased WHERE seller_id = ?", 
        [externalId]
    )

    await p.query( // delete from seller table
      "DELETE FROM seller WHERE seller_id = ?",
      [externalId]
    )

    // donated item
    await p.query( // delete from item_donated table
      "DELETE FROM item_donated WHERE donor_id = ?",
      [externalId]
    )

    await p.query( // delete from monetary_donation table
      "DELETE FROM monetary_donation WHERE donor_id = ?",
      [externalId]
    )

    await p.query( // delete from item_donor
      "DELETE FROM item_donor WHERE donor_id = ?",
      [externalId]
    )

    // delete from contact records, and surrogate key
    await p.query(
      "DELETE FROM ext_id_surrogate_key WHERE external_id = ?",
      [externalId]
    )

    await p.query(
      "DELETE FROM household WHERE household_id = ?",
      [externalId]
    )

    await p.query(
      "DELETE FROM external_org WHERE org_id = ?",
      [externalId]
    )
    
    await p.query(
      "DELETE FROM supplier WHERE supplier_id = ?",
      [externalId]
    )

    await p.query(
      "DELETE FROM donor WHERE donor_id = ?",
      [externalId]
    )

    // delete from general external contact
    await p.query(
      "DELETE FROM external_contact WHERE external_id = ?",
      [externalId]
    )

    // lastly delete from general contact table once other child ones have been deleted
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
});

// get the organization/households main contact
app.get("/external-contacts/:id/main-contact", (req, res) => {
    const q = `
    SELECT 
        mc.contact_external_id AS main_contact_id, 
        ec.name AS main_contact_name
    FROM main_contact_ext mc
    JOIN external_contact ec ON ec.external_id = mc.contact_external_id
    WHERE mc.org_external_id = ?
    `
    db.query(q, [req.params.id], (err, data) => {
	if (err) return res.status(500).json(err)
	return res.json(data)
    })
});

// set/clear an organization/household main contact
app.put("/external-contacts/:id/main-contact", async (req, res) => {
    const p = db.promise()
    await p.beginTransaction()

    const orgId = Number(req.params.id) // request organization id
    const contactId = req.body.main_contact_id ? Number(req.body.main_contact_id) : null // request main contact's external id

    // remove current main contact
    await p.query(
	    'DELETE FROM main_contact_ext WHERE org_external_id = ?', [orgId]
    )

    // if also setting new main contact, insert new main contact into both related tables
    if (contactId !== null) {
        await p.query( // insert into main_contact_ext table
            "INSERT INTO main_contact_ext (org_external_id, contact_external_id) VALUES (?,?)",
            [orgId, contactId]
        );

        await p.query( //
            "INSERT IGNORE INTO has_contacts_ext (org_external_id, contact_external_id) VALUES (?, ?)",
            [orgId, contactId]
        );
    }

    await p.commit();
    return res.json({message: "Main Contact succesfully saved"})
});

// get members of an organization or household
app.get("/external-contacts/:id/members", (req, res) => {
    const orgId = Number(req.params.id)
    const q = `
        SELECT ec.external_id, ec.name, ec.email
        FROM has_contacts_ext h
        JOIN external_contact ec ON ec.external_id = h.contact_external_id
        WHERE h.org_external_id = ?
        ORDER BY ec.name`
    db.query(q, [orgId], (err, data) => {
	if (err) return res.status(500).json(err)
	return res.json(data)
    })
});

// add a member to an organization/household
app.post("/external-contacts/:id/members", async (req, res) => {
    const orgId = Number(req.params.id)
    const contactId = Number(req.body.contact_id)
    const p = db.promise()

    await p.query(
	`INSERT IGNORE INTO has_contacts_ext
            (org_external_id, contact_external_id)
            VALUES (?, ?)`,
	[orgId, contactId]
    )
    return res.json({ message: "Member added" })
});

// delete a member from an organization/household
app.delete("/external-contacts/:id/members/:contactid", async(req, res) => {
    const p = db.promise()
    await p.beginTransaction()

    // delete from main contact ext table
    await p.query(
	"DELETE FROM main_contact_ext WHERE org_external_id = ? AND contact_external_id =?",
	[req.params.id, req.params.contactid]
    )

    // delete from has has contact ext table
    await p.query(
	"DELETE FROM has_contacts_ext WHERE org_external_id = ? AND contact_external_id =?",
	[req.params.id, req.params.contactid]
    )

    await p.commit()
    return res.json({message: "Member removed from organization/household"})
});

// set email preference
app.put("/external-contacts/:id/email-pref", (req, res) => {
    db.query(`
        UPDATE contact c
        JOIN external_contact ec ON ec.email = c.email
        SET c.email_opt_out = ?
        WHERE ec.external_id = ? 
    `, [req.body.email_opt_out ? 1: 0, req.params.id])
    return res.json({message : 'Successfully updated email preference'})
})

// ========================= internal contacts (for admin) ===========================
// get all accounts
app.get("/accounts", (req, res) => {
  const q = `
    SELECT ic.internal_id, c.name, c.email, c.phone_number, c.address,
      CASE
        WHEN a.internal_id IS NOT NULL THEN 'Admin'
        WHEN s.internal_id IS NOT NULL THEN 'Staff'
        WHEN v.internal_id IS NOT NULL THEN 'Volunteer'
        ELSE 'None'
      END AS role
    FROM internal_contact ic
    JOIN contact c ON c.email = ic.email
    LEFT JOIN admin a ON a.internal_id = ic.internal_id
    LEFT JOIN staff s ON s.internal_id = ic.internal_id
    LEFT JOIN volunteer v ON v.internal_id = ic.internal_id
    ORDER BY c.name`
  db.query(q, (err, data) => {
    if (err) return res.status(500).json(err)
    return res.json(data)
  })
})

// create an account for volunteer/admin/staff
app.post("/accounts", async (req, res) => {
    const {name, email, phone_number, address, role} = req.body
    const p = db.promise()
    await p.beginTransaction()

    await p.query( // insert new account into general contact first
        "INSERT INTO contact (email, name, phone_number, address, email_opt_out) VALUES (?, ?, ?, ?, 0)",
        [email, name, phone_number, address]
    )

    // insert email into internal_contact then get the new id (auto creates due to AUTO_INCREMENT)
    const [result] = await p.query("INSERT INTO internal_contact (email) VALUES (?)", [email])
    const id = result.insertId

    if (role === 'Staff' || role === 'Admin') { // insert admin and staff both into the staff table (admin does have staff access)
        await p.query("INSERT INTO staff (internal_id, salary) VALUES (?, 0)", [id])
    }

    if (role === 'Admin') { // insert admins into admin table
        await p.query('INSERT INTO admin (internal_id) VALUES (?)', [id])
    }

    if (role === 'Volunteer') { // insert volunteer into volunteer table
        // get supervisor with least volunteers to assign by default
        const [[supervisor]] = await p.query(`
            SELECT s.internal_id
            FROM staff s
            LEFT JOIN volunteer v ON v.supervisor_id = s.internal_id
            GROUP BY s.internal_id
            ORDER BY COUNT(v.internal_id), s.internal_id
            LIMIT 1`
        )

        // then add volunteer 
        await p.query(
            "INSERT INTO volunteer (internal_id, hours_worked, supervisor_id) VALUES (?, 0, ?)", 
            [id, supervisor.internal_id]
        )
    }
    await p.commit()
    return res.status(201).json({ message: "Account created", internal_id: id })
})

// update account role
app.put("/accounts/:id/role", async (req, res) => {
    const {role} = req.body
    const p = db.promise()
    await p.beginTransaction()

    // insert both admins and staff into staff records
    if (role === 'Admin' || role === 'Staff') {
        await p.query ("DELETE FROM volunteer WHERE internal_id = ?", [req.params.id]) // delete previous volunteer role 
        await p.query ("INSERT IGNORE INTO staff (internal_id, salary) VALUES (?, 0)", [req.params.id]) // insert staff account into staff table
    }

    // insert admins into admin records
    if (role === 'Admin') {
        await p.query('INSERT IGNORE INTO admin (internal_id) VALUES (?)', [req.params.id])
    } else {
        await p.query("DELETE FROM admin WHERE internal_id = ?", [req.params.id]) // if now not an admin, delete admin role
    }

    // insert volunteers into volunteer records
    if (role === 'Volunteer') {
        // get a different supervisor with least assigned volunteers
        // when a staff member switches, then all volunteers get reassigned to this one
        const [[supervisor]] = await p.query(`
            SELECT s.internal_id
            FROM staff s
            LEFT JOIN volunteer v ON v.supervisor_id = s.internal_id
            WHERE s.internal_id <> ?
            GROUP BY s.internal_id
            ORDER BY COUNT(v.internal_id), s.internal_id
            LIMIT 1`, 
            [req.params.id]
        )

        // update volunteer to this new supervisor
        await p.query("UPDATE volunteer SET supervisor_id = ? WHERE supervisor_id = ?", [supervisor.internal_id, req.params.id])

        // then delete previous roles
        await p.query('DELETE FROM admin WHERE internal_id = ?', [req.params.id])
        await p.query('DELETE FROM staff WHERE internal_id = ?', [req.params.id])
        await p.query('INSERT IGNORE INTO volunteer (internal_id, hours_worked, supervisor_id) VALUES (?, 0, ?)', 
            [req.params.id, supervisor.internal_id]
        )
    }

    await p.commit()
    return res.json({ message: "Role updated" })
})

// update account details
app.put("/accounts/:id", async (req, res) => {
    const {name, email, phone_number, address} = req.body
    const p = db.promise()
    await p.beginTransaction()

    // get current email as variable
    const [[current]] = await p.query(
        "SELECT email FROM internal_contact WHERE internal_id = ?", 
        [req.params.id]
    )

    // update current email
    if (email !== current.email) {
        await p.query( // insert new email
        `INSERT INTO contact
            (email, name, phone_number, address)
            VALUES (?, ?, ?, ?)`,
        [email, name, phone_number || null, address || null]
        )

        await p.query( // update internal contact email
            "UPDATE internal_contact SET email = ? WHERE internal_id = ?", 
            [email, req.params.id]
        )

        await p.query( // delete previous email 
            `DELETE FROM contact
             WHERE email = ?
             AND NOT EXISTS (SELECT 1 FROM external_contact WHERE email = ?)
             AND NOT EXISTS (SELECT 1 FROM internal_contact WHERE email = ?)`,
            [current.email, current.email, current.email]
        )
    }

    // update other details
    await p.query(
        "UPDATE contact SET name = ?, phone_number = ?, address = ? WHERE email = ?",
        [name, phone_number, address, email]
    )

    await p.commit()
    return res.json({message : "Account updated"})
})

// ========================= volunteer ===========================
// read/get staff 
app.get("/staff", (req, res) => {
    const q = `
        SELECT s.internal_id, c.name, ic.email
        FROM staff s
        JOIN internal_contact ic ON ic.internal_id = s.internal_id
        JOIN contact c ON c.email = ic.email
        ORDER BY c.name`
    db.query(q, (err, data) => {
	if (err) return res.status(500).json(err)
	return res.json(data)
    })
});

// read/get volunteers
app.get("/volunteer", (req, res) => {
    const q = `
        SELECT
            v.internal_id,
            c.name,
            ic.email,
            c.phone_number,
            c.address,
            v.hours_worked,
            v.supervisor_id,
            sc.name AS supervisor_name
        FROM volunteer v
        JOIN internal_contact ic ON ic.internal_id = v.internal_id
        JOIN contact c ON c.email = ic.email
        JOIN internal_contact sic ON sic.internal_id = v.supervisor_id
        JOIN contact sc ON sc.email = sic.email
        ORDER BY c.name`
    db.query(q, (err, data) => {
	if (err) return res.status(500).json(err)
	return res.json(data)
    })
});

// verify a volunteer organization email during login
app.post("/login/volunteer", async (req, res) => {
    const email = String(req.body.email || "")
    const p = db.promise()
    const [[volunteer]] = await p.query(`
        SELECT v.internal_id, c.name
        FROM volunteer v
        JOIN internal_contact ic ON ic.internal_id = v.internal_id
        JOIN contact c ON c.email = ic.email
        WHERE LOWER(ic.email) = LOWER(?)`,
		[email]
	)
    return res.json({
	internal_id: volunteer.internal_id,
	name: volunteer.name,
    })
});

// add/signup volunteer to database
app.post("/volunteer", async (req, res) => {
    const { name, email, phone_number, address, supervisor_id } = req.body
    const p = db.promise()
    await p.beginTransaction()

    // checks if there is a current supervisor already assigned to the volunteer
    let assignedSupervisorId
    if (supervisor_id) {
	const [[staffMember]] = await p.query(
	    "SELECT internal_id FROM staff WHERE internal_id = ?",
	    [Number(supervisor_id)]
	);

	assignedSupervisorId = staffMember.internal_id
    } else { // if not (i.e. signup for the first time) then it auto assigns the supervisor with the least number of volunteers
	// this is editable in staff
	const [[supervisorLeastVolunteers]] = await p.query(`
            SELECT s.internal_id
            FROM staff s
            LEFT JOIN volunteer v ON v.supervisor_id = s.internal_id
            GROUP BY s.internal_id
            ORDER BY COUNT(v.internal_id), s.internal_id
            LIMIT 1`)

	assignedSupervisorId = supervisorLeastVolunteers.internal_id
    }

    // insert into contact first
    await p.query(
	"INSERT INTO contact (email, phone_number, name, address, email_opt_out) VALUES (?, ?, ?, ?, 0)",
	[email, phone_number || null, name, address || null]
    )

    // then insert as internal contact
    const [result] = await p.query(
	"INSERT INTO internal_contact (email) VALUES (?)",
	[email]
    )
    const internalId = result.insertId // get internal id

    // then insert into volunteer, new volunteers start at 0 hours
    await p.query(
	"INSERT INTO volunteer (internal_id, hours_worked, supervisor_id) VALUES (?, 0, ?)",
	[internalId, assignedSupervisorId]
    )
    await p.commit()
    return res.status(201).json({ message: "Volunteer added", internal_id: internalId })
});

// update volunteer  
app.put("/volunteer/:id", async (req, res) => {
    const id = Number(req.params.id) // request volunteer id
    const { name, phone_number, address, email, supervisor_id, hours_worked } = req.body
    const hours = Number(hours_worked) 

    const p = db.promise()
    await p.beginTransaction()

    // update selected volunteer's info
    await p.query(
        `UPDATE contact c
            JOIN internal_contact ic ON ic.email = c.email
            SET c.name = ?, c.phone_number = ?, c.address = ?
            WHERE ic.internal_id = ?`,
        [name, phone_number || null, address || null, id]
    )

    // update hours worked and supervisor
    await p.query(
	"UPDATE volunteer SET hours_worked = ?, supervisor_id = ? WHERE internal_id = ?",
	[hours, Number(supervisor_id), id]
    )

    await p.commit()
    return res.json({ message: "Volunteer updated" })
});

// delete volunteer
app.delete("/volunteer/:id", async (req, res) => {
    const id = Number(req.params.id)
    const p = db.promise()
    await p.beginTransaction()

    const [rows] = await p.query(
	`SELECT ic.email
            FROM volunteer v
            JOIN internal_contact ic ON ic.internal_id = v.internal_id
            WHERE v.internal_id = ? FOR UPDATE`,
	[id]
    )
    const { email } = rows[0]

    // delete entry in scheduled_for 
    await p.query("DELETE FROM scheduled_for WHERE v_id = ?", [id])
    await p.query("DELETE FROM volunteer WHERE internal_id = ?", [id])
    await p.query("DELETE FROM internal_contact WHERE internal_id = ?", [id])

    // remove the contact row only if nothing else uses that email
    await p.query(
	`DELETE FROM contact
            WHERE email = ?
            AND NOT EXISTS (SELECT 1 FROM external_contact WHERE email = ?)
            AND NOT EXISTS (SELECT 1 FROM internal_contact WHERE email = ?)`,
	[email, email, email]
    )

    await p.commit()
    return res.json({ message: "Volunteer deleted", internal_id: id })
});

// ========================= email ===========================
// read/get all possible email recipients, categorizing with each mass group 
app.get('/email/recipients', (req, res) => {
    const q = `
    SELECT c.name, c.email, 'Volunteer' AS recipient_group
    FROM volunteer v
    JOIN internal_contact ic ON ic.internal_id = v.internal_id
    JOIN contact c ON c.email = ic.email
    WHERE c.email IS NOT NULL AND c.email_opt_out = 0

    UNION ALL

    SELECT c.name, c.email,
        CASE
            WHEN h.household_id IS NOT NULL THEN 'Household'
            WHEN o.org_id IS NOT NULL THEN 'Organization'
            WHEN s.supplier_id IS NOT NULL THEN 'Supplier'
            WHEN d.donor_id IS NOT NULL THEN 'Donor'
            ELSE 'Other'
        END AS recipient_group
    FROM external_contact ec
    JOIN contact c ON c.email = ec.email
    LEFT JOIN household h ON h.household_id = ec.external_id
    LEFT JOIN external_org o ON o.org_id = ec.external_id
    LEFT JOIN supplier s ON s.supplier_id = ec.external_id
    LEFT JOIN donor d ON d.donor_id = ec.external_id
    WHERE c.email IS NOT NULL AND c.email_opt_out = 0
    ORDER BY name
    `
    db.query(q,(err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
});

// one shared test mail account, created the first time an email is sent
let transporter = null
const getTransporter = async () => {
    if (transporter) return transporter
    const testAccount = await nodemailer.createTestAccount()
    transporter = nodemailer.createTransport({
	host: "smtp.ethereal.email",
	port: 587,
	secure: false,
	auth: { user: testAccount.user, pass: testAccount.pass },
    })
    return transporter
}

// send email 
app.post('/email/send', async (req, res) => {
    const {subject, message, recipients} = req.body
    const p = db.promise()
    const [rows] = await p.query(
	"SELECT email FROM contact WHERE email IN (?) AND email_opt_out = 0",
	[recipients]
    )
    const emails = rows.map((r) => r.email)
    const t = await getTransporter()
    const info = await t.sendMail({
	from: '"Cellar Constitution" <no-reply@cellarconstitution.com>',
	to: "no-reply@cellarconstitution.com",
	bcc: emails,     
	subject: subject.trim(),
	text: message,
    })

    return res.json({
	message: `Email sent to ${emails.length} recipient(s)`,
	sent: emails.length,
	previewUrl: nodemailer.getTestMessageUrl(info), // link to view the test email
    })
});

// ========================= inventory ===========================
// display inventory
app.get("/inventory", (req,res)=>{
    const q = `
SELECT SI.batch_id, SI.item_type_name, SI.quantity, SI.storage_name, IT.unit_quantity, IT.measurement_unit, SI.date_received, IT.perishable, SI.expiration_date
FROM stored_item AS SI, item_type AS IT
WHERE SI.item_type_name = IT.type_name
`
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
    const q = "INSERT INTO stored_item (item_type_name, quantity, date_received, expiration_date, storage_name) VALUES (?)"
    const values = [
	req.body.item_type_name,
	req.body.quantity,
	req.body.date_received,
	req.body.expiration_date,
	req.body.storage_name == "" ? null : req.body.storage_name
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
    const q =  "UPDATE stored_item SET item_type_name = ?, quantity = ?, date_received = ?, expiration_date = ?, storage_name = ? WHERE batch_id = ?";

    const values=[
	req.body.item_type_name,
	req.body.quantity,
	req.body.date_received == "" || req.body.date_received == null ? null : req.body.date_received.toString().slice(0,10),
	req.body.expiration_date == "" || req.body.expiration_date == null ? null : req.body.expiration_date.toString().slice(0,10),
	req.body.storage_name == "" ? null : req.body.storage_name
    ]

    db.query(q,[...values,batch_id], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Stored item updated successfully.")
    })
})

// display storages
app.get("/storages", (req,res)=>{
    const q = `
SELECT S.storage_name, S.type_name, ST.temperature, S.capacity, S.location
FROM storage AS S, storage_type AS ST
WHERE ST.type_name=S.type_name;
`
    db.query(q,(err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// fetch storage
app.get("/storages/:storage_name", (req, res)=>{
    const storage_name = req.params.storage_name.replace(/%20/g, ' ');;
    const q =  "SELECT * FROM storage WHERE storage.storage_name = ?"

    db.query(q,[storage_name], (err,data)=>{
	if(err) return res.json(err)
	//console.log(data)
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
    const storage_name = req.params.storage_name.replace(/%20/g, ' ');;
    const q =  "DELETE FROM storage WHERE storage_name = ?"

    db.query(q,[storage_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Storage deleted successfully.")
    })
})

// edit storage
app.put("/storages/:storage_name", (req, res)=>{
    const storage_name = req.params.storage_name.replace(/%20/g, ' ');;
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
    const type_name = req.params.type_name.replace(/%20/g, ' ');
    //console.log(type_name)
    const q =  "SELECT * FROM item_type WHERE item_type.type_name =?"

    db.query(q,[type_name], (err,data)=>{
	if(err) return res.json(err)
	//console.log(data)
	return res.json(data)
    })
})

// display dietary flags
app.get("/dietary-flags", (req,res)=>{
    const q = "SELECT * FROM dietary_flags"
    db.query(q,(err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// fetch dietary flags
app.get("/dietary-flags/:item_type_name", (req, res)=>{
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ')
    const q = "SELECT dietary_flags.dietary_flag FROM dietary_flags WHERE dietary_flags.item_type_name = ?"

    db.query(q, [item_type_name], (err, data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// add dietary flags
app.post("/dietary-flags/:item_type_name", (req, res)=>{
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ');
    const q =  "INSERT INTO dietary_flags (`item_type_name`, `dietary_flag`) VALUES (?)";

    const values = [
	item_type_name,
	req.body.dietary_flag
    ]
    
    db.query(q,[values], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Dietary flags updated successfully.")
    })
})

// delete all dietary flags for an item type
app.delete("/dietary-flags/:item_type_name", (req, res)=>{
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ');
    console.log(item_type_name)
    const q =  "DELETE FROM dietary_flags WHERE item_type_name = ?"

    db.query(q,[item_type_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Dietary flags deleted successfully.")
    })
})

// fetch nutrition facts (for an item type)
app.get("/nutrition-facts/:item_type_name", (req, res)=>{
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ');
    const q = "SELECT * FROM nutrition_facts WHERE nutrition_facts.item_type_name = ?"

    db.query(q, [item_type_name], (err, data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// fetch specific nutrition fact (for an item type)
app.get("/nutrition-facts/:item_type_name/:nutrient_type", (req, res)=>{
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ');
    const nutrient_type = req.params.nutrient_type.replace(/%20/g, ' ');
    const q = "SELECT * FROM nutrition_facts WHERE nutrition_facts.item_type_name = ? AND nutrient_type = ?"

    db.query(q, [item_type_name, nutrient_type], (err, data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})
// add nutrition fact
app.post("/nutrition-facts/:item_type_name", (req, res)=>{
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ');
    const q =  "INSERT INTO nutrition_facts (`item_type_name`, `nutrient_type`, `quantity`, `measurement_unit`) VALUES (?)";

    const values = [
	item_type_name,
	req.body.nutrient_type,
	req.body.quantity,
	req.body.measurement_unit
    ]
    
    db.query(q,[values], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Nutrition fact added successfully.")
    })
})

// delete a nutrition fact (for an item type)
app.delete("/nutrition-facts/:item_type_name/:nutrient_type", (req, res)=>{
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ');
    const nutrient_type = req.params.nutrient_type.replace(/%20/g, ' ');
    const q =  "DELETE FROM nutrition_facts WHERE `item_type_name` = ? AND `nutrient_type` = ?"

    db.query(q,[item_type_name, nutrient_type], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Nutrition facts deleted successfully.")
    })
})

// edit nutrition fact (for an item and a value)
app.put("/nutrition-facts/:item_type_name/:nutrient_type", (req, res)=>{
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ');
    const nutrient_type = req.params.nutrient_type.replace(/%20/g, ' ');
    const q =  "UPDATE `nutrition_facts` SET `quantity`= ?, `measurement_unit` = ? WHERE `item_type_name` = ? AND `nutrient_type` = ?"

    const values=[
	req.body.quantity,
	(req.body.measurement_unit == "" ? null : req.body.measurement_unit),
	item_type_name,
	nutrient_type
    ]

    db.query(q,values, (err,data)=>{
	if(err) return res.json(err)
	return res.json("Nutrition fact updated successfully.")
    })
})

// add item type
app.post("/item-types", (req, res)=>{
    const q = "INSERT INTO item_type (`type_name`, `unit_quantity`, `measurement_unit`, perishable, storage_type_name) VALUES (?)"
    const values = [
	req.body.type_name,
	req.body.unit_quantity == null ? 1 : req.body.unit_quantity,
	req.body.measurement_unit,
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
    const type_name = req.params.type_name.replace(/%20/g, ' ');
    const q =  "DELETE FROM item_type WHERE type_name = ?"

    db.query(q,[type_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Item Type deleted successfully.")
    })
})

// edit item type
app.put("/item-types/:type_name", (req, res)=>{
    const type_name = req.params.type_name.replace(/%20/g, ' ');
    const q =  "UPDATE item_type SET `unit_quantity`=?, `measurement_unit`=?, `perishable`=?, `storage_type_name`=? WHERE type_name = ?";

    const values=[
	req.body.unit_quantity,
	req.body.measurement_unit,
	req.body.perishable === "true" || req.body.perishable === 1 ? true : false,
	req.body.storage_type_name === "" || req.body.storage_type_name === null ? null : req.body.storage_type_name
    ]

    db.query(q,[...values,type_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Item type updated successfully.")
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
    const type_name = req.params.type_name.replace(/%20/g, ' ');
    const q =  "SELECT * FROM storage_type WHERE storage_type.type_name = ?"

    db.query(q,[type_name], (err,data)=>{
	if(err) return res.json(err)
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
    const type_name = req.params.type_name.replace(/%20/g, ' ');
    const q =  "DELETE FROM storage_type WHERE type_name = ?"

    db.query(q,[type_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Storage Type deleted successfully.")
    })
})

// edit storage type
app.put("/storage-types/:type_name", (req, res)=>{
    const type_name = req.params.type_name.replace(/%20/g, ' ');
    const q =  "UPDATE storage_type SET `temperature`=? WHERE type_name = ?";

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
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ');
    const q = "SELECT * FROM recipe JOIN item_type ON recipe.item_type_name = item_type.type_name WHERE recipe.item_type_name = ?"
    
    db.query(q,[item_type_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// display recipe ingredients
app.get("/Recipes/:item_type_name/Ingredients", (req,res)=>{
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ');
    const q = "SELECT * FROM ingredient_for WHERE recipe_name = ?"

    db.query(q,[item_type_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})

// display recipe dietary flags
app.get("/Recipes/:item_type_name/Flags", (req,res)=>{
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ');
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
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ');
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
	req.params.item_type_name.replace(/%20/g, ' '),
	req.body.quantity,
    ]

    db.query(q,[values], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Ingredient successfully added.")
    })
})

// remove ingredient from recipe
app.delete("/Recipes/:item_type_name/Ingredients/:ingredient_name", (req,res)=>{
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ');
    const ingredient_name = req.params.ingredient_name;
    const q = "DELETE FROM ingredient_for WHERE recipe_name = ? AND ingredient_name = ?"

    db.query(q,[item_type_name, ingredient_name], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Ingredient successfully removed.")
    })
})

// edit ingredient quantity

app.put("/Recipes/:item_type_name/Ingredients/:ingredient_name", (req,res)=>{
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ');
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
	req.params.item_type_name.replace(/%20/g, ' '),
	req.body.dietary_flag,
    ]

    db.query(q,[values], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Dietary flag successfully added.")
    })
})

// remove dietary flag
app.delete("/Recipes/:item_type_name/Flags/:dietary_flag", (req,res)=>{
    const item_type_name = req.params.item_type_name.replace(/%20/g, ' ');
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

// ========================= my account ===========================
// get account details
app.get("/account/:email", (req,res)=>{
    const email = req.params.email;
    const q = `SELECT contact.name, contact.email, contact.phone_number, contact.address, internal_contact.internal_id FROM contact 
               JOIN internal_contact ON internal_contact.email = contact.email
               WHERE contact.email = ?`

    db.query(q,[email], (err,data)=>{
	if(err) return res.json(err)
	return res.json(data)
    })
})
// update account details
app.put("/account/:email", (req,res)=>{
    const q = "CALL update_account(?)"
    const values = [
	req.params.email,
	req.body.email,
	req.body.name,
	req.body.phone_number == "" ? null : req.body.phone_number,
	req.body.address == "" ? null : req.body.address
    ]

    db.query(q,[values], (err,data)=>{
	if(err) return res.json(err)
	return res.json("Account successfully updated.")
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
