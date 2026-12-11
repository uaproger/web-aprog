import {initAprog, loadTranslations, router, translate} from "aprog";
import {routes} from "./config/routes.js";
import instance from "./core/Instance.js";
import {refreshConfig} from "./helpers/connect.js";
import {Shell} from "./components/Shell.js";
import "../css/index.css";

const translations = import.meta.glob("../lang/*.json");
const browserLang = document.documentElement.lang;
const lang = translations[`../lang/${browserLang}.json`] ? browserLang : "uk";

async function start() {
    document.documentElement.lang = lang;
    initAprog({langLoader: (language) => translations[`../lang/${language}.json`]()});
    await loadTranslations(lang);

    instance.applyConfig();
    await refreshConfig();

    const {root, main} = Shell();
    document.getElementById("aprog").append(root);
    await router({routes, main, message: translate("not_found")});
}

start().catch((error) => {
    document.getElementById("aprog").textContent = error.message;
});
