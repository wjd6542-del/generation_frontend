// @ts-nocheck
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router";
import pinia from "./stores/pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";

import Toast, { useToast } from "vue-toastification";
import "vue-toastification/dist/index.css";

import "@fortawesome/fontawesome-free/css/all.min.css";
import "./assets/tailwind.css";

const app = createApp(App);

app.use(pinia);
pinia.use(piniaPluginPersistedstate);
app.use(Toast, {
  position: "top-right",
  timeout: 2000,
  closeOnClick: true,
  pauseOnHover: true,
});
app.config.globalProperties.$toast = useToast();
app.use(router);
app.mount("#app");
