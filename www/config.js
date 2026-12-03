/**
 * Nanosegundo™ Official Android Client Bridge
 * Property of Nanosegundo™ Tech & Logistics. All Rights Reserved.
 */

(function () {
  "use strict";

  const SOFTWARE_OWNER = "Nanosegundo™ Tech & Logistics";

  document.addEventListener("DOMContentLoaded", () => {
    const bootScreen = document.getElementById("boot-screen");
    const offlineScreen = document.getElementById("offline-screen");
    const statusText = document.getElementById("status-text");
    const retryBtn = document.getElementById("retry-btn");
    const updateModal = document.getElementById("update-modal");
    const downloadApkBtn = document.getElementById("download-apk-btn");
    const laterBtn = document.getElementById("later-btn");

    let isRedirecting = false;

    async function initNanosegundoClient() {
      if (isRedirecting) return;

      bootScreen.classList.add("active");
      offlineScreen.classList.remove("active");
      statusText.textContent = "Verifying network & Nanosegundo™ servers...";

      if (!navigator.onLine) {
        showOfflineScreen();
        return;
      }

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(NANOSEGUNDO_CONFIG.VERSION_ENDPOINT, {
          method: "GET",
          cache: "no-store",
          headers: {
            "Accept": "application/json",
            "X-App-Platform": NANOSEGUNDO_CONFIG.PLATFORM,
            "X-App-Version": NANOSEGUNDO_CONFIG.APP_VERSION,
            "X-Software-Owner": SOFTWARE_OWNER
          },
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          const data = await response.json();
          if (
            data.version &&
            data.version !== NANOSEGUNDO_CONFIG.APP_VERSION &&
            data.apk_url
          ) {
            showUpdateModal(data.version, data.apk_url, Boolean(data.mandatory));
            return;
          }
        }

        launchCorePlatform();
      } catch (_err) {
        if (navigator.onLine) {
          launchCorePlatform();
        } else {
          showOfflineScreen();
        }
      }
    }

    function launchCorePlatform() {
      if (isRedirecting) return;
      isRedirecting = true;
      statusText.textContent = "Connecting to Nanosegundo™ Core...";
      window.location.replace(NANOSEGUNDO_CONFIG.SERVER_URL);
    }

    function showOfflineScreen() {
      bootScreen.classList.remove("active");
      offlineScreen.classList.add("active");
    }

    function showUpdateModal(version, apkUrl, mandatory) {
      document.getElementById("update-title").textContent =
        `Nanosegundo™ v${version} Available`;
      downloadApkBtn.href = apkUrl;

      if (mandatory) {
        laterBtn.style.display = "none";
      } else {
        laterBtn.style.display = "inline-flex";
        laterBtn.onclick = () => {
          updateModal.classList.remove("active");
          launchCorePlatform();
        };
      }

      updateModal.classList.add("active");
    }

    // Eventos de controle de rede e ação manual
    retryBtn.addEventListener("click", initNanosegundoClient);
    window.addEventListener("online", initNanosegundoClient);
    window.addEventListener("offline", showOfflineScreen);

    // Previne saída acidental via botão voltar durante o boot
    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", () => {
      window.history.pushState(null, "", window.location.href);
    });

    initNanosegundoClient();
  });
})();