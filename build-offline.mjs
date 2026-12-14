import { readFile, writeFile } from "node:fs/promises";

const dist = new URL("./dist/", import.meta.url);
const file = name => readFile(new URL(name, dist), "utf8");
const modules = ["catalog.mjs", "journal-zh.mjs", "sea.mjs", "codec.mjs", "model.mjs", "atlas-data.mjs", "atlas.mjs", "app.mjs"];
const [template, style, sourceNotice, ...sources] = await Promise.all([
  file("index.html"), file("style.css"), file("SOURCES.txt"), ...modules.map(file),
]);
const script = sources.map(source => source.replace(/^import .*;\r?\n/gm, "").replace(/^export /gm, "")).join("\n\n");
const html = template
  .replace('<link rel="stylesheet" href="./style.css">', () => "<style>\n" + style + "</style>")
  .replace('<script type="module" src="./app.mjs"></script>', () =>
    "<script type=\"module\">\n" + script.replaceAll("</script", "<\\/script") + "\n</script>")
  .replace("</body>", () => "<!--\n" + sourceNotice + "\n-->\n</body>");
await writeFile(new URL("./丝之歌存档编辑器.html", import.meta.url), html, "utf8");
