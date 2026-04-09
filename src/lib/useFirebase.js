import axios from 'axios';

import { Browser } from '@capacitor/browser';

export const useFirebase = () => {

    // Start Google login
    const googleLogin = async () => {
        try {
            const res = await axios.get('http://192.168.0.108:8000/api/auth/google/start' );

            // HTTP status check
            if (parseInt(res?.data?.status) === 2000) {
                console.log("Google Redirect URL / Response:", res.data);
                await Browser.open({ url: res.data.result });
            } else {
                console.warn("Unexpected response:", res);
            }
        } catch (error) {
            console.error("Google Login Error:", error);
        }
    };

    return {
        googleLogin,
    };
};
