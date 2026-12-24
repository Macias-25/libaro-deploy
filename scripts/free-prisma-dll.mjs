// En Windows, un `next start` activo mantiene bloqueado
// node_modules/.prisma/client/query_engine-windows.dll.node y hace fallar
// `prisma generate` con EPERM al intentar renombrar el archivo temporal.
// Antes de generar/build, cerramos solo los procesos de Next de ESTE proyecto.
import { execFileSync } from "child_process";

if (process.platform !== "win32") process.exit(0);

const project = process.cwd().replace(/\\/g, "\\").toLowerCase();

function localNextPids() {
  try {
    const out = execFileSync(
      "powershell",
      [
        "-NoProfile",
        "-Command",
        "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Select-Object ProcessId,CommandLine | ConvertTo-Json -Compress",
      ],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
    ).trim();
    if (!out) return [];
    const list = JSON.parse(out);
    const rows = Array.isArray(list) ? list : [list];
    return rows
      .filter((r) => {
        const cmd = String(r.CommandLine || "").toLowerCase();
        const mine = cmd.includes(project);
        const isNext = cmd.includes("next\\dist\\bin\\next") || cmd.includes("next/dist/bin/next");
        const isNpmStart = cmd.includes("npm-cli.js") && cmd.includes("run start");
        return mine && (isNext || isNpmStart);
      })
      .map((r) => Number(r.ProcessId))
      .filter((pid) => pid && pid !== process.pid);
  } catch {
    return [];
  }
}

const pids = localNextPids();
if (pids.length) {
  console.log(`[free-prisma-dll] Cerrando servidor local de este proyecto (PID ${pids.join(", ")}) para liberar Prisma`);
  for (const pid of pids) {
    try {
      execFileSync("taskkill", ["/PID", String(pid), "/F"], { stdio: "ignore" });
    } catch {
      /* el proceso ya terminó */
    }
  }
  // dar un momento a Windows para liberar el cerrojo del DLL
  execFileSync("powershell", ["-NoProfile", "-Command", "Start-Sleep -Milliseconds 600"], {
    stdio: "ignore",
  });
}
