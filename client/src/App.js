import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./pages/ProtectedRoute";
import "./style.css";

// Staff
import Calendar from "./pages/Calendar";
import ContactPage from "./pages/ContactPage";
import DonationLog from "./pages/logs/DonationLog";
import Deductions from "./pages/logs/Deductions";
import Home from "./pages/Home";
import Homepage from "./pages/homepage";
import HomeLayout from "./pages/HomeLayout";
import Volunteers from "./pages/Volunteers";
import Email from "./pages/Email";

import Inventory from "./pages/Inventory";
import AddItem from "./pages/AddItem";
import EditItem from "./pages/EditItem";

import Storages from "./pages/Storages";
import AddStorage from "./pages/AddStorage";
import EditStorage from "./pages/EditStorage";

import ItemTypes from "./pages/ItemTypes";
import AddItemType from "./pages/AddItemType";
import EditItemType from "./pages/EditItemType";

import StorageTypes from "./pages/StorageTypes";
import AddStorageType from "./pages/AddStorageType";
import EditStorageType from "./pages/EditStorageType";

import Login from "./pages/Login";
import Recipes from "./pages/recipes/Recipes";

// Volunteer
import VolunteerCalendar from "./pages/volunteer/VolunteerCalendar";
import VolunteerHome from "./pages/volunteer/VolunteerHome";
import VolunteerHours from "./pages/volunteer/Hours";
import VolunteerSignup from "./pages/volunteer/VolunteerSignUp";

// Admin
import Database from "./pages/admin/Database";
import StaffAccounts from "./pages/admin/StaffAccounts";
import Organization from "./pages/admin/Organization";
import ContactPageAdmin from "./pages/admin/ContactPageAdmin";

// debug
import NotFound from "./pages/NotFound";

function App() {
    return (
	    <div className="App">
	    <BrowserRouter>
            <Routes>
            {/* login page */}
            <Route path="/" element={<Homepage />} />
            <Route path="/login/:role" element={<Login />} />
            <Route path="/volunteer-signup" element={< VolunteerSignup/>}/>

	/* Delete these later; they are just here so we can develop the pages before the login */
	/*
	   <Route path="inventory" element={<Inventory />} />
            <Route path="inventory/add" element={<AddItem />} />
            <Route path="inventory/edit/:batch_id" element={<EditItem />} />

            <Route path="storages" element={<Storages />} />
            <Route path="storages/add" element={<AddStorage />} />
            <Route path="storages/edit/:storage_name" element={<EditStorage />} />

            <Route path="item-types" element={<ItemTypes />} />
            <Route path="item-types/add" element={<AddItemType />} />
            <Route path="item-types/edit/:type_name" element={<EditItemType />} />

            <Route path="storage-types" element={<StorageTypes />} />
            <Route path="storage-types/add" element={<AddStorageType />} />
            <Route path="storage-types/edit/:type_name" element={<EditStorageType />} />
	    /*

	{/* admin */}
            <Route
        path="/admin"
        element={
		<ProtectedRoute allowedRoles={['admin']}>
                <HomeLayout />
		</ProtectedRoute>
        }
            >
	    <Route index element={<h1>Admin Dashboard</h1>} />
	    <Route path="database" element={<Database />} />
	    <Route path="staff-accounts" element={<StaffAccounts />} />
	    <Route path="organization" element={<Organization />} />
	    <Route path="contacts" element={<ContactPageAdmin />} />
            </Route>

        {/* staff */}
            <Route
        path="/staff"
        element={
		<ProtectedRoute allowedRoles={['staff']}>
                <HomeLayout />
		</ProtectedRoute>
        }
            >
            <Route index element={<Home />} />
	    <Route path="calendar" element={<Calendar />} />
	    <Route path="volunteers" element={<Volunteers />} />
	    <Route path="contacts" element={<ContactPage />} />
	    <Route path="donations" element={<DonationLog />} />
            <Route path="deductions" element={<Deductions />} />
	    <Route path="recipes" element={<Recipes />} />
	    <Route path='email' element={<Email />} />

            <Route path="inventory" element={<Inventory />} />
            <Route path="inventory/add" element={<AddItem />} />
            <Route path="inventory/edit/:batch_id" element={<EditItem />} />

            <Route path="storages" element={<Storages />} />
            <Route path="storages/add" element={<AddStorage />} />
            <Route path="storages/edit/:storage_name" element={<EditStorage />} />

            <Route path="item-types" element={<ItemTypes />} />
            <Route path="item-types/add" element={<AddItemType />} />
            <Route path="item-types/edit/:type_name" element={<EditItemType />} />

            <Route path="storage-types" element={<StorageTypes />} />
            <Route path="storage-types/add" element={<AddStorageType />} />
            <Route path="storage-types/edit/:type_name" element={<EditStorageType />} />
            </Route>

        {/* volunteers */}
            <Route
        path="/volunteer"
        element={
		<ProtectedRoute allowedRoles={['volunteer']}>
                <HomeLayout />
		</ProtectedRoute>
        }
            >
            <Route index element={<VolunteerHome />} />
            <Route path="calendar" element={<VolunteerCalendar />} />
	    <Route path="hours" element={<VolunteerHours />} />
            </Route>

        {/* if invalid, redirect to not found page */}
            <Route path="*" element={<NotFound />} />
            </Routes>
	    </BrowserRouter>
	    </div>
    );
}

export default App;
