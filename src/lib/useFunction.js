import { ref } from 'vue'
import { ulid } from 'ulid'
import api from "@/services/api/index.js"
import {useAlert, appStore} from "@/lib";
import qb from "@/services/index.js";
import { Filesystem, Directory } from '@capacitor/filesystem'
import { Capacitor } from '@capacitor/core'

import { printPage } from '@/plugins/print_div.js';

import * as XLSX from "xlsx";


export const useFunction = () => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL

    const {toastAlert} = useAlert()

    const store = appStore()

    const uid = () => {
        return ulid()
    }

    const LFA = ($path) => {
        if (!$path) {return null}
        if(store.isOnline){
            return `${store.mainUrl}/public/${$path}`
        }else {
            return '/image/no-internet.png'
        }

    }

    const getDateTime = ()=> {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");

        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        const seconds = String(now.getSeconds()).padStart(2, "0");

        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }



    // const urlGenerate = (url = false, id = null) => {
    //     try {
    //         if (url && id) return `${baseUrl}/${url}/${id}`
    //         if (id) return `${baseUrl}/${router.currentRoute.value.meta?.dataUrl || ''}/${id}`
    //         if (url) return `${baseUrl}/${url}`
    //         return `${baseUrl}/${router.currentRoute.value.meta?.dataUrl || ''}`
    //     } catch (error) {
    //         console.error(error)
    //         return baseUrl
    //     }
    // }

    // const getGeneralData = async (requiredData = [] ,rtn = false) => {
    //     try {
    //         const readData = await httpReq({
    //             url: urlGenerate("mobil/general"),
    //             method: "post",
    //             data:  requiredData,
    //         });
    //
    //         if (parseInt(readData.status) === 2000) {
    //             if(rtn){
    //                 return readData.result
    //             }else {
    //                 store.generalData = readData.result || {};
    //             }
    //         } else {
    //             toastAlert('error', 'Failed to load data ' );
    //         }
    //     } catch (error) {
    //         console.error("getGeneralData error:", error);
    //     }
    // };


    const get = async (url, data = null) => {
        return await httpReq({ method: 'GET', url, data })
    }

    const post = async (url, data = null) => {
        return await httpReq({ method: 'POST', url, data })
    }

    const put = async (url, data = null) => {
        return await httpReq({ method: 'PUT', url, data })
    }

    const del = async (url, data = null) => {
        return await httpReq({ method: 'DELETE', url, data })
    }

    const patch = async (url, data = null) => {
        return await httpReq({ method: 'PATCH', url, data })
    }


    const  returnData = (status_code = 5000, result = null, message = null, type = false) =>{
        const data = {
            status: status_code,
            result: result,
            message: message,
            type: type
        };

        // Remove null or undefined values
        const filteredData = Object.fromEntries(
            Object.entries(data).filter(([key, value]) => value !== null && value !== undefined)
        );

        // Return JSON object (frontend e normally just return object)
        return filteredData;
    }



    const userSync = async (data) => {

        const userUidValue = await getUserUid();
        if(!userUidValue)return null;

       if(store.realtimeSync){
           // Prepare sync payload
           const payload = {
               tables: [
                   {
                       name: 'users',
                       rows: [
                           {
                               uid: userUidValue ,
                               ...data
                           }
                       ]
                   }
               ]
           }

           try {
               const res = await httpReq({
                   method: 'post',
                   url: 'mobil/user_sync',
                   data: payload
               });
               if(parseInt(res.status) === 2000) {
                   try {
                       await qb.table('users').update({
                           is_sync:1,
                       })
                   }
                   catch (error) {
                       console.error(error)

                   }
               }else {
                return null
               }
           } catch (err) {
               console.error('Sync failed:', err);
               return null;
           }


       }
    }


    const businessSync = async (data ={}) => {

        const userUidValue = await getUserUid();
        const businessUidValue = await getBusinessUid()

        if(!userUidValue || !businessUidValue){
            return null
        }
        if(store.realtimeSync){
            // Prepare sync payload
            const payload = {
                user_uid: userUidValue,
                tables: [
                    {
                        name: 'businesses',
                        rows: [
                            {
                                uid: businessUidValue,
                                ...data,
                            }
                        ]
                    }
                ]
            }

            try {
                const res = await httpReq({
                    method: 'post',
                    url: 'mobil/business_sync',
                    data: payload
                });
                if(parseInt(res.status) === 2000) {
                    try {
                        await qb.table('businesses').where('uid',businessUidValue).update({
                            is_sync:1,
                        })
                    }
                    catch (error) {
                        console.error(error)

                    }
                }
            } catch (err) {
                console.error('Sync failed:', err);
                return null;
            }

        }
    }


    const dataSync = async (obj = {
        url: false,
        userUid: null,
        businessUid: null,
        tableName: null,
        data: {},
        compareKey: null,
    }) => {

        // Validation: tableName + compareKey value must exist
        const compareKey = obj.compareKey || 'uid';
        if (!obj.tableName || !obj?.data?.[compareKey]) {
            console.warn('tableName or compareKey value missing');
            return null;
        }

        // Prepare sync payload
        const payload = {
            userUid: obj.userUid || await getUserUid(),
            businessUid: obj.businessUid || await getBusinessUid(),
            tables: [
                {
                    name: obj.tableName,
                    rows: [
                        {
                            compareKey: compareKey,
                            compareKeyValue: obj.data[compareKey],
                            ...obj.data
                        }
                    ]
                }
            ]
        };

        try {
            // Send to backend
            const res = await httpReq({
                method: 'post',
                url: obj.url || 'mobil/business_data_sync',
                data: payload
            });

            // Check response
            if (parseInt(res.status) === 2000) {
                // Update local DB / IndexedDB / QB table
                qb.table(obj.tableName)
                    .where(compareKey, obj.data[compareKey])
                    .update({ is_sync: 1 });
            } else {
                console.warn('Sync failed: server returned status', res.status);
                return null;
            }

        } catch (err) {
            console.error('Sync failed:', err);
            return null;
        }
    };
    // const productDataSync = async (obj = {
    //     url: false,
    //     userUid: null,
    //     businessUid: null,
    //     productAttributes:[],
    //     data: {},
    // }) => {
    //     if ( !obj?.data?.uid) {
    //         console.warn(' tableUid missing');
    //         return null;
    //     }
    //
    //     // Prepare sync payload
    //     const payload = {
    //         userUid: obj.userUid || await getUserUid(),
    //         businessUid: obj.businessUid || await getBusinessUid(),
    //         product_attributes: obj.productAttributes || [],
    //         tables: [
    //             {
    //                 rows: [
    //                     {
    //                         uid: obj?.data?.uid,
    //                         ...obj.data
    //                     }
    //                 ]
    //             }
    //         ]
    //     }
    //
    //     try {
    //         const res = await httpReq({
    //             method: 'post',
    //             url: obj.url || 'mobil/products_data_sync',
    //             data: payload
    //         });
    //
    //         if (parseInt(res.status) === 2000) {
    //             qb.table(obj.tableName).where('uid',obj?.data?.uid).update({
    //                 is_sync:1,
    //             })
    //         }else {
    //             return null;
    //         }
    //     } catch (err) {
    //         console.error('Sync failed:', err);
    //         return null;
    //     }
    // }


    const deleteSync = async (obj = {
        url: false,
        userUid:null,
        businessUid:null,
        tableName: null,
        tableUid: null,
        backupDays: null
    }) => {
        if (!obj.tableName || !obj.tableUid) {
            console.warn('tableName or tableUid missing');
            return null;
        }

        const userUidd = obj.userUid || await getUserUid()

        if (!userUidd ) {
            console.warn('user uid not found');
            return null;
        }

        const businessUidd = obj.businessUid || await getBusinessUid()

        if (!businessUidd ) {
            console.warn('business uid not found');
            return null;
        }

        // Prepare payload for backend (optional)
        const payload = {
            userUid:  userUidd,
            businessUid: businessUidd,
            tables: [
                {
                    name: obj.tableName,
                    rows: [
                        {
                           
                        }
                    ]
                }
            ]
        }

        try {
            const res = await httpReq({
                method: 'post', // patch/update style, backend will handle delete
                url: obj.url || 'mobil/business_data_delete_sync',
                data: payload
            });

            // Optionally, save in local delete_history table
            // await saveToDeleteHistory(obj.tableName, obj.tableUid, obj.backupDays);

            return res;
        } catch (err) {
            console.error('Delete failed:', err);
            return null;
        }
    }








    const menuAcs = async (menuName) => {


        let data = []
        const currentUserUid = await getUserUid()

        if (!currentUserUid) {
            return null;
        }

        // Store e menus nai, tahole local DB theke load koro
        if (!store.menus || !Array.isArray(store.menus) || store.menus.length === 0) {
            data = await qb.table('menus').where('user_uid',currentUserUid).toArray('name');

        } else {
            data = Array.isArray(store.menus) ? store.menus : [];
        }

        // Check koro jei menu permission ache kina
        return data.includes(menuName);
    }


    const can = async (names, mode = 'any') => {
        const currentUserUid = await getUserUid();
        if (!currentUserUid) return false;

        let data = [];
        if (!store.permissions || !Array.isArray(store.permissions) || store.permissions.length === 0) {
            // Load from local DB if not in store
            data = await qb.table('permissions').where('user_uid', currentUserUid).toArray('name');
            store.permissions = data;
        } else {
            data = Array.isArray(store.permissions) ? store.permissions : [];
        }

        if (Array.isArray(names)) {
            if (mode === 'all') {
                // sob permission thakte hobe
                return names.every(name => data.includes(name));
            } else {
                // kono ekta thaklei access
                return names.some(name => data.includes(name));
            }
        } else {
            // single permission check
            return data.includes(names);
        }
    };





    const getLocalFileUri = async (relativePath) => {
        // remove leading slash
        const cleanPath = relativePath.replace(/^\/+/, '')

        // get native file uri
        const file = await Filesystem.getUri({
            path: cleanPath,
            directory: Directory.Data,
        })

        // 🔥 IMPORTANT: convert for WebView
        return Capacitor.convertFileSrc(file.uri)
    }





    const getActiveAccount = async () => {
        return await qb.table('users')
            .where('is_active', 1)
            .first();
    }

// Get User UID
    const getUserUid = async () => {
        if (store.userUid) return store.userUid;

        const account = await getActiveAccount();
        if (!account?.user_uid) return null;

        store.userUid = account.user_uid;
        return store.userUid;
    }
    const getUser = async () => {
        const account = await getActiveAccount();
        if (!account?.user_uid) return null;
       const user =  await qb.table('users').first();

        return user
    }



// Get Auth Token
    const getAuthToken = async () => {
        if (store.authToken) return store.authToken;

        const account = await getActiveAccount();
        if (!account?.auth_token) return null;

        store.authToken = account.auth_token;
        return store.authToken;
    }

// Get Business UID
    const getBusinessUid = async () => {
        if (store.businessUid) return store.businessUid;

        const uid = await getUserUid();
        if (!uid) return null;

        const business = await qb.table('users')
            .where('uid', uid)
            .select('current_shop_uid')
            .first();

        if (!business?.current_shop_uid) return null;

        store.businessUid = business.current_shop_uid;
        return store.businessUid;
    }

    const getBusinesses = async () => {
        if (store.businessUid) return store.businessUid;

        const uid = await getUserUid();
        if (!uid) return null;

        const business = await qb.table('users')
            .where('uid', uid)
            .select('current_shop_uid')
            .first();

        const businesses = await qb.table('businesses').where('uid', business.current_shop_uid).first();

        return businesses;
    }

    const getCurrency = async () => {
        try {
            const businessUid = await getBusinessUid();
            if (!businessUid) return '৳';

            const business = await qb
                .table('businesses')
                .where('uid', businessUid)
                .select('currency')
                .first();

            const currency = business?.currency?.toUpperCase?.() || 'BDT';

            switch (currency) {
                case 'BDT':
                    return '৳';

                case 'USD':
                    return '$';

                case 'EUR':
                    return '€';

                case 'GBP':
                    return '£';

                case 'INR':
                    return '₹';

                case 'CNY':
                case 'RMB':
                case 'CN':
                    return '¥';

                default:
                    // unknown hole code ta return korbe
                    return currency;
            }
        } catch (e) {
            console.error('Currency load failed', e);
            return '৳';
        }
    };




    const downloadExcel = (data, name) => {
        if (!data || !Array.isArray(data) || !data.length) {
            toastAlert('error', t('no_data_to_export') || 'No data available to export!');
            return;
        }
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, name);
        XLSX.writeFile(workbook, `${name}.xlsx`);
    };

    const downloadPDF = (title = 'Class Routine', tableSelector = '#table') => {
        const doc = new jsPDF();
        doc.text(title, 10, 10);
        doc.autoTable({ html: tableSelector });
        doc.save(`${title}.pdf`);
    };

    const downloadFile = (filePath) => {
        try {
            const link = document.createElement('a');
            link.href = `${store.baseUrl}/${filePath}`;
            link.setAttribute('download', filePath.split('/').pop());
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            toastAlert('error', error.message);
        }
    };

    const print = (
        divId = 'printData',
        options = {
            softwareName: 'My System Name',
            version: 'v1.0.0',
            showDate: true
        }
    ) => {
        const dateStr = options.showDate ? `Printed on: ${new Date().toLocaleString(getLocale())}` : '';
        const headerHTML = `
        <div style="
            text-align:center;
            font-size:16px;
            font-weight:bold;
            margin-bottom:10px;
            border-bottom:1px solid #ddd;
            padding-bottom:6px;
        ">
            ${options.softwareName || ''}
        </div>
    `;
        const footerHTML = `
        <div style="
            margin-top:15px;
            padding-top:6px;
            border-top:1px solid #ddd;
            text-align:center;
            font-size:11px;
            color:#555;
        ">
            ${options.softwareName || ''} ${options.version || ''} <br>
            ${dateStr}
        </div>
    `;

        printPage.call(
            document.getElementById(divId),
            {
                prepend: headerHTML,
                append: footerHTML
            }
        );
    };

    const exportTableToExcel = (tableId, filename = 'table_data') => {
        const table = document.getElementById(tableId);
        if (!table) {
            console.error("Table not found with id:", tableId);
            return;
        }

        // Convert HTML table to workbook
        const workbook = XLSX.utils.table_to_book(table, { sheet: "Sheet1" });

        // Download Excel file
        XLSX.writeFile(workbook, `${filename}.xlsx`);
    }


// Get Locale
    const getLocale = async () => {
        if (store.currentLocale) return store.currentLocale;

        const uid = await getUserUid();
        if (!uid) return null;

        const user = await qb.table('users')
            .where('uid', uid)
            .select('locale')
            .first();

        if (!user?.locale) return null;

        store.currentLocale = user.locale;
        return store.currentLocale;
    }



    return {
        baseUrl,
        returnData,
        userSync,
        businessSync,
        dataSync,
        // productDataSync,
        deleteSync,
        getLocalFileUri,
        uid,
        LFA,
        menuAcs,
        can,
        patch,
        getDateTime,


        getActiveAccount,
        getUserUid,
        getUser,
        getBusinessUid,
        getBusinesses,
        getAuthToken,
        getLocale,
        getCurrency,

        print,
        exportTableToExcel,
        downloadExcel,
        downloadPDF,
        downloadFile,
    }
}