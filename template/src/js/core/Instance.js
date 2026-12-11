const defaults = {
    brand: {title: __APP_NAME__},
    theme: {accent: "#043458"}
};

class Instance {
    config = defaults;
    version = __APP_VERSION__;

    applyConfig(config = {}) {
        const title = config?.brand?.title;
        const accent = config?.theme?.accent;

        this.config = {
            brand: {title: typeof title === "string" && title.trim() ? title.trim() : defaults.brand.title},
            theme: {accent: typeof accent === "string" && /^#[0-9a-f]{6}$/i.test(accent) ? accent : defaults.theme.accent}
        };
        document.title = this.config.brand.title;
        document.documentElement.style.setProperty("--accent", this.config.theme.accent);
    }
}

export default new Instance();
