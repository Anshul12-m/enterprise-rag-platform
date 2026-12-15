import { useState } from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import { BrainCircuit } from "lucide-react";

import toast from "react-hot-toast";

import { registerUser } from "../services/authService";


const Register = () => {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({

        name: "",

        email: "",

        password: "",

        confirmPassword: ""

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

        if (formData.password.length < 8) {

            toast.error("Password must contain at least 8 characters");

            return;

        }

        if (formData.password !== formData.confirmPassword) {

            toast.error("Passwords do not match");

            return;

        }

        setLoading(true);

        try {

            await registerUser({

                name: formData.name,

                email: formData.email,

                password: formData.password

            });

            toast.success("Registration successful");

            navigate("/login");

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Registration failed"
            );

        } finally {

            setLoading(false);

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

                    Create Account

                </h1>

                <p className="text-center text-slate-500 mt-2 mb-8">

                    Get started with Enterprise AI

                </p>


                <form
                    onSubmit={handleSubmit}
                    className="space-y-4"
                >

                    <input
                        type="text"
                        name="name"
                        placeholder="Full Name"
                        aria-label="Full name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:border-blue-600"
                    />

                    <input
                        type="email"
                        name="email"
                        placeholder="Email Address"
                        aria-label="Email address"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:border-blue-600"
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        aria-label="Password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        minLength={8}
                        className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:border-blue-600"
                    />

                    <input
                        type="password"
                        name="confirmPassword"
                        placeholder="Confirm Password"
                        aria-label="Confirm password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:border-blue-600"
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold"
                    >

                        {loading ? "Creating Account..." : "Register"}

                    </button>

                </form>


                <p className="text-center text-sm text-slate-500 mt-6">

                    Already have an account?{" "}

                    <Link
                        to="/login"
                        className="text-blue-600 font-semibold"
                    >

                        Sign In

                    </Link>

                </p>

            </div>

        </div>

    );

};

export default Register;