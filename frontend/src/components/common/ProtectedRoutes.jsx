import {
    Navigate,
    Outlet
} from "react-router-dom";

import useAuthStore from "../../store/authStore";

import Loader from "./Loader";


const ProtectedRoute = () => {

    const user = useAuthStore(state => state.user);

    const initialized = useAuthStore(
        state => state.initialized
    );

    if (!initialized) {

        return <Loader />;

    }

    if (!user) {

        return <Navigate to="/login" replace />;

    }

    return <Outlet />;

};

export default ProtectedRoute;