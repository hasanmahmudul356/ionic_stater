import { Network } from '@capacitor/network';
import { Preferences } from '@capacitor/preferences';
import {useAlert, appStore} from "@/lib";

export const NetworkService = {
    async init() {
        const store = appStore(); // ✅ SAFE (Pinia active)

        const status = await Network.getStatus();
        this.updateStatus(status, store);

        Network.addListener('networkStatusChange', status => {
            this.updateStatus(status, store);
        });
    },

    updateStatus(status, store) {
        store.isOnline = status.connected;
        store.networkConnectionType = status.connectionType;

        Preferences.set({
            key: 'network_status',
            value: JSON.stringify({
                online: status.connected,
                type: status.connectionType,
                updated_at: new Date().toISOString()
            })
        });
    },
};
