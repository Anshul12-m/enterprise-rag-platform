import { UserCircle } from "lucide-react";

import useAuthStore from "../../store/authStore";

const Navbar = () => {

    const user = useAuthStore(state => state.user);

    return (

        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">

            <div>

                <h2 className="text-xl font-semibold">
                    Enterprise AI Knowledge Assistant
                </h2>

                <p className="text-sm text-slate-500">
                    Your intelligent knowledge workspace
                </p>

            </div>

            <div className="flex items-center gap-3">

                <UserCircle
                    size={38}
                    className="text-blue-600"
                />

                <div>

                    <h3 className="font-semibold">
                        {user?.name}
                    </h3>

                    <p className="text-xs text-slate-500 capitalize">

                        {user?.role?.replaceAll("_", " ")}

                    </p>

                </div>

            </div>

        </header>

    );

};

export default Navbar;