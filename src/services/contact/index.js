// services/contactService.js
import {Contacts} from '@capacitor-community/contacts';
import {Capacitor} from '@capacitor/core';
import {ref, reactive, computed} from 'vue';

export const useContactService = () => {
    // State
    const contacts = ref([]);
    const normalizedContacts = ref([]);
    const isLoading = ref(false);
    const isInitialized = ref(false);
    const error = ref(null);
    const serviceStatus = reactive({
        totalContacts: 0,
        hasPermission: null,
        isAvailable: false
    });

    // Check if contacts plugin is available
    const checkAvailability = async () => {
        try {
            const available = Capacitor.isNativePlatform() &&
                Contacts &&
                typeof Contacts.getContacts === 'function';
            serviceStatus.isAvailable = available;
            return available;
        } catch (err) {
            console.error('Error checking availability:', err);
            serviceStatus.isAvailable = false;
            return false;
        }
    };

    // Request contacts permission
    const requestPermission = async () => {
        try {
            const status = await Contacts.requestPermissions();
            const granted = status.contacts === 'granted';
            serviceStatus.hasPermission = granted;
            return granted;
        } catch (err) {
            console.error('Error requesting permission:', err);
            serviceStatus.hasPermission = false;
            return false;
        }
    };

    // Initialize contacts (load all)
    const initialize = async () => {
        if (isInitialized.value) return normalizedContacts.value;

        isLoading.value = true;
        error.value = null;

        try {
            // Check availability
            if (!(await checkAvailability())) {
                throw new Error('Contacts plugin not available');
            }

            // Request permission
            if (!(await requestPermission())) {
                throw new Error('Contacts permission not granted');
            }

            console.log('Loading all contacts...');

            // Load all contacts
            const result = await Contacts.getContacts({
                projection: {
                    name: true,
                    phones: true,
                    emails: true,
                    thumbnail: true
                }
            });

            contacts.value = result?.contacts || [];
            normalizedContacts.value = contacts.value.map(normalizeContact);
            serviceStatus.totalContacts = normalizedContacts.value.length;
            isInitialized.value = true;

            console.log(`Loaded ${serviceStatus.totalContacts} contacts`);
            return normalizedContacts.value;
        } catch (err) {
            error.value = err.message;
            console.error('Error initializing contacts:', err);
            throw err;
        } finally {
            isLoading.value = false;
        }
    };

    // Normalize contact data
    const normalizeContact = (contact) => {
        const phones = contact.phones || [];
        const emails = contact.emails || [];

        return {
            id: contact.contactId || `contact_${Date.now()}_${Math.random()}`,
            rawId: contact.contactId,
            name: contact.name?.display ||
                [contact.name?.given, contact.name?.middle, contact.name?.family]
                    .filter(Boolean)
                    .join(' ') ||
                'No Name',
            firstName: contact.name?.given || '',
            lastName: contact.name?.family || '',
            phone: phones[0]?.number || '',
            phones: phones,
            email: emails[0]?.email || '',
            emails: emails,
            thumbnail: contact.thumbnail,
            hasThumbnail: !!contact.thumbnail,
            displayPhone: phones.length > 0 ? phones[0].number : 'No phone',
            displayEmail: emails.length > 0 ? emails[0].email : 'No email'
        };
    };

    // Search contacts with pagination
    const search = async ({
                              query = '',
                              page = 1,
                              pageSize = 20,
                              searchFields = ['name', 'phone', 'email', 'firstName', 'lastName']
                          } = {}) => {
        try {
            // Ensure contacts are loaded
            if (!isInitialized.value) {
                await initialize();
            }

            const q = query.trim().toLowerCase();
            let filtered = normalizedContacts.value;

            // Apply search filter
            if (q) {
                filtered = filtered.filter(contact => {
                    return searchFields.some(field => {
                        switch (field) {
                            case 'name':
                                return contact.name.toLowerCase().includes(q);
                            case 'firstName':
                                return contact.firstName.toLowerCase().includes(q);
                            case 'lastName':
                                return contact.lastName.toLowerCase().includes(q);
                            case 'phone':
                                return contact.phones.some(phone =>
                                    phone?.number?.toLowerCase().includes(q)
                                );
                            case 'email':
                                return contact.emails.some(email =>
                                    email?.email?.toLowerCase().includes(q)
                                );
                            default:
                                return false;
                        }
                    });
                });
            }

            // Calculate pagination
            const total = filtered.length;
            const totalPages = Math.max(1, Math.ceil(total / pageSize));
            const currentPage = Math.min(Math.max(1, page), totalPages);
            const start = (currentPage - 1) * pageSize;
            const end = Math.min(start + pageSize, total);

            // Get paginated data
            const data = filtered.slice(start, end);

            return {
                success: true,
                data,
                pagination: {
                    page: currentPage,
                    pageSize,
                    total,
                    totalPages,
                    hasNextPage: currentPage < totalPages,
                    hasPrevPage: currentPage > 1
                }
            };
        } catch (err) {
            console.error('Search error:', err);
            return {
                success: false,
                data: [],
                pagination: {
                    page: 1,
                    pageSize,
                    total: 0,
                    totalPages: 0,
                    hasNextPage: false,
                    hasPrevPage: false
                },
                error: err.message
            };
        }
    };

    // Get contact by ID
    const getContactById = async (id) => {
        if (!isInitialized.value) {
            await initialize();
        }
        const contact = contacts.value.find(c => c.contactId === id);
        return contact ? normalizeContact(contact) : null;
    };

    // Clear cache
    const clearCache = () => {
        contacts.value = [];
        normalizedContacts.value = [];
        isInitialized.value = false;
        serviceStatus.totalContacts = 0;
        console.log('Contacts cache cleared');
    };

    return {
        // State
        contacts: computed(() => normalizedContacts.value),
        isLoading,
        error,
        serviceStatus,

        // Methods
        initialize,
        search,
        getContactById,
        clearCache,
        checkAvailability,
        requestPermission
    };
};