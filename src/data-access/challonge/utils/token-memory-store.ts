import "server-only";

import { createCache } from "cache-manager";
import { createKeyv } from "cacheable";

const memoryStore = createKeyv({ lruSize: 100 });
const memoryCache = createCache({
  stores: [memoryStore],
});

export async function getAccessToken() {
  return memoryCache.get<string>("accessToken");
}

export async function setAccessToken(accessToken: string, ttlInMs: number) {
  return memoryCache.set("accessToken", accessToken, ttlInMs);
}
