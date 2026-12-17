    window.addEventListener("DOMContentLoaded", () => {
        if (window.BBBridge && typeof window.BBBridge.checkHealth === "function") {
        window.BBBridge.checkHealth().then(console.log);
        }
    });
