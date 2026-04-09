import {ref} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import axios from 'axios';
import {useStore} from 'vuex';
import api from '@/services/api';

import {appStore, useAlert, useBase, useValidator} from "@/lib";
import qb from "../services/index.js";

export const useHttp = () => {
    const store = useStore();
    const router = useRouter();
    const route = useRoute();
    const { validate, reset } = useValidator();

    const {can, toastAlert, closeModal, openModal, handelConfirm, useGetters, assignStore, clearLogin} = {...useBase(), ...appStore(), ...useAlert()};

    const {formFilter, formObject} = useGetters('formFilter', 'formObject');
    const uploadProgress = ref(0);

    const getRoute = (key = false) => key && route[key] !== undefined ? route[key] : route;
    const routeMeta = (key = false) => route.meta ? (route.meta[key] !== undefined ? route.meta[key] : false) : false;

    const getUrl = () => route.meta?.dataUrl || '';
    const urlGenerate = (customUrl = false) => `${baseUrl}/${customUrl || getUrl()}`;

    const httpReq = async (options = {}) => {
        const {url = '', method = 'get', params = {}, data = {}, callback = false, loader = true, loadingMore = false} = options;

        if (!url) {
            toastAlert('error', 'No URL provided and no dataUrl in route meta');
            return;
        }

        if (loadingMore){
            store.commit('httpRequestMore', true)
        }
        if (loader && !loadingMore) {
            store.commit('httpRequest', true)
        }


        const response = await api({method, url, params, data});

        if (loader && !loadingMore) {
            store.commit('httpRequest', false)
        }
        if (loadingMore){
            store.commit('httpRequestMore', false)
        }

        const status = parseInt(response.data.status);

        if ([5000, 5001].includes(status)) {
            toastAlert((response.data.type || 'error'), response.data.message, 'Error');

            if (status === 5001) router.push({path: '/dashboard'});
            return false;
        }

        if ([4004, 4001, 4002, 4003].includes(status)) {
            window.location.href = '/auth/login';
        }

        if (typeof callback === 'function'){
            callback(response.data);
        }

        return response.data;
    };

    const loadConfigurations = async (response) => {
        // ================= SHOW LOADING =================

        try {
            const user = response?.result?.user ?? {};
            const access_token = response?.result?.access_token;

            const updateObject = {
                id: 1,
                name: user.name,
                email: user.email,
                pbi_id: user.pbi_id,
                is_superadmin: user.is_superadmin ?? 0,
                auth_token: access_token,
                theme: user.app_theme,
                is_active: 1
            }

            try {
                const user = await qb.table('users').truncate();
                if (user.success) {
                    await qb.table('users').insert(updateObject);
                }
            } catch (err) {
                console.error('Accounts error:', err);
            }
        } catch (error) {
            console.error('loadConfigurations error:', error);
        } finally {

        }
    };
    const getDependency = async (options = {}, staticData = {}) => {
        const {
            dependency = [],
            callback = false
        } = options;

        const retData = await httpReq({
            method: 'post',
            url: urlGenerate('api/general'),
            data: dependency,
            loader: false
        });
        if (retData) {
            $.each(retData, function (key, value) {
                store.commit("pageDependencies", {key: key, value})
            });
        }
        if (Object.keys(staticData).length > 0) {
            $.each(staticData, function (key, value) {
                store.commit("pageDependencies", {key: key, value})
            });
        }
        if (typeof callback === 'function') {
            callback(retData)
        }
    };

    const getDataList = async (options = {}) => {
        let {url = false, method = 'get', params = {}, callback = false, page = 1, clearList = true, event = null, loadingMore = false} = options;
        try {
            let currentPage = store.getters.currentPage;
            let dataFilter = store.getters.dataFilter;

            if (clearList){
                store.commit('dataList', {});
            }

            store.commit('currentPage', page);
            if (loadingMore){
                page = currentPage+1;
                store.commit('currentPage', page);
                store.commit('dataFilter', {});
            }

            const dataList = await httpReq({
                method : method,
                url: url,
                params: Object.assign(params,dataFilter, {page : page}),
                loader: true,
                loadingMore : loadingMore
            });

            if (parseInt(dataList.status) === 2000) {
                if (loadingMore){
                    const currentData = store.state.dataList || [];
                    const newData = dataList.result || [];
                    const appendedData = [...currentData, ...newData];
                    store.commit('dataList', appendedData);

                    if (newData.length === 0) {
                        store.commit('httpRequestMore', 2);
                    }
                }else{
                    store.commit('dataList', dataList.result || []);
                    store.commit('httpRequestMore', false);
                }

                if (typeof callback === 'function') {
                    callback(dataList)
                }
            }

            if (event && event.target) {
                await event.target.complete();
            }
        }catch (e) {
            console.error('error', e);
            if (event && event.target) {
                await event.target.complete();
            }
        }
    };
    const submitForm = async (options = {}) => {
        let {data = {}, modal = false, callback = false, validation = true, url = false, params = {}, method = false, updateId = false, reset = true} = options;

        if (Object.keys(data).length === 0) {
            data = formObject.value;
        }

        const updateIdVal = updateId ? updateId : store.getters.updateId;

        const isValid = validation ? await validate() : true;
        console.log(isValid);
        if (!isValid){
            toastAlert('warning', 'Please fill all field properly the submit again', 'Validation Failed');
            return false;
        }
        const retData = await httpReq({
            method: method ? method : (parseInt(updateIdVal) ? 'put' : 'post'),
            url: parseInt(updateIdVal) ? `${urlGenerate(url)}/${updateIdVal}` : urlGenerate(url),
            data: data,
            params: params,
            loader: true,
        });
        if (retData) {
            store.commit('updateId', false);
            if (reset) {
                data = {};
            }
            if (modal) closeModal(modal);
            if (typeof callback === 'function') callback(retData);
        }
    };
    const singleData = async (options = {}) => {
        let {id = false, primaryKey = 'id', url = false, method = 'get', dataType = 'edit'} = options;

        const data = await httpReq({
            method: method,
            url: url ? urlGenerate(url) : (dataType === 'edit'
                    ? `${urlGenerate()}/${id}/edit`
                    : `${urlGenerate()}/${id}`),
            loader: true,
            data: { primaryKey: primaryKey }
        });

        return  data ? data : {};
    };
    const editData = async (options = {}) => {
        let {data = {}, id = false, modal = false, primaryKey = 'id', url = false, method = 'get'} = options;

        if (Object.keys(data).length === 0) {
            data = await singleData({
                id: id,
                method: method
            });
        }
        if (modal) {
            openModal({
                modalId: modal, callback: function (retData) {
                    store.commit('formObject', data);
                    store.commit('updateId', data[primaryKey]);
                }
            });
        } else {
            store.commit('formObject', data);
            store.commit('updateId', data[primaryKey]);
        }
    };
    const deleteRecord = async (options = {}) => {
        const isConfirmed = await handelConfirm();
        if (!isConfirmed) return;
        const {
            targetId = null,
            url = null,
            callback = null,
            refresh = false,
            method = 'delete',
            listObject = null,
            selectedKeys = false,
        } = options;

        if (targetId == null && !selectedKeys) {
            toastAlert('error', 'Target Id not found');
            return;
        }

        const retData = await httpReq({
            url: url ?? `${urlGenerate(url)}/${targetId}`,
            method : method,
            loader: false,
            data : {
                selectedKeys : !selectedKeys ? {} : selectedKeys
            },
        });

        if (!retData) return;

        if (refresh) getDataList(store, {page: 1});

        if (listObject && !refresh) {
            const index = listObject.findIndex(item => item.id === targetId);
            if (index !== -1) listObject.splice(index, 1);
        }

        if (typeof callback === 'function') callback(retData);
    };
    const deleteAllRecords = async (options = {}) => {
        const {
            dataObject = {},
            primaryKey = 'id',
        } = options;
        let deletableIds = [];

        $.each(dataObject, (index, value) =>{
            if (value.checked !== undefined && parseInt(value.checked)){
                deletableIds.push(value[primaryKey]);
            }
        });

        if (deletableIds.length > 0){
            deleteRecord({
                url : `${urlGenerate()}/multiple`,
                selectedKeys : deletableIds,
                method : 'post',
                callback: (retData) =>{
                    getDataList();
                }
            })
        }
    };

    const changeStatus = async (options = {}) => {
        try {
            const {obj = {}, column = false, permissionName = ''} = options;

            if (permissionName !== '' && !can(permissionName)) {
                toast.warning('Not permitted');
                return false
            }

            store.commit('httpRequest', true);
            const dataObject = (typeof obj === 'object') ? obj : {id: obj};

            if (column) {
                dataObject.column = column
            }

            const retData = await httpReq({
                data: dataObject,
                url: `${urlGenerate()}/status`,
                method: 'post',
                loader: false
            });

            store.commit('httpRequest', false);

            if (retData) {
                getDataList({page: 1});
            }
        } catch (error) {
            store.commit('httpRequest', false);
            toastAlert('error', error.message);
        }
    };
    const uploadFile = async (event, options = {}) => {
        const {imageObject = {}, dataModel = 'file', callback = false, url = false, onlyUrl = true} = options;
        try {
            const input = event.target.files[0];
            const formData = new FormData();
            formData.append("file", input);
            formData.append("only_url", 1);

            if (!onlyUrl) {
                formData.append("only_url", 1)
            }

            const URL = url ? urlGenerate(url) : urlGenerate('api/file_upload');
            store.commit('httpRequest', true);
            store.commit('uploadProgress', 0);

            const config = {
                onUploadProgress: function (progressEvent) {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    store.commit('uploadProgress', percentCompleted)
                }
            };
            const response = await axios.post(URL, formData, config);
            store.commit('httpRequest', false);

            if (parseInt(response.data.status) === 2000) {
                imageObject[dataModel] = response.data.result;

                if (typeof callback === 'function') {
                    callback(response.data)
                }
            } else if (parseInt(response.data.status) === 3000) {
                setTimeout(() => {
                    store.commit('uploadProgress', 0)
                }, 1000);
                toast.error(response.data.message)
            }
        } catch (error) {
            store.commit('httpRequest', false)
        }
    };

    const logout = async () => {
        const response = await httpReq({url:'/admin/logout',method:'POST'})

        if ([2000, 4004].includes(parseInt(response.status))) {
            toastAlert('warning', 'See you Soon', 'Thank You');

            await clearLogin();

            setTimeout(() => {
                window.location.href = '/auth/login';
            }, 500);
        }
    }

    return {
        uploadProgress,
        httpReq,
        getDataList,
        submitForm,
        editData,
        getRoute,
        routeMeta,
        urlGenerate,
        loadConfigurations,
        getDependency,
        deleteRecord,
        changeStatus,
        uploadFile,
        deleteAllRecords,
        logout
    };
}
