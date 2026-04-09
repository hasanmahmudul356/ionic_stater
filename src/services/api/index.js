import axios from 'axios'
import qb from "@/services";
import {store} from '@/store';

import {useFunction} from '@/lib';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || '',
    timeout: 15000,
})

/** ================= REQUEST INTERCEPTOR ================= */
api.interceptors.request.use(
    async (config) => {
        try {
            // Call inside runtime, not at import time
            const {getLocale } = useFunction();
            let access_token = store.getters.access_token;

            if (!access_token){
                const account = await qb.table('users').first();
                if (account){
                    store.commit('user', account);
                    store.commit('access_token', account.auth_token);

                    access_token = account.auth_token;
                }
            }
            if (access_token) {
                config.headers.Authorization = `Bearer ${access_token}`;
            }

            config.headers.lang = await getLocale() || 'bn';

        } catch (err) {
            console.error('Interceptor error:', err);
            config.headers = config.headers || {};
            config.headers.lang = 'bn';
        }

        return config;
    },
    (error) => Promise.reject(error)
);


/** ================= RESPONSE INTERCEPTOR ================= */
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        try {
            if (error?.response?.data?.data?.status === 4001) {
                await qb.table('users')
                    .where('is_active', 1)
                    .update({ auth_token: '' });

                window.location.href = '/auth/login';
            }
        } catch (err) {
            console.error('Logout handling error:', err);
        }

        return Promise.reject(error);
    }
);

export default api;
