import { create } from "zustand";

import {
    loginUser,
    getProfile
} from "../services/authService";


const useAuthStore = create((set) => ({

    user: null,

    token: localStorage.getItem("token"),

    loading: false,

    initialized: false,


    // Login

    login: async (userData) => {

        set({ loading: true });

        try {

            const data = await loginUser(userData);

            localStorage.setItem("token", data.token);

            const profile = await getProfile();

            set({

                user: profile.user,

                token: data.token,

                loading: false,

                initialized: true

            });

            return profile.user;

        } catch (error) {

            localStorage.removeItem("token");

            set({
                user: null,
                token: null,
                loading: false,
                initialized: true
            });

            throw error;

        }

    },


    // Load User Profile

    loadUser: async () => {

        const token = localStorage.getItem("token");

        if (!token) {

            set({
                user: null,
                token: null,
                initialized: true
            });

            return;

        }

        set({ loading: true });

        try {

            const data = await getProfile();

            set({

                user: data.user,

                token,

                loading: false,

                initialized: true

            });

        } catch (error) {

            localStorage.removeItem("token");

            set({

                user: null,

                token: null,

                loading: false,

                initialized: true

            });

        }

    },


    // Logout

    logout: () => {

        localStorage.removeItem("token");

        set({

            user: null,

            token: null,

            loading: false,

            initialized: true

        });

    }

}));


export default useAuthStore;