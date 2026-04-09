// src/lib/useAlert.js
import { Toast } from '@capacitor/toast';
import { toastController } from '@ionic/vue';
import { Capacitor } from '@capacitor/core';
import { Dialog } from '@capacitor/dialog';

export const useAlert = () => {
    function escapeHtml(str) {
        if (!str) return '';
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    const toastAlert = async (
        type = 'success',
        message = 'Message Not Found',
        title = false,
        duration = 2000,
        position = 'bottom',
    ) => {
        if (!message) return;

        const capitalize = str => str.charAt(0).toUpperCase() + str.slice(1);
        title = title || capitalize(type);

        // Icons mapping
        const icons = {
            success: '✓',
            error: 'x',
            warning: '⚠',
            info: 'ℹ'
        };

        const icon = icons[type] || '•';

        const colorClass = {
            success: 'toast-success',
            error: 'toast-error',
            info: 'toast-info',
            warning: 'toast-warning'
        }[type] || 'toast-default';

        // Create HTML message
        const htmlMessage = `<div class="toast-content">
            <strong><span class="toast-icon">${icon}</span> ${escapeHtml(title)}</strong>
            <div class="toast-text">
                <span>${escapeHtml(message)}</span>
            </div>
        </div>`;

        const toast = await toastController.create({
            message: htmlMessage,
            duration: type === 'error' ? 3000 : duration,
            position: position,
            cssClass: colorClass,
            html: true,  // Enable HTML rendering
            buttons: [{text: 'Close', role: 'cancel'}]
        });

        await toast.present();
    };

    const showAlert = async (title = 'Alert', message = 'This is an alert') => {
        if (Capacitor.getPlatform() === 'web') {
            window.alert(`${title}\n\n${message}`);
            return;
        }

        await Dialog.alert({
            title,
            message,
        });
    };

    const showConfirm = async (title = 'Confirm', message = 'Are you sure?') => {

        if (Capacitor.getPlatform() === 'web') {
            return window.confirm(`${title}\n\n${message}`);
        }

        const { value } = await Dialog.confirm({
            title,
            message,
        });

        return value; // true if OK, false if Cancel
    };


    const showPrompt = async (
        title = 'Prompt',
        message = 'Please enter a value',
        inputType = 'text'
    ) => {

        if (Capacitor.getPlatform() === 'web') {
            const result = window.prompt(`${title}\n\n${message}`);
            return result; // null if cancelled
        }

        const { value } = await Dialog.prompt({
            title,
            message,
            inputType,
            okButtonTitle: 'OK',
            cancelButtonTitle: 'Cancel'
        });

        return value; // null if cancelled
    };


    return {
        toastAlert,
        showAlert,
        showConfirm,
        showPrompt,
    };
};
