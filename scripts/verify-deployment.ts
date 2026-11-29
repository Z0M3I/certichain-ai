import { loadEnv } from "./load-env";

loadEnv();

const baseUrl = (process.argv[2] || process.env.DEPLOYMENT_URL || process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/+$/, "");

if (!baseUrl) {
  console.error("Usage: npm run verify:deploy -- https://your-app.vercel.app");
  process.exit(1);
}

interface Check {
  path: string;
  name: string;
  expect: number[];
  contains?: string;
}

const checks: Check[] = [
  { path: "/", name: "Landing", expect: [200], contains: "CertiChain" },
  { path: "/verify", name: "Verificador", expect: [200], contains: "Verificación" },
  { path: "/agent", name: "Agente IA", expect: [200], contains: "copiloto" },
  { path: "/dashboard", name: "Panel (auth)", expect: [200, 307, 302] },
  { path: "/register", name: "Emisión (auth)", expect: [200, 307, 302] },
  { path: "/api/health", name: "Health API", expect: [200, 503], contains: "services" },
  { path: "/api/stats", name: "Stats API", expect: [200], contains: "total" },
];

let failures = 0;

console.log(`\nVerifying deployment: ${baseUrl}\n`);

for (const check of checks) {
  const started = Date.now();
  try {
    const response = await fetch(`${baseUrl}${check.path}`, {
      redirect: "manual",
      headers: { "user-agent": "certichain-deploy-check/1.0" },
    });
    const latency = Date.now() - started;
    const okStatus = check.expect.includes(response.status);
    let bodyOk = true;

    if (check.contains) {
      const text = await response.text();
      bodyOk = text.toLowerCase().includes(check.contains.toLowerCase());
    }

    const ok = okStatus && bodyOk;
    if (!ok) failures += 1;
    console.log(
      `${ok ? "✓" : "✗"} ${check.name.padEnd(20)} ${String(response.status).padStart(3)}  ${latency}ms${bodyOk ? "" : "  (contenido inesperado)"}`,
    );
  } catch (error) {
    failures += 1;
    console.log(`✗ ${check.name.padEnd(20)} ERROR ${error instanceof Error ? error.message : error}`);
  }
}

console.log("");
if (failures > 0) {
  console.error(`${failures} check(s) failed.`);
  process.exit(1);
}
console.log("All checks passed.");
