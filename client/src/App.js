import { BrowserRouter, Routes, Route} from "react-router-dom";
import AddContact from "./pages/AddContact";
import AddDeduction from "./pages/AddDeduction";
import Calendar from "./pages/Calendar";
import ContactPage from "./pages/ContactPage";
import Dedutions from "./pages/Deductions";
import DonationLog from "./pages/DonationLog";
import Home from "./pages/Home"; 
import Homepage from "./pages/homepage";
import HomeLayout from "./pages/HomeLayout"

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

import Login from "./pages/Login"
import Recipes from "./pages/recipes";

import Email from "./pages/Email"

import "./style.css"


function App() {
    return ( // allow for page to update based on path
	    <div className="App">
	    <BrowserRouter> 
            <Routes>
            <Route path="/" element={<Homepage/>}/>

		<Route path="/AddItem/" element={<AddItem/>}/>
	    <Route path="/EditItem/:batch_id" element={<EditItem/>}/>

	    <Route path="/Storages" element={<Storages/>}/>
	    <Route path="/AddStorage" element={<AddStorage/>}/>
	    <Route path="/EditStorage/:storage_name" element={<EditStorage/>}/>
	    
	    <Route path="/ItemTypes" element={<ItemTypes/>}/>
	    <Route path="/AddItemType" element={<AddItemType/>}/>
	    <Route path="/EditItemType/:type_name" element={<EditItemType/>}/>
	    
	    <Route path="/StorageTypes" element={<StorageTypes/>}/>
	    <Route path="/AddStorageType" element={<AddStorageType/>}/>
	    <Route path="/EditStorageType/:type_name" element={<EditStorageType/>}/>
	    
	    <Route path="/login/:role" element={<Login/>}/>
	    <Route path="/home" element={<HomeLayout/>}> {/* Put dashboard links under this line, make sure routes are the same as routes in Sidebar.jsx */}
            <Route index element={<Home/>}/>
            <Route path='calendar' element={<Calendar/>}/>
            <Route path='contact' element={<ContactPage/>}/>
            <Route path='contact/:type' element={<ContactPage/>}/>
            <Route path='donations' element={<DonationLog/>}/>
            <Route path='recipes' element={<Recipes/>} />
			<Route path="inventory" element={<Inventory/>}/>
			<Route path="email" element={<Email/>}/>
          </Route>
	</Routes>
	    </BrowserRouter>
	    </div>
    );

}

export default App;
