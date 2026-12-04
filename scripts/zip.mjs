// Cria jhard-systems-hostgator.zip com o conteúdo de dist/ (incluindo o .htaccess).
// Usa o tar do Windows (bsdtar), que escreve ZIP verdadeiro; o tar do Git Bash só escreve .tar.
import { execFileSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";

const out = "jhard-systems-hostgator.zip";
if (!existsSync("dist/index.html")) throw new Error("Falta dist/: corra primeiro npm run build");
if (existsSync(out)) rmSync(out);
const winTar = join(process.env.SystemRoot || "C:\Windows", "System32", "tar.exe");
const tar = existsSync(winTar) ? winTar : "tar";
execFileSync(tar, ["-a", "-c", "-f", out, "-C", "dist", "."], { stdio: "inherit" });
console.log(`Criado ${out}: envie-o para public_html e extraia-o lá.`);
