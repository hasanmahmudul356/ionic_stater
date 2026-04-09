import {
    BarcodeScanner,
    BarcodeFormat
} from "@capacitor-mlkit/barcode-scanning";

import {
    Haptics,
    ImpactStyle,
    NotificationType
} from "@capacitor/haptics";

import { useAlert } from "@/lib";
import { Capacitor } from "@capacitor/core";

export const useCapacitor = () => {

    const { toastAlert } = useAlert();

    const scanBarcode = async () => {
        try {

            // 1️Run only on native mobile
            if (!Capacitor.isNativePlatform()) {
                console.warn("Barcode scanning is only available on mobile devices.");
                return null;
            }

            // 2️⃣ Request camera permission
            const { camera } = await BarcodeScanner.requestPermissions();
            if (camera !== "granted") {
                await toastAlert("error", "Camera permission denied");
                return null;
            }

            // 3️⃣ Ensure ML Kit module available
            const isSupported =
                await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();

            if (!isSupported) {
                await BarcodeScanner.installGoogleBarcodeScannerModule();
            }

            // 4️⃣ Scan only POS supported formats
            const { barcodes } = await BarcodeScanner.scan({
                formats: [
                    BarcodeFormat.Ean13,
                    BarcodeFormat.Ean8,
                    BarcodeFormat.UpcA,
                    BarcodeFormat.Code128
                ]
            });

            if (!barcodes || barcodes.length === 0) {
                return null;
            }

            // 5️⃣ Find first valid barcode
            const validBarcode = barcodes.find(b => {
                const value = b.rawValue?.trim() || "";

                return (
                    /^\d{13}$/.test(value) ||  // EAN-13
                    /^\d{8}$/.test(value) ||   // EAN-8
                    /^\d{12}$/.test(value) ||  // UPC-A
                    /^[A-Za-z0-9\-]{5,}$/.test(value) // Code128 custom
                );
            });

            if (!validBarcode) {
                await Haptics.notification({ type: NotificationType.Warning });
                await toastAlert("warning", "Invalid barcode detected. Try again.");
                return null;
            }

            const code = validBarcode.rawValue.trim();

            // 6️⃣ Success feedback
            await Haptics.impact({ style: ImpactStyle.Medium });
            // await toastAlert("success", "Scan successful");

            return code;

        } catch (err) {
            console.error("Scan error:", err);
            await Haptics.notification({ type: NotificationType.Error });
            await toastAlert("error", "Failed to scan barcode");
            return null;
        }
    };

    const continuousScan = async (onScan) => {
        try {
            if (!Capacitor.isNativePlatform()) {
                console.warn("Barcode scanning is only available on mobile devices.");
                return;
            }

            // Camera permission
            const { camera } = await BarcodeScanner.requestPermissions();
            if (camera !== "granted") {
                await toastAlert("error", "Camera permission denied");
                return;
            }

            // Ensure ML Kit module
            const isSupported =
                await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();
            if (!isSupported) {
                await BarcodeScanner.installGoogleBarcodeScannerModule();
            }

            let scanning = true;

            // Function to start one scan
            const scanOne = async () => {
                if (!scanning) return;

                const { barcodes } = await BarcodeScanner.scan({
                    formats: [
                        BarcodeFormat.Ean13,
                        BarcodeFormat.Ean8,
                        BarcodeFormat.UpcA,
                        BarcodeFormat.Code128
                    ]
                });

                if (barcodes && barcodes.length > 0) {
                    const validBarcode = barcodes.find(b => {
                        const value = b.rawValue?.trim() || "";
                        return (
                            /^\d{13}$/.test(value) ||
                            /^\d{8}$/.test(value) ||
                            /^\d{12}$/.test(value) ||
                            /^[A-Za-z0-9\-]{5,}$/.test(value)
                        );
                    });

                    if (validBarcode) {
                        const code = validBarcode.rawValue.trim();
                        await Haptics.impact({ style: ImpactStyle.Medium });
                        await toastAlert("success", `Scan successful: ${code}`);

                        // Callback for scanned code
                        onScan(code);
                    }
                }

                // Automatically scan next unless user stopped
                if (scanning) {
                    scanOne();
                }
            };

            // Start first scan
            scanOne();

            // Return stop function
            return () => {
                scanning = false;
                BarcodeScanner.stopScan(); // close camera manually
            };

        } catch (err) {
            console.error("Continuous scan error:", err);
            await Haptics.notification({ type: NotificationType.Error });
            await toastAlert("error", "Failed to scan barcode");
        }
    };



    const scanQrCode = async () => {
        try {

            // 1️⃣ Only mobile
            if (!Capacitor.isNativePlatform()) {
                console.warn("QR scanning is only available on mobile devices.");
                return null;
            }

            // 2️⃣ Camera permission
            const { camera } = await BarcodeScanner.requestPermissions();
            if (camera !== "granted") {
                await toastAlert("error", "Camera permission denied");
                return null;
            }

            // 3️⃣ Ensure ML Kit module
            const isSupported =
                await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();

            if (!isSupported) {
                await BarcodeScanner.installGoogleBarcodeScannerModule();
            }

            // 4️⃣ Scan only QR format
            const { barcodes } = await BarcodeScanner.scan({
                formats: [BarcodeFormat.QrCode]
            });

            if (!barcodes || barcodes.length === 0) {
                return null;
            }

            const qrValue = barcodes[0]?.rawValue?.trim();

            if (!qrValue) {
                await toastAlert("warning", "Invalid QR code");
                return null;
            }

            // 5️⃣ Success feedback
            await Haptics.impact({ style: ImpactStyle.Medium });
            await toastAlert("success", "QR scanned successfully");

            return qrValue;

        } catch (err) {
            console.error("QR Scan error:", err);
            await Haptics.notification({ type: NotificationType.Error });
            await toastAlert("error", "Failed to scan QR code");
            return null;
        }
    };


    return {
        scanBarcode,
        continuousScan,
        scanQrCode,
    };
};
