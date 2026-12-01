import { json } from "../../lib/http.js";

// The middleware already rejected a wrong passcode; reaching here means it is valid.
export const onRequestPost = () => json({ ok: true });
