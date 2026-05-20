import NodeCache from 'node-cache';


const cmpCache = new NodeCache({ stdTTL: 300, checkperiod: 30 });

const fundamentalsCache = new NodeCache({ stdTTL: 3600, checkperiod: 120 });

export function getCMPCached<T>(key: string): T | undefined {
  return cmpCache.get<T>(key);
}

export function setCMPCache<T>(key: string, value: T): void {
  cmpCache.set(key, value);
}

export function getFundamentalsCached<T>(key: string): T | undefined {
  return fundamentalsCache.get<T>(key);
}

export function setFundamentalsCache<T>(key: string, value: T): void {
  fundamentalsCache.set(key, value);
}

export function getCMPCacheStats() {
  return cmpCache.getStats();
}
