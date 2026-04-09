// src/directives/v-validate.js
import { validationManager } from './manager';
import "@/plugins/validator/rules";

const vValidate = {
    mounted(el, binding) {
        const rules = binding.value.split('|');

        // Get name from element
        let name = el.getAttribute('name');
        if (!name && el.$el) {
            const nativeInput = el.$el.querySelector('input');
            if (nativeInput) {
                name = nativeInput.getAttribute('name');
            }
        }

        // Store name
        el._validationName = name;

        // Get target element
        let targetEl = el;
        if (el.tagName === 'ION-INPUT' && el.$el) {
            const nativeInput = el.$el.querySelector('input');
            if (nativeInput) {
                targetEl = nativeInput;
                if (name && !nativeInput.getAttribute('name')) {
                    nativeInput.setAttribute('name', name);
                }
            }
        }

        // Add to validation manager
        validationManager.addField({
            el: targetEl,
            rules,
            name: name || 'unknown_field'
        });

        el.setAttribute('validation-activated', '1');

        // Handle input events
        const handleInput = async (event) => {
            const value = event.detail?.value || event.target?.value || '';
            targetEl._value = value;
            targetEl.value = value;
            await validationManager.validateField(targetEl, rules);
        };

        const handleBlur = async (event) => {
            const value = event.detail?.value || event.target?.value || '';
            targetEl._value = value;
            targetEl.value = value;
            await validationManager.validateField(targetEl, rules);
        };

        // Add event listeners
        el.addEventListener('ionInput', handleInput);
        el.addEventListener('ionChange', handleBlur);
        el.addEventListener('input', handleInput);
        el.addEventListener('blur', handleBlur);

        // Store handlers for cleanup
        el._handleInput = handleInput;
        el._handleBlur = handleBlur;
    },

    unmounted(el) {
        if (el._handleInput) {
            el.removeEventListener('ionInput', el._handleInput);
            el.removeEventListener('input', el._handleInput);
        }
        if (el._handleBlur) {
            el.removeEventListener('ionChange', el._handleBlur);
            el.removeEventListener('blur', el._handleBlur);
        }
        validationManager.removeField(el);
    },
};

export {
    vValidate
};