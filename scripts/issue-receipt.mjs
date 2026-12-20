// Operator-only. Verify purchase ownership in Polar before issuing privately.
import { createHmac } from "node:crypto";

const [, , kind, id] = process.argv;
const secret = process.env.POLAR_RECEIPT_SECRET;
if (!["subscription", "order"].includes(kind) || !id || !/^[\w-]{1,128}$/.test(id) ||
    !secret || secret.trim().length < 32) {
  throw new Error("Set POLAR_RECEIPT_SECRET and supply subscription|order and the verified Polar ID");
}
const message = `cc1.${kind}.${id}`;
process.stdout.write(message + "." + createHmac("sha256", secret).update(message).digest("hex"));
