import {connect} from "aprog";
import instance from "../core/Instance.js";

export async function refreshConfig() {
    const result = await connect({
        url: `${import.meta.env.BASE_URL}site-config.json`,
        headers: {"Cache-Control": "no-cache"},
        loading: false
    });
    if (!result || !result.config) return false;

    instance.applyConfig(result.config);
    return true;
}
