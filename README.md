# Cellar Constitution
This manual gives a guide for how to run and use Cellar Constitution on your local device and tutorial pages for how to use Cellar Constitution as a staff member, volunteer, or system administrator for your food bank. 

### Table of Contents
- [**Installation**](#installation)
  - [Requirements](#requirements)
  - [Clone project repository](#1-clone-project-repository)
  - [Set up MySQL Server](#2-set-up-mysql-server)
  - [Install dependencies](#3-install-dependencies)
  - [Starting the application](#5-starting-the-application)
- [**Volunteers**](#volunteers)
  - [Signing up for the first time](#signing-up-for-the-first-time)
  - [Volunteer Dashboard](#volunteer-dashboard)
  - [Shifts](#shifts)
  - [Logs](#logs)
  - [Recipes](#recipes)
  - [My Account](#my-account)
- [**Staff**](#staff)
  - [Staff Dashboard](#staff-dashboard)
  - [Calendar](#calendar)
  - [Volunteers](#volunteers-1)
  - [Contacts](#contacts)
  - [Logs](#logs-1)
    - [Logging Donations/Purchases](#logging-donationspurchases)
    - [Logging Deductions](#logging-deductions)
  - [Inventory](#inventory)
    - [Items](#items)
    - [Item Types](#item-types)
    - [Storages](#storages)
    - [Storage Types](#storage-types)
  - [Recipes](#recipes-1)
  - [Email System](#email-system)
  - [My Account](#my-account-1)
- [**Admin**](#admin)
  - [Staff Accounts](#staff-accounts)
  - [Contacts & Email Preferences](#contacts--email-preferences)
  - [My Account](#my-account-2)
- [**Authors**](#authors)

## Installation

### Requirements
- [**Node.js**](https://nodejs.org/) 20 or newer
- **npm**, included with Node.js
- [**MySQL Community Server 8.0**](https://dev.mysql.com/downloads/installer/), or a compatible MariaDB server
- [**Git**](https://git-scm.com/)

It is also recommended (though optional) to have **MySQL Workbench** installed as well. Workbench can be installed [here](https://dev.mysql.com/downloads/workbench/), or you can install both Workbench and Community Server together using the [MySQL Installer](https://dev.mysql.com/downloads/installer/).

### 1. Clone project repository

From your terminal run:

```bash
git clone https://github.com/Mathemusician1729/Cellar-Constitution.git
```
and navigate to the project folder:
```bash
cd Cellar-Constitution
```

### 2. Set up MySQL Server
On Windows, you can start MySQL Server from an administrator terminal and run:

```bash
net start MySQL80
```

Open MySQL Community Server, then set up the following connection:

```js
host: "localhost",
user: "root",
password: "changeme",
database: "cellar_constitution_db"
```

You can either set your MySQL `root` password to `changeme` like shown, or change the `password` value in `backend/index.js` to your own root password.

Then open MySQL Workbench, connect to `localhost` as `root`, and run [`DDL_statements.sql`](DDL_statements.SQL) **first**, then [`log_queries.sql`](log_queries.sql) after, with **File > Open SQL Script**. Click the lightning bolt to run the whole file or copy and paste all queries into Workbench and run all queries. This creates the `cellar_constitution_db` database, and all of its tables.

Without Workbench, you can also run it from a terminal instead:

```bash
mysql -u root -p < database.SQL
```


### 3. Install dependencies

Open a terminal in the repository and run the following to install all frontend dependencies:

```bash
cd client
npm install
```

Open a second terminal in the repository and run the following to install all backend dependencies:

```bash
cd backend
npm install
```

### 5. Starting the application

Start the backend first. Run:

```bash
cd backend
npm start
```

The backend uses port `8080` and is available at http://localhost:8080

In a second terminal, start the frontend and run:

```bash
cd client
npm start
```

The React development server uses port `3000`. Open it in a browser at http://localhost:3000


Both terminals must stay open while you use the app. To stop either server, return to its terminal and press `Ctrl+C`.

## Volunteers
### Signing up for the first time?
To sign up to volunteer, go to the welcome page and click on `Sign Up to Volunteer`. 

Enter in all required fields and create a new password and click `Sign up`. You will then be registered as a volunteer in the system, and can successfully log in at any time by accessing `Volunteer Login` at the welcome page using your Cellar Constitution email address and password. 

### Volunteer Dashboard
The Volunteer Homepage Dashboard includes a general summary of upcoming shifts for the volunteer that day, as well as KPI cards displaying total hours worked during the month, number of shifts happening during the day, number of shifts completed, and when the earliest next shift occurs. 

The dashboard also displays the contact information (email, phone) for their supervisor.

### Shifts
Volunteers can view all their own upcoming shifts using the Calendar feature found in the `Shift Calendar` sidebar. 

A calendar view will be displayed, and if a shift is scheduled, will be shown on the date slot it occurs over the time duration, and will display the shift's task and duration that day. 

Clicking on a scheduled shift will give more information about that shift, including date and time it occurs, location, supervisor/manager, and all volunteers assigned to this shift. Click on `Close` to go back to the main calendar view.

You can go to the previous or next week by clicking on the arrow buttons. You can also change calendar view by clicking on `Month`, `Week` or `Day` view. 

To search and go to a specific date, click on the `Go to Date:` search bar and select the date you want to view. Click `Go` and the calendar will display the Month/Week/Day view during when that date occurs. You can also switch back to the current date by clicking on `Today`.

Volunteers can only view shifts that they are assigned to. 

### Logs
Volunteers can view all donations that have been recieved by the organization, as well as all deductions (distributions or discards) of items by clicking on the `Logs` sidebar. 

Click on `Donations` or `Deductions`to filter to and view that log type. 

Donations will display `Date` donated, `Donor` name, `Type` of donation (e.g. money, item) and `Details` of donation (e.g. what was donated). 

Deductions (e.g. discards, distributions) will display `Date` the deduction was made, `Type` of deduction, `Item` deducted, `Quantity` of items removed, and `Details`. For discards, the written reason for discard will be included in the `Details` box.

#### Logging Donations/Purchases
To log a donation/purchase, click on `Log donation/purchase`, select whether a donation or purchase is being made. If a donation was selected, select whether the donation is an `item` donation or a `money` donation.

If an `item` donation was selected, enter the donor information, item type being donated, quantity donated, where to store donation, and date recieved. If a donor is not found, make sure to add the donor and their contact information in the `Contacts` page, or if an item type does not exist, make sure to add the `Item Type` in the `Inventory` page.

If a `money` donation wa selected, enter the donor information, and the amount donated. If a donor is not found, make sure to add the donor and their contact information in the `Contacts` page.

#### Logging Deductions
To log a deduction, click on `Log deduction` and select the deduction as a distribution (e.g. send to a household or elsewhere), discard, or if used in a recipe. Select the item(s) being deducted and enter the quantity being removed from the inventory. 

If the deduction is a distribution, select the organization/household where the deduction is being sent to, then click `Save Deduction` to log the distribution, and remove item(s) from the inventory. 

If the deduction is a discard, select a reason for the discard, then click `Save Deduction` to log the distribution, and remove item(s) from the inventory. 

If the item(s) is used in a recipe, select the recipe(s) that the item is being used in, then click `Save Deduction` to log the distribution, and remove item(s) from the inventory. 

### Recipes
Volunteers can view and add recipes to the system by clicking on the `Recipes` sidebar.

Recipes can be searched for using the search bar, and can be searched either by recipe name, or by any ingredients that the recipe contains. Click on the recipe to view the recipe, all ingredients used, and portions served.   

To add a recipe, click on `Add Recipe`.

To edit a recipe, open the recipe you want to edit, and click on the `Edit recipe`.

To log a batch made using this recipe, open the recipe that a batch has been made for and click on `Log batch made`.

### My Account
You can edit your personal information such as name and contact information (email, phone, address), as well as change your current password. Make sure to click `Save Changes` if you have made any edits to your account information.

## Staff
### Staff Dashboard
The Staff Homepage Dashboard includes a brief general summary of scheduled shifts happening during that day (including date/time, roles, shift supervisor, and available volunteers), a list of all items expected to expire within the week, as well as a few KPI cards displaying number of shifts occurring during the day, number of batches expiring within the next 7 days, total donations made during this month, and total number of volunteer hours during the month.

### Calendar
Staff can view, manage, and schedule all upcoming shifts using the Calendar feature found in the `Calendar` sidebar. 

A calendar view will be displayed, and if a shift is scheduled, will be shown on the date slot it occurs over the time duration, and will display the shift's task and duration that day. 

Clicking on a scheduled shift will give more information about that shift, including date and time it occurs, location, supervisor/manager, and all volunteers assigned to this shift. Click on `Close` to go back to the main calendar view. 

You can go to the previous or next week by clicking on the arrow buttons. You can also change calendar view by clicking on `Month`, `Week` or `Day` view. 

To search and go to a specific date, click on the `Go to Date:` search bar and select the date you want to view. Click `Go` and the calendar will display the Month/Week/Day view during when that date occurs. You can also switch back to the current date by clicking on `Today`.

To add a new shift, click on `Add Shift`. Enter the shift date, start and end time, select a location from the dropdown, task name, select a manager from the dropdown, and type in the names of all volunteers (comma separated for each volunteer) to assign them to the shift. Select `Add New Shift` to schedule this shift. 

To edit a shift, click on the shift you want to edit on the calendar to open up the detailed view of that shift. Click `Edit` and make your desired changes.

To delete a shift, click on the shift you want to edit on the calendar to open up the detailed view of that shift. Click `Delete`, which will bring up a popup to confirm shift deletion. Click `OK` to confirm, then the shift is deleted from the calendar.

### Volunteers
Staff can view all registered volunteers by clicking the `Volunteers` sidebar. 

Staff can search for volunteers using the search bar or filter volunteers by supervisor. 

Staff can also edit volunteer information, such as name, phone number, hours, and assigned supervisor by clicking `Edit` on the volunteer you want to edit. 

Staff can also delete volunteers from the database by clicking `Delete` on the volunteer you want to remove. Removing a volunteer also removes all of their sign-ups in the schedule. 

Staff can also add new volunteers to the database at the bottom of the page and entering in the volunteer's information into the fields. 

If no supervisor is selected, the volunteer is automatically assigned to the supervisor with the least number of volunteers assigned to them. The assigned supervisor can be edited by clicking `Edit` on the volunteer you want to reassign, and going to the `Supervisor` dropdown. Click on the new supervisor you want to reassign, then click `Save Changes`. 

### Contacts
Staff can view all external contacts (Donors, Suppliers, Households, and external Organizations which the organzation has contact with) by clicking the `Contacts` sidebar.

Staff can search through the contacts list using the search bar, and can filter contacts by type (Donor, Supplier, Household, Organization).

For multiple contacts under the same name, `Contacts` also displays which contact information is the primary/main contact to reach out to.

To add a new contact, click `Add Contact`, and enter the contact's information and open the dropdown to select contact type. You can also toggle `Subscribe to Emails?` if the contact would like to recieve email notifications. Then click `Save Changes` to save the contact into the system.

If the contact is for a household, you must also enter their household size when adding as a new contact.

### Logs
Staff can view and edit all donations/purchases that have been recieved by the organization, as well as all deductions (distributions or discards) of items by clicking on the `Logs` sidebar. 

Click on `Donations`, `Deductions` or `Purchases` to filter to and view that log type. 

Donations will display `Date` donated, `Donor` name, `Type` of donation (e.g. money, item) and `Details` of donation (e.g. what was donated). 

Deductions (e.g. discards, distributions) will display `Date` the deduction was made, `Type` of deduction, `Item` deducted, `Quantity` of items removed, and `Details`. For discards, the written reason for discard will be included in the `Details` box.

Purchases will display `Date` the purchase was made, `Seller`, `Item` purchased, `Quantity` purchased, and `Price`. 

#### Logging Donations/Purchases
To log a donation/purchase, click on `Log donation/purchase`, select whether a donation or purchase is being made. If a donation was selected, select whether the donation is an `item` donation or a `money` donation.

If an `item` donation was selected, enter the donor information, item type being donated, quantity donated, where to store donation, and date recieved. If a donor is not found, make sure to add the donor and their contact information in the `Contacts` page, or if an item type does not exist, make sure to add the `Item Type` in the `Inventory` page.

If a `money` donation wa selected, enter the donor information, and the amount donated. If a donor is not found, make sure to add the donor and their contact information in the `Contacts` page.

#### Logging Deductions
To log a deduction, click on `Log deduction` and select the deduction as a distribution (e.g. send to a household or elsewhere), discard, or if used in a recipe. Select the item(s) being deducted and enter the quantity being removed from the inventory. 

If the deduction is a distribution, select the organization/household where the deduction is being sent to, then click `Save Deduction` to log the distribution, and remove item(s) from the inventory. 

If the deduction is a discard, select a reason for the discard, then click `Save Deduction` to log the distribution, and remove item(s) from the inventory. 

If the item(s) is used in a recipe, select the recipe(s) that the item is being used in, then click `Save Deduction` to log the distribution, and remove item(s) from the inventory. 

### Inventory
Staff can view all stored items, storages, and types of items currently held in inventory by clicking the `Inventory` sidebar. 

The Inventory table shown will display each `Batch ID`, `Item Type` (e.g. milk, apples), `Quantity` being stored, `Unit Quantity` (units to measure how much of an item there is), `Storage` it is currently being held in, `Date Recieved`, any `Dietary Flags` and `Nutrition Facts`, a `Perishable` flag (whether the item is perishable or not), and its `Expiration Date`.

#### Items
To add new item(s) to the inventory, click on `Add new item`, and enter the item name, quantity to put in storage, date that it has been stored, and expiry date. 

To edit an item, click on the `Edit` button on the inventory page on the row for the item you want to edit, make edits, then click `Update` to save the changes. 

To delete an item, click on the `Delete` button on the inventory page the row for the item you want to delete. 

#### Item Types
To view all item types, click on `View item types`, which will display a list of item types with `Item Type Name`, `Unit Quantity` (how many units of item is being stored), `Perishable` (flag whether an item is perishable or not), `Proper Storage` (where to properly store items), `Dietary Flags`, and `Recipes` the item is used in. 

To add an item type, click on `Add new item type` on the item types page, and enter the item type name, unit quantity and units measured in (e.g. lbs, kg), check box if perishable, and its storage type, and any dietary flags if applicable. 

To make changes to an item type, click on the `Update` button on the item types page, on the item type you want to edit. To delete an item type, click on the `Delete` button on the item types page, on the item type you want to remove. 

#### Storages
To view storages, click on `View Storages` on, which displays the `Storage Name`, `Storage Type` (e.g. fridge, dry storage), `Temperature` , `Capacity` (in L), and `Location`. 

To add a new storage, click on `Add new storage` and enter the storage name, storage type, capacity, and location. 

To make changes to a storage, click on the `Update` button on the storage you want to edit. To delete a storage, click on the `Delete` button on the storage you want to remove.

#### Storage Types
To view all storage types, click on `View Storage Types`, which displays the `Storage Type Name` and `Temperature`. 

To add a new storage type click on `Add new storage type` and enter the name of the storage type and its temperature. 

To make changes to a storage type, click on the `Update` button on the storage type you want to edit. To delete a storage type, click on the `Delete` button on the storage type you want to remove.

First, you need to add storage types. Then, add storages, then item types, then items. Items are represented by a "batch ID". Nutrition facts should be entered for the unit quantity for each item type. It should display on the page what quantity each nutrition fact is for.

The temperature of a storage type is intended as an approximate measure. Inventory items can be assigned any storage, even if the storage type doesn't match their "proper storage" value. The "proper storage" attribute is intended as a guideline.

When editing, if you wish to clear a field, type something into it and then delete it after. This only works for fields that our database allows to be null.

Dietary flags should be entered separated by commas and with no spaces.

You can delete items from the inventory, but this feature is intended for accidents and for editing entires in database, not for tracking. See the Logs section for information on how to remove things in a way that is tracked.

### Recipes
Staff can view and add recipes to the system by clicking on the `Recipes` sidebar.

Recipes can be searched for using the search bar, and can be searched either by recipe name, or by any ingredients that the recipe contains. Click on the recipe to view the recipe, all ingredients used, and portions served.   

To add a recipe, click on `Add Recipe`.

To edit a recipe, open the recipe you want to edit, and click on the `Edit recipe`.

To log a batch made using this recipe, open the recipe that a batch has been made for and click on `Log batch made`.

### Email System
Staff can send emails to both external recipients (donors, organizations, households) or internal recipients (volunteers) using Cellar Constitution's custom email system found in the `Email` sidebar. 

To select individual recipients to email to, click `Search by contact` and search for the recipient(s) you would like to email to. Click `Add` to add as an email recipient. 

To send a mass email to all recipients in a category(s) (e.g. all volunteers, all donors, etc.), click on the checkbox beside the category(s) you want to mass email to select them.

Send an email by clicking `Send Email`. A popup will appear to confirm that you would like to send the email to your listed recipients. Click `OK` to confirm, or click `Cancel` if you would like to go back and edit recipients/email. 

### My Account
You can edit your personal information such as name and contact information (email, phone, address), as well as change your current password. Make sure to click `Save Changes` if you have made any edits to your account information.

## Admin
### Staff Accounts
Administrators can directly manage and edit staff roles within the organization for all staff members. To access this, click on the `Staff Accounts` sidebar.

By default, this page displays all team/staff contact information, including name, email, and role (`Staff`, `Administrator`, `Volunteer`). You can filter contacts by role by clicking on `Staff`, `Administrator` or `Volunteer`.

To edit a role, go to the row of the contact you want to change role of, and select the new role that you want to assign this contact. Click `Save changes` to save this new role. Note that only Administrators can edit roles for all staff members. 

### Contacts & Email Preferences
Adminstrators can view and manage all external contacts by clicking on the `Contacts & Email Preferences` sidebar.

You can use the search bar at the top to search contacts directly, or filter contacts by type (Donor, Supplier, etc.), or by email preferences. The table displays contact `Name`, `Email`, `Type`, and `Email Preference` (whether they are subscribed to organization emails, or not).

To edit a contact, click on `Edit` for the contact you want to edit and enter updated information. 

To delete a contact(s), select the checkbox beside the contact(s) you want to remove, then click `Delete x selected` to delete the contact from the database. Note that only administrators can delete contacts from the database.  

### My Account
You can edit your personal information such as name and contact information (email, phone, address), as well as change your current password. Make sure to click `Save Changes` if you have made any edits to your account information.

## Authors
**Matthew Tran** | matthew.tran1@ucalgary.ca | @Mathemusician1729

**Celeste Seldenthuis** | celeste.seldenthuis@ucalgary.ca | @fallen-krill

**Lena Nguyen** | vy.nguyen6@ucalgary.ca | @vynlena
