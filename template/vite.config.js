import {defineConfig} from "vite";
import {readFileSync} from "node:fs";

const project = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

export default defineConfig({
    define: {
        __APP_NAME__: JSON.stringify(project.name),
        __APP_VERSION__: JSON.stringify(project.version)
    }
});
