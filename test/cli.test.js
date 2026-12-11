import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {mkdtemp, mkdir, readFile, readdir, rm, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {test} from "node:test";
import {fileURLToPath} from "node:url";

const cli = fileURLToPath(new URL("../index.js", import.meta.url));

async function fixture(t) {
    const directory = await mkdtemp(join(tmpdir(), "web-aprog-test-"));
    t.after(() => rm(directory, {recursive: true, force: true}));
    return directory;
}

function run(cwd, ...args) {
    return spawnSync(process.execPath, [cli, ...args], {cwd, encoding: "utf8", timeout: 10000});
}

test("генерація записує узгоджені маніфести й налаштування npm", async (t) => {
    const cwd = await fixture(t);
    const result = run(cwd, "first-site");
    assert.equal(result.status, 0, result.stderr);

    const target = join(cwd, "first-site");
    const manifest = JSON.parse(await readFile(join(target, "package.json"), "utf8"));
    const lock = JSON.parse(await readFile(join(target, "package-lock.json"), "utf8"));
    assert.equal(manifest.name, "first-site");
    assert.equal(lock.name, manifest.name);
    assert.equal(lock.packages[""].name, manifest.name);
    assert.match(await readFile(join(target, ".npmrc"), "utf8"), /ignore-scripts=true/);
    assert.match(await readFile(join(target, ".gitignore"), "utf8"), /^dist\/$/m);
    assert.ok((await readdir(join(target, "src/js"))).includes("app.js"));
});

test("наявна папка й сторонні файли лишаються цілими", async (t) => {
    const cwd = await fixture(t);
    const target = join(cwd, "existing");
    await mkdir(target);
    await writeFile(join(target, "keep.txt"), "зберегти");

    const named = run(cwd, "existing");
    assert.equal(named.status, 1);
    assert.deepEqual(await readdir(target), ["keep.txt"]);

    const current = run(target, ".");
    assert.equal(current.status, 1);
    assert.equal(await readFile(join(target, "keep.txt"), "utf8"), "зберегти");
});

test("генерація в поточну папку підтримує початковий .git", async (t) => {
    const cwd = join(await fixture(t), "fresh");
    await mkdir(cwd);
    await mkdir(join(cwd, ".git"));

    const result = run(cwd, ".");
    assert.equal(result.status, 0, result.stderr);
    assert.ok((await readdir(cwd)).includes(".git"));
});

test("CLI перевіряє назву до запису файлів", async (t) => {
    const cwd = await fixture(t);
    for (const name of ["Пробіл у назві", "nested/name", ""]) assert.equal(run(cwd, name).status, 1);
    assert.deepEqual(await readdir(cwd), []);
});
