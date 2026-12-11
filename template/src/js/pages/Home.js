import {button, div, h1, p, translate} from "aprog";
import instance from "../core/Instance.js";
import {refreshConfig} from "../helpers/connect.js";

export function Home() {
    const heading = h1({textContent: instance.config.brand.title});
    const status = p({className: "status", role: "status"});
    const refresh = button({
        type: "button",
        textContent: translate("refresh"),
        onClick: async () => {
            refresh.disabled = true;
            status.textContent = translate("loading");

            try {
                const refreshed = await refreshConfig();
                heading.textContent = instance.config.brand.title;
                status.textContent = translate(refreshed ? "refreshed" : "refresh_error");
            } finally {
                refresh.disabled = false;
            }
        }
    });

    return div({
        className: "page",
        children: [heading, p({textContent: translate("intro")}), refresh, status]
    });
}
