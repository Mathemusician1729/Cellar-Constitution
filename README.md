# Cellar Constitution
This manual gives a guide for how to run and use Cellar Constitution on your local device and tutorial pages for how to use Cellar Constitution as a staff member, volunteer, or system administrator for your food bank. 

### Table of Contents
- [Installation](#installation)
  - [Requirements](#requirements)
  - [Clone project repository](#1-clone-project-repository)
  - [Set up MySQL Server](#2-set-up-mysql-server)
  - [Install dependencies](#3-install-dependencies)
  - [Starting the application](#5-starting-the-application)
- [Volunteers](#volunteers)
  - [Signing up for the first time](#signing-up-for-the-first-time)
  - [Volunteer Dashboard](#volunteer-dashboard)
  - [Shifts](#shifts)
  - [Inventory](#inventory)
  - [Logs](#logs)
  - [Recipes](#recipes)
  - [Request Shifts](#request-shifts)
  - [My Account](#my-account)
- [Staff](#staff)
  - [Staff Dashboard](#staff-dashboard)
  - [Calendar](#calendar)
  - [Volunteers](#volunteers-1)
  - [Contacts](#contacts)
  - [Inventory](#inventory-1)
  - [Recipes](#recipes-1)
  - [Email System](#email-system)
  - [Logs](#logs-1)
  - [My Account](#my-account-1)
- [Admin](#admin)
  - [Managing User Roles](#managing-user-roles)
  - [Managing Contacts & Email Preferences](#managing-contacts--email-preferences)
  - [Database](#database)
  - [My Account](#my-account-2)
- [Authors](#authors)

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

Then open MySQL Workbench, connect to `localhost` as `root`, and open [`database.SQL`](database.SQL) with **File > Open SQL Script**. Click the lightning bolt to run the whole file or copy and paste all queries into Workbench and run all queries. This creates the `cellar_constitution_db` database, and all of its tables.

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

### Inventory
### Logs
### Recipes
### Request Shifts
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

To add a new contact, click on the `Add Contact` button, and enter the contact's information and open the dropdown to select contact type. You can also toggle `Subscribe to Emails?` if the contact would like to recieve email notifications. Then click `Save Changes` to save the contact into the system.

If the contact is for a household, you must also enter their household size when adding as a new contact.

### Inventory
### Recipes
### Email System
Staff can send emails to both external recipients (donors, organizations, households) or internal recipients (volunteers) using Cellar Constitution's custom email system found in the `Email` sidebar. 

To select individual recipients to email to, click `Search by contact` and search for the recipient(s) you would like to email to. Click `Add` to add as an email recipient. 

To send a mass email to all recipients in a category(s) (e.g. all volunteers, all donors, etc.), click on the checkbox beside the category(s) you want to mass email to select them.

Send an email by clicking `Send Email`. A popup will appear to confirm that you would like to send the email to your listed recipients. Click `OK` to confirm, or click `Cancel` if you would like to go back and edit recipients/email. 

### Logs
### My Account
You can edit your personal information such as name and contact information (email, phone, address), as well as change your current password. Make sure to click `Save Changes` if you have made any edits to your account information.

## Admin
### Managing User Roles
### Managing Contacts & Email Preferences
### Database
Administrators can directly edit or delete the database from the system if needed by accessing the `Database` sidebar. 

### Staff View
### My Account
You can edit your personal information such as name and contact information (email, phone, address), as well as change your current password. Make sure to click `Save Changes` if you have made any edits to your account information.


## Authors
**Matthew Tran** | matthew.tran1@ucalgary.ca | @Mathemusician1729

**Celeste Seldenthuis** | celeste.seldenthuis@ucalgary.ca | @fallen-krill

**Lena Nguyen** | vy.nguyen6@ucalgary.ca | @vynlena
