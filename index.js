#!/usr/bin/env node
import {cp, mkdir, readdir, readFile, writeFile} from "node:fs/promises";
import {basename, join} from "node:path";
import {fileURLToPath} from "node:url";
import prompts from "prompts";

const template = fileURLToPath(new URL("./template/", import.meta.url));
const templateEntries = ["README.md", "index.html", "postcss.config.js", "public", "src", "tailwind.config.js", "vite.config.js"];
const validName = /^[a-z0-9][a-z0-9_-]{0,213}$/;
const usage = "Використання: create-aprog-project [назва-проєкту | .]";

async function readJson(file) {
    return JSON.parse(await readFile(file, "utf8"));
}

async function writeJson(file, data) {
    await writeFile(file, JSON.stringify(data, null, 2) + "\n", {flag: "wx"});
}

async function generate(requestedName) {
    const cwd = process.cwd();
    const inCurrentDirectory = requestedName === ".";
    const name = inCurrentDirectory ? basename(cwd) : requestedName;
    if (!validName.test(name)) {
        throw new Error("Назва має містити лише малі латинські літери, цифри, дефіси або підкреслення.");
    }

    const target = inCurrentDirectory ? cwd : join(cwd, name);
    const manifest = await readJson(join(template, "package.json"));
    const lockfile = await readJson(join(template, "package-lock.template.json"));

    if (inCurrentDirectory) {
        const existing = await readdir(target);
        if (existing.some(entry => entry !== ".git")) {
            throw new Error("Для параметра «.» потрібна порожня папка. Дозволено лише каталог .git.");
        }
    } else {
        await mkdir(target);
    }

    for (const entry of templateEntries) {
        await cp(join(template, entry), join(target, entry), {
            recursive: true,
            force: false,
            errorOnExist: true
        });
    }

    await writeJson(join(target, "package.json"), {...manifest, name});
    lockfile.name = name;
    lockfile.packages[""].name = name;
    await writeJson(join(target, "package-lock.json"), lockfile);
    await writeFile(join(target, ".gitignore"), await readFile(join(template, "gitignore")), {flag: "wx"});
    await writeFile(join(target, ".npmrc"), await readFile(join(template, "npmrc")), {flag: "wx"});

    console.log(`Проєкт ${name} створено.`);
    if (!inCurrentDirectory) console.log(`cd ${name}`);
    console.log("npm ci\nnpm run dev");
}

async function main(args) {
    if (args.length === 1 && ["--help", "-h"].includes(args[0])) {
        console.log(usage);
        return;
    }

    if (args.length > 1 || args[0]?.startsWith("-")) throw new Error(usage);

    const answer = args[0] ?? (await prompts({
        type: "text",
        name: "name",
        message: "Введіть назву проєкту:",
        initial: "my-new-project"
    })).name;

    if (answer === undefined) {
        console.log("Створення проєкту скасовано.");
        return;
    }

    await generate(answer.trim());
}

try {
    await main(process.argv.slice(2));
} catch (error) {
    console.error(error.code === "EEXIST" ? "Цільова папка або файл уже існує." : error.message);
    process.exitCode = 1;
}
