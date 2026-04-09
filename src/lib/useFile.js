// src/utils/fileManager.js
import { Filesystem, Directory } from '@capacitor/filesystem'
import {useAlert} from "@/lib/useAlert.js";
import {useLocale} from "@/lib/useLocale.js";
import {appStore} from "@/lib";
import {useFunction} from "@/lib/useFunction.js";

export const useFile = () => {

    const {toastAlert} = useAlert()
    const {t} = useLocale()
    const store = appStore()
    const {httpReq} = useFunction()
    const{showAlert} = useAlert()

    const saveFile = async (base64Data, format,type = 'img') => {
        try {
            // ✅ Generate unique random string
            const randomStr = Math.random().toString(36).substring(2, 8); // 6 অক্ষরের random
            const fileName = `${type}_${Date.now()}_${randomStr}.${format}`;
            const filePath = `images/${fileName}`;

            await Filesystem.writeFile({
                path: filePath,
                data: base64Data,
                directory: Directory.Data,
                recursive: true
            });

            console.log("Image saved to:", filePath);
            return filePath;

        } catch (error) {
            console.error("Error saving image to filesystem:", error);
            toastAlert('error', t('messages.upload_failed'));
        }
    };


    const removeFile = async (saveFile) => {
        try {
            if (saveFile.value) {
                await Filesystem.deleteFile({
                    path: saveFile,
                    directory: Directory.Data
                });
            }
        } catch (error) {
            console.error("Remove failed:", error);
            toastAlert('error',t('messages.remove_failed'), );
        }
    };


    // Helper: convert blob to base64
    const blobToBase64 = (blob) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onloadend = () => resolve(reader.result)
            reader.onerror = reject
            reader.readAsDataURL(blob)
        })
    }

    const isFileExists = async (path) => {
        try {
            await Filesystem.stat({
                path,
                directory: Directory.Data
            })
            return true
        } catch {
            return false
        }
    }

    const downloadFileFormServer = async (serverPath) => {
        try {
            if (!serverPath) {
                throw new Error('Invalid server path')
            }

            // 🧹 Normalize path (remove starting slash)
            const localPath = serverPath.replace(/^\/+/, '')

            // ✅ Check if already exists locally
            const exists = await isFileExists(localPath)
            if (exists) {
                console.log('📁 File already exists locally:', localPath)
                return
            }

            store.loading = true

            // 📥 Download file as BLOB
            const response = await httpReq({
                url: 'mobil/download-file',
                method: 'post',
                data: { path: localPath },
                responseType: 'blob', // ⭐ MUST
            })

            if (!response || !response.data) {
                throw new Error('Empty blob response from server')
            }

            // 🧠 Ensure it is really a Blob
            if (!(response.data instanceof Blob)) {
                throw new Error('Response is not a Blob')
            }

            // 🔄 Convert blob → base64
            const base64Data = await blobToBase64(response.data)
            const base64String = base64Data.split(',')[1]

            if (!base64String) {
                throw new Error('Invalid base64 conversion')
            }

            // 💾 Save to Capacitor filesystem
            await Filesystem.writeFile({
                path: localPath,
                data: base64String,
                directory: Directory.Data,
                recursive: true,
            })

            console.log('✅ File saved locally:', localPath)

        } catch (error) {
            console.error('❌ Error saving file:', error)
            await showAlert('error', 'File save failed.')

        } finally {
            store.loading = false
        }
    }




    return {
        downloadFileFormServer,
        saveFile,
        removeFile
    }
}