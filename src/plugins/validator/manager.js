import { validate } from 'vee-validate';

export const validationManager = {
    fields: [],
    errors: {},

    addField(field) {
        this.fields.push(field);
    },

    removeField(el) {
        this.fields = this.fields.filter(f => f.el !== el);
        // Remove error message element if exists
        this.removeErrorMessage(el);
    },

    // Create error message element
    // src/utils/ValidationManager.js - Updated createErrorMessage method

    createErrorMessage(el, message) {
        // Remove existing error message first
        this.removeErrorMessage(el);

        // Find the wrapper (form-item-wrapper)
        const wrapper = el.closest('.form-item-wrapper');
        if (!wrapper) return;

        // Create error div
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-text';
        errorDiv.setAttribute('role', 'alert');
        errorDiv.textContent = message;

        // Style the error div
        errorDiv.style.cssText = `
        color: var(--ion-color-danger, #eb445a);
        font-size: 12px;
        margin-top: 4px;
        margin-bottom: 0;
        padding: 0;
        line-height: 1.2;
        display: block;
        position: relative;
        width: 100%;
    `;

        // Add to wrapper (after the ion-input)
        const ionInput = wrapper.querySelector('ion-input');
        if (ionInput && ionInput.nextSibling) {
            wrapper.insertBefore(errorDiv, ionInput.nextSibling);
        } else {
            wrapper.appendChild(errorDiv);
        }

        // Store reference on element
        el._errorElement = errorDiv;

        // Add margin to wrapper to prevent overlap
        wrapper.style.marginBottom = '16px';
    },

    // Remove error message element
    removeErrorMessage(el) {
        if (el._errorElement && el._errorElement.parentNode) {
            el._errorElement.parentNode.removeChild(el._errorElement);
            el._errorElement = null;
        }
    },

    // Update error message
    updateErrorMessage(el, message) {
        if (message) {
            // Add or update error message
            if (el._errorElement) {
                el._errorElement.textContent = message;
            } else {
                this.createErrorMessage(el, message);
            }
        } else {
            // Remove error message
            this.removeErrorMessage(el);
        }
    },

    async validateField(el, rules) {
        const name = el.getAttribute('name');

        if (!rules || rules.length === 0) {
            this.errors[name] = '';
            el.classList.remove("ion-invalid", "ion-touched");
            this.updateErrorMessage(el, ''); // Remove error message
            return true;
        }

        const value = el._value ?? el.value ?? '';

        for (const rule of rules) {
            if (!rule) continue;

            const [ruleName, params] = rule.split(':');
            const paramArray = params ? params.split(',') : [];

            const { valid, errors } = await validate(value, ruleName, paramArray);

            // reset
            el.classList.remove("ion-invalid", "ion-touched");

            if (!valid) {
                // Save error message
                this.errors[name] = errors[0];

                el.classList.add("ion-invalid");
                el.classList.add("ion-touched");

                // Add/update error message dynamically
                this.updateErrorMessage(el, errors[0]);

                return false;
            }
        }

        // Clear error
        this.errors[name] = '';
        el.classList.remove("ion-invalid", "ion-touched");

        // Remove error message
        this.updateErrorMessage(el, '');

        return true;
    },

    async validateAll() {
        let isValid = true;

        for (const field of this.fields) {
            if (field.el._value === undefined) {
                field.el._value = field.el.value ?? '';
            }

            const valid = await this.validateField(field.el, field.rules);

            if (!valid) {
                isValid = false;

                if (field.el.setFocus) {
                    field.el.setFocus();
                } else {
                    field.el.focus();
                }

                // break;
            }
        }

        return isValid;
    },

    resetValidation() {
        this.fields.forEach(field => {
            const el = field.el;

            // Remove all validation classes
            el.classList.remove("is-invalid");
            el.classList.remove("ion-invalid");
            el.classList.remove("ion-touched");

            // Remove error message
            this.removeErrorMessage(el);

            el.removeAttribute('title');
        });

        // Clear all errors
        this.errors = {};
    }
};