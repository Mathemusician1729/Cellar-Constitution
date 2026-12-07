import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Calendar from "./pages/Calendar";
import ContactPage from "./pages/ContactPage";
import DonationLog from "./pages/DonationLog";
import Home from "./pages/Home";
import Homepage from "./pages/homepage";
import HomeLayout from "./pages/HomeLayout";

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
import Recipes from "./pages/recipes";
import "./style.css";

import ProtectedRoute from "./pages/ProtectedRoute";
import VolunteerCalendar from "./pages/volunteer/VolunteerCalendar";
import VolunteerHome from "./pages/volunteer/VolunteerHome";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          {/* login page */}
          <Route path="/" element={<Homepage />} />
          <Route path="/login/:role" element={<Login />} />

          {/* staff */}
          <Route
            path="/home"
            element={
              <ProtectedRoute allowedRoles={['admin', 'staff']}>
                <HomeLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Home />} />
				<Route path="calendar" element={<Calendar />} />
				<Route path="contact" element={<ContactPage />} />
				<Route path="contact/:type" element={<ContactPage />} />
				<Route path="donations" element={<DonationLog />} />
				<Route path="recipes" element={<Recipes />} />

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
          </Route>

          {/* anything unknown goes back to the start page */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;