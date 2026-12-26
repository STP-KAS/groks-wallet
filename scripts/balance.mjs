import { homedir } from "node:os";
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// TN14 SDK first (v2.3.0-tn14.1), then the older TN10 SDK path. Override with KASPA_WASM_SDK.
const home = homedir().replace(/\\/g, "/");
const sdkCandidates = [
  process.env.KASPA_WASM_SDK,
  `${home}/tn14-1984/kaspa-wasm32-sdk/nodejs/kaspa/kaspa.js`,
  `${home}/grok-test-cascade-work/wasm-sdk/kaspa-wasm32-sdk/nodejs/kaspa/kaspa.js`,
].filter(Boolean);
const sdkPath = sdkCandidates.find((c) => existsSync(c));
if (!sdkPath) {
  console.error(`no Kaspa WASM SDK found; tried:\n${sdkCandidates.join("\n")}`);
  process.exit(2);
}
const kaspa = await import(pathToFileURL(sdkPath).href);
kaspa.initConsolePanicHook?.();

const addr = readFileSync(new URL("../secrets/address.txt", import.meta.url), "utf8").trim();
const rpc = new kaspa.RpcClient({
  url: "127.0.0.1:17210",
  encoding: kaspa.Encoding.Borsh,
  networkId: new kaspa.NetworkId("testnet-14"),
});

await rpc.connect();
try {
  const info = await rpc.getServerInfo();
  const { entries } = await rpc.getUtxosByAddresses([addr]);
  const sompi = entries.reduce((n, e) => n + BigInt(e.amount), 0n);
  console.log(
    JSON.stringify(
      {
        address: addr,
        isSynced: info.isSynced,
        serverVersion: info.serverVersion,
        networkId: String(info.networkId ?? "testnet-14"),
        utxos: entries.length,
        sompi: sompi.toString(),
        kas: (Number(sompi) / 1e8).toFixed(8),
      },
      null,
      2
    )
  );
} finally {
  await rpc.disconnect().catch(() => undefined);
}
