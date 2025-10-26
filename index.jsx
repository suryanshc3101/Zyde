import Layout from "./Layout.jsx";

import Home from "./Home";

import Profile from "./Profile";

import CreateRide from "./CreateRide";

import MyRides from "./MyRides";

import DriverDashboard from "./DriverDashboard";

import AvailableRides from "./AvailableRides";

import MyTrips from "./MyTrips";

import RideDetails from "./RideDetails";

import Chat from "./Chat";

import RateRide from "./RateRide";

import SharedRideTracking from "./SharedRideTracking";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Home: Home,
    
    Profile: Profile,
    
    CreateRide: CreateRide,
    
    MyRides: MyRides,
    
    DriverDashboard: DriverDashboard,
    
    AvailableRides: AvailableRides,
    
    MyTrips: MyTrips,
    
    RideDetails: RideDetails,
    
    Chat: Chat,
    
    RateRide: RateRide,
    
    SharedRideTracking: SharedRideTracking,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Home />} />
                
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/Profile" element={<Profile />} />
                
                <Route path="/CreateRide" element={<CreateRide />} />
                
                <Route path="/MyRides" element={<MyRides />} />
                
                <Route path="/DriverDashboard" element={<DriverDashboard />} />
                
                <Route path="/AvailableRides" element={<AvailableRides />} />
                
                <Route path="/MyTrips" element={<MyTrips />} />
                
                <Route path="/RideDetails" element={<RideDetails />} />
                
                <Route path="/Chat" element={<Chat />} />
                
                <Route path="/RateRide" element={<RateRide />} />
                
                <Route path="/SharedRideTracking" element={<SharedRideTracking />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}