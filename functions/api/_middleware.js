import { error, safeEqual } from "../../lib/http.js";

// Reading reports is public. Anything that costs API credits or changes data needs the host passcode.
export async function onRequest({ request, env, data, next }) {
  const given = request.headers.get("x-passcode") || "";
  data.isHost = Boolean(env.HOST_PASSCODE) && safeEqual(given, env.HOST_PASSCODE);

  if (request.method !== "GET" && !data.isHost) {
    return error("Wrong or missing host passcode.", 401);
  }
  try {
    return await next();
  } catch (e) {
    console.error(e);
    return error(e.message || "Something went wrong on the server.", 500);
  }
}
