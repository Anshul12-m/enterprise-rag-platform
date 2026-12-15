import { Navigate, Outlet } from "react-router-dom";

import useAuthStore from "../../store/authStore";


const OrganizationRoute = () => {

    const user = useAuthStore(state => state.user);


    if (!user) {

        return <Navigate to="/login" replace />;

    }


    if (user.role === "super_admin") {

        return <Navigate
            to="/admin/dashboard"
            replace
        />;

    }


    if (!user.organizationId) {

        return <Navigate
            to="/organization"
            replace
        />;

    }


    return <Outlet />;

};

export default OrganizationRoute;