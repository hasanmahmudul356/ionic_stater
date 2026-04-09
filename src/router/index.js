import { createRouter, createWebHistory } from '@ionic/vue-router';
import { Network } from '@capacitor/network';

import { useFunction,appStore } from "@/lib";



const routes = [
    { path: '/', redirect: '/auth/login' },
    {
        path: '/auth',
        component: () => import('@/views/layouts/AuthLayout.vue'),
        children: [
            { path: 'login', name: 'login', component: () => import('@/views/auth/LoginPage.vue') },
            { path: 'password_set', name: 'PasswordSet', component: () => import('@/views/auth/PasswordSet.vue'), props: (route) => ({ email: route.query.email, username: route.query.username, lang: route.query.lang, purpose: route.query.purpose }) },

            // { path: 'welcome', name: 'welcome', component: () => import('@/views/auth/WelcomePage.vue') },
            // { path: 'signup', name: 'signup', component: () => import('@/views/auth/EmailInput.vue') },
            // { path: 'login', name: 'login', component: () => import('@/views/auth/LoginPage.vue') },
            // { path: 'login2', name: 'login2', component: () => import('@/views/auth/LoginPage.vue') },
            // { path: 'verify-otp', name: 'verifyOtp', component: () => import('@/views/auth/OtpFill.vue'), props: (route) => ({ email: route.query.email, lang: route.query.lang, purpose: route.query.purpose }) },
            // { path: 'account_status', name: 'accountStatus', component: () => import('@/views/auth/AccountStatus.vue'), props: (route) => ({ email: route.query.email, lang: route.query.lang, purpose: route.query.purpose }) },
            // { path: 'password_set', name: 'PasswordSet', component: () => import('@/views/auth/PasswordSet.vue'), props: (route) => ({ email: route.query.email, username: route.query.username, lang: route.query.lang, purpose: route.query.purpose }) },
        ],
    },
    {
        path: '/',
        component: () => import('@/views/layouts/AppLayout.vue'),
        children: [
            {
                path: 'dashboard',
                name: 'dashboard',
                component: () => import('@/views/dashboard/Dashboard.vue'),
                meta: { requiresAuth: true ,conditional: true ,  permission:'dashboard.view',}
            },
            {
                path: '/products',
                name: 'products',
                component: () => import('@/views/products/List.vue'),
                meta: { requiresAuth: true ,conditional: true, permission:'products.view', },
            },
            {
                path: '/leaves',
                name: 'leaves',
                component: () => import('@/views/leaves/List.vue'),
                meta: { requiresAuth: true ,conditional: true, permission:'products.view', },
            },
            {
                path: '/leaves/add',
                name: 'leaves_add',
                component: () => import('@/views/leaves/Add.vue'),
                meta: { requiresAuth: true ,conditional: true, permission:'products.view', },
            },

            {
                path: '/sell_create',
                name: 'sellCreate',
                component: () => import('@/views/sell/Create.vue'),
                meta: { requiresAuth: true ,conditional: true , permission:'sell.create', },
            },

            {
                path: 'note',
                name: 'note',
                component: () => import('@/views/note/Note.vue'),
                meta: { requiresAuth: true }
            },
            // { path: 'add_shop', name: 'AddShop', component: () => import('@/views/newShop/AddNewShop.vue'), meta: { requiresAuth: true } },
        ],
    },

    {
        path: '/about',
        name: 'about',
        component: () => import('@/views/help/About.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/marketplace',
        name: 'marketplace',
        component: () => import('@/views/supplyChain/MarketFeed/ProductList.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/marketplace/product_details/:uid',
        name: 'marketplaceProductDetails',
        component: () => import('@/views/supplyChain/MarketFeed/ProductDetails.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/help_support',
        name: 'helpSupport',
        component: () => import('@/views/help/HelpSupport.vue'),
        meta: { requiresAuth: true }
    },

    {
        path: '/pin_lock',
        name: 'pinLock',
        component: () => import('@/views/lock/PINLockSetup.vue'),
        meta: { requiresAuth: true }
    },


    {
        path: '/subscriptions',
        name: 'subscriptions',
        component: () => import('@/views/subscription/Subscriptions.vue'),
        meta: { requiresAuth: true }
    },

    {
        path: '/profile',
        name: 'profile',
        component: () => import('@/views/profile/Profile.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/business/profile/:uid',
        name: 'businessProfile', component: () => import('@/views/profile/BusinessProfile.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/change-password',
        name: 'changePassword',
        component: () => import('@/views/profile/ChangePassword.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/forgot-password',
        name: 'forgotPassword',
        component: () => import('@/views/profile/ForgotePassword.vue'),
        meta: { requiresAuth: true }
    },

    {
        path: '/account_selector',
        name: 'accountSelector',
        component: () => import('@/views/accountSetup/AccountSelector.vue'),
        meta: { requiresAuth: true }
    },


    {
        path: '/settings/theme',
        name: 'themeSettings',
        component: () => import('@/views/setting/ThemeSettings.vue'),
        meta: { requiresAuth: true }
    },

    {
        path: '/settings/language',
        name: 'languageSettings',
        component: () => import('@/views/setting/LanguageSettings.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/data_backup',
        name: 'dataBackup',
        component: () => import('@/views/dataBackup/DataBackup.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/backup_recovery',
        name: 'BackupRecovery',
        component: () => import('@/views/dataBackup/BackupRecovery.vue'),
        meta: { requiresAuth: true }
    },

    {
        path: '/settings',
        name: 'settings',
        component: () => import('@/views/setting/Settings.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/inbox',
        name: 'inbox',
        component: () => import('@/views/inbox/Inbox.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/inbox/details/:id',
        name: 'inboxDetails',
        component: () => import('@/views/inbox/Details.vue'),
        meta: { requiresAuth: true }
    },



    // conditional route
    {
        path: '/cashbox',
        name: 'cashbox',
        component: () => import('@/views/casBox/CasBox.vue'),
        meta: { requiresAuth: true , permission:['cashbox.view','cashbox.check'] },
    },
    {
        path: '/business_setup',
        name: 'businessSetup',
        component: () => import('@/views/accountSetup/BusinessSetup.vue'),
        meta: { requiresAuth: true , permission:'business.create', },
    },
    {
        path: '/products/settings',
        name: 'productsSettings',
        component: () => import('@/views/products/Settings.vue'),
        meta: { requiresAuth: true , },
    },
    {
        path: '/products/categories',
        name: 'productsCategories',
        component: () => import('@/views/products/Categories.vue'),
        meta: { requiresAuth: true , },
    },
    {
        path: '/products/units',
        name: 'productsUnits',
        component: () => import('@/views/products/Units.vue'),
        meta: { requiresAuth: true  },
    },
    {
        path: '/products_details/:uid',
        name: 'productsDetails',
        component: () => import('@/views/products/Details.vue'),
        meta: { requiresAuth: true ,conditional: true, permission:'products.view', },
    },
    {
        path: '/products_add/:uid?',
        name: 'productsCreate',
        component: () => import('@/views/products/Add.vue'),
        meta: { requiresAuth: true,conditional: true , permission:['products.create','products.update'], },
    },
    {
        path: '/credit_book',
        name: 'creditBook',
        component: () => import('@/views/customers/creditBook.vue'),
        meta: { requiresAuth: true ,conditional: true , permission:['credit_book.view', 'credit_book.create', 'credit_book.edit', 'credit_book.delete'], },
    },

    {
        path: '/customers',
        name: 'customers',
        component: () => import('@/views/customers/List.vue'),
        meta: { requiresAuth: true ,conditional: true , permission:['customers.create','customers.edit','customers.update','customers.view','customers.delete'], },
    },
    {
        path: '/sell',
        name: 'sell',
        component: () => import('@/views/sell/View.vue'),
        meta: { requiresAuth: true , conditional: true , permission:'sell.view', },
    },
    {
        path: '/sell_reports',
        name: 'sellReports',
        component: () => import('@/views/sell/Reports.vue'),
        meta: { requiresAuth: true ,conditional: true , permission:'sell.reports' },
    },
    {
        path: '/printer_connect',
        name: 'PrinterConnect',
        component: () => import('@/views/printer/PrinterConnect.vue'),
        meta: { requiresAuth: true ,conditional: true , permission:'printer.connect' },
    },
    {
        path: '/more_features',
        name: 'moreFeatures',
        component: () => import('@/views/dashboard/Features.vue'),
        meta: { requiresAuth: true  },
    },

    {
        path: '/calculator/emi',
        name: 'EMICalculator',
        component: () => import('@/views/calculator/EMI.vue'),
        meta: { requiresAuth: true  },
    },
    {
        path: '/invoice',
        name: 'invoice',
        component: () => import('@/views/dashboard/inv.vue'),
        meta: { requiresAuth: true  },
    },

    {
        path: '/staff',
        name: 'staff',
        component: () => import('@/views/dashboard/StaffManagement.vue'),
        meta: { requiresAuth: true  },
    },


    { path: '/:pathMatch(.*)*', redirect: '/' },
];

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
    linkActiveClass: 'active',
    linkExactActiveClass: 'active',
});

router.beforeEach(async (to, from, next) => {
    return next();
    // const store = appStore();
    // const { getAuthToken,can } = useFunction();
    //
    // const token = await getAuthToken();
    // const isAuthenticated = !!token;
    //
    //
    // // Auth guard
    // if (to.matched.some(r => r.meta.requiresAuth) && !isAuthenticated) {
    //     return next({ name: 'login' });
    // }
    //
    //
    // if (to.matched.some(r => r.meta.conditional)) {
    //
    //     if (to.name === 'subscriptions') {
    //         return next();
    //     }
    //
    //     const routePermission = to.meta.permission;
    //
    //     if (!routePermission) {
    //         return next();
    //     }
    //
    //     const allowed = await can(routePermission);
    //
    //     if (allowed) {
    //         return next();
    //     }
    //
    //
    //     return next({ name: 'subscriptions' });
    // }
    //
    //
    //
    // // Skip status fetch for auth pages
    // const isAuthRoute = to.path.startsWith('/auth');
    //
    // // Only fetch user status if: logged in AND online AND not auth route AND not cached
    // const networkStatus = await Network.getStatus();
    // const isOnline = networkStatus.connected;
    //
    // // if (isAuthenticated && isOnline && !isAuthRoute && !store.userStatus) {
    // //     try {
    // //         const resp = await httpReq({ url: 'user/status', method: 'get' });
    // //         if (parseInt(resp?.status) !== 2000) {
    // //             await Preferences.remove({ key: 'auth_token' });
    // //             return next({ name: 'login' });
    // //         }
    // //         store.userStatus = resp;
    // //     } catch (err) {
    // //         console.error('User status fetch failed:', err);
    // //     }
    // // }
    //
    // // Redirect logged in users away from auth pages
    // if (isAuthenticated && isAuthRoute) {
    //     return next({ name: 'dashboard' });
    // }
    //
    // next();
});


Network.addListener('networkStatusChange', async (status) => {
    if (!status.connected) return;

    const store = appStore();
    const { httpReq } = useFunction();

    // Current route
    // const currentRoute = router.currentRoute.value;
    //
    // // Skip auth routes
    // if (currentRoute.path.startsWith('/auth')) return;
    //
    // // Only fetch if not already fetched
    // if (!store.userStatus) {
    //     try {
    //         const resp = await httpReq({ url: 'user/status', method: 'get' });
    //         if (parseInt(resp?.status) === 2000) {
    //             store.userStatus = resp;
    //         }
    //     } catch (err) {
    //         console.error('Background user status fetch failed:', err);
    //     }
    // }
});

export default router;
