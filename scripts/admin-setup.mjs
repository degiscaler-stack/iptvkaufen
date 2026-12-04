// Run on your own computer:  node scripts/admin-setup.mjs
// Prints the server environment variables for /admin. Nothing is saved or sent anywhere.
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline";

const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
let muted = false;
rl._writeToOutput = (text) => { if (!muted) process.stdout.write(text); };
const ask = (question, hidden = false) => new Promise((resolve) => {
  rl.question(question, (answer) => { muted = false; if (hidden) process.stdout.write("\n"); resolve(answer); });
  muted = hidden;
});

const email = (await ask("Admin e-mail: ")).trim().toLowerCase();
const password = await ask("Admin password (min 12 characters, hidden): ", true);
const repeat = await ask("Repeat password: ", true);
rl.close();
if (!email.includes("@") || password.length < 12 || password !== repeat) {
  console.error("Nothing generated: check the e-mail, use at least 12 characters, and type the same password twice.");
  process.exit(1);
}

const salt = randomBytes(16);
const reporting = randomBytes(32).toString("base64url");
console.log(`
iptvkaufenx.de (Hostinger environment variables)
ADMIN_EMAIL=${email}
ADMIN_PASSWORD_HASH=scrypt:${salt.toString("base64url")}:${scryptSync(password, salt, 32).toString("base64url")}
ADMIN_SESSION_SECRET=${randomBytes(32).toString("base64url")}
GERMANY_REPORTING_SECRET=${reporting}

degiscaler.com (Hostinger environment variables)
GERMANY_REPORTING_SECRET=${reporting}

Redeploy both sites after saving. Keep these values private and never commit them.`);
