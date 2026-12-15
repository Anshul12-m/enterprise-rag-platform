import {
    Navigate,
    Outlet
} from "react-router-dom";

import useAuthStore from "../../store/authStore";

const RoleRoute = ({ allowedRoles }) => {

    const user = useAuthStore(state => state.user);

    if (!user) {

        return <Navigate to="/login" replace />;

    }

    if (!allowedRoles.includes(user.role)) {
           const redirectPath =

            user.role === "super_admin"

                ? "/admin/dashboard"

                : user.organizationId

                    ? "/dashboard"

                    : "/organization";

        return <Navigate to={redirectPath} replace />;

    }

    return <Outlet />;

};

export default RoleRoute;