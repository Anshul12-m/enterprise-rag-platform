import { useState } from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import {
    BrainCircuit,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff
} from "lucide-react";

import toast from "react-hot-toast";

import useAuthStore from "../store/authStore";


const Login = () => {

    const navigate = useNavigate();

    const login = useAuthStore(state => state.login);

    const loading = useAuthStore(state => state.loading);

    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({

        email: "",

        password: ""

    });


    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData(previous => ({

            ...previous,

            [name]: value

        }));

    };


    const handleSubmit = async (event) => {

        event.preventDefault();

        try {

            const user = await login(formData);

            toast.success("Login successful");

           if (user.role === "super_admin") {

    navigate("/admin/dashboard");

} else if (!user.organizationId) {

    navigate("/organization");

} else {

    navigate("/dashboard");

}

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Login failed"
            );

        }

    };


    return (

        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">

            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

                <div className="flex justify-center mb-5">

                    <div className="bg-blue-600 text-white p-4 rounded-2xl">

                        <BrainCircuit size={36} />

                    </div>

                </div>


                <h1 className="text-2xl font-bold text-center">

                    Enterprise AI

                </h1>

                <p className="text-center text-slate-500 mt-2 mb-8">

                    Sign in to your knowledge assistant

                </p>


                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >

                    <div>

                        <label className="block text-sm font-medium mb-2">

                            Email Address

                        </label>

                        <div className="relative">

                            <Mail
                                size={18}
                                className="absolute left-3 top-3.5 text-slate-400"
                            />

                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                required
                                className="w-full border border-slate-300 rounded-lg py-3 pl-10 pr-4 outline-none focus:border-blue-600"
                            />

                        </div>

                    </div>


                    <div>

                        <label className="block text-sm font-medium mb-2">

                            Password

                        </label>

                        <div className="relative">

                            <LockKeyhole
                                size={18}
                                className="absolute left-3 top-3.5 text-slate-400"
                            />

                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                required
                                className="w-full border border-slate-300 rounded-lg py-3 pl-10 pr-12 outline-none focus:border-blue-600"
                            />

                            <button
                                type="button"
                                aria-label="Toggle password visibility"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-3.5 text-slate-500"
                            >

                                {showPassword
                                    ? <EyeOff size={18} />
                                    : <Eye size={18} />
                                }

                            </button>

                        </div>

                    </div>


                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold"
                    >

                        {loading ? "Signing in..." : "Sign In"}

                    </button>

                </form>


                <p className="text-center text-sm text-slate-500 mt-6">

                    Don't have an account?{" "}

                    <Link
                        to="/register"
                        className="text-blue-600 font-semibold"
                    >

                        Register

                    </Link>

                </p>

            </div>

        </div>

    );

};

export default Login;