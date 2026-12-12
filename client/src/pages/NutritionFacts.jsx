import React from 'react';
import { useEffect } from "react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

const NutritionFacts = () => {

    const navigate = useNavigate()
    const location = useLocation()

    //console.log(location.pathname.split("/")[2])
    const item_type_name = location.pathname.split("/")[3]

   

    return (
	<div>
	    <h1>Nutrition facts for {item_type_name}</h1>
	</div>
    )
}

export default NutritionFacts
