export const ASSET_BASE_URL = "https://storage.getlayers.ai/assets/kimi-04a9449ab2";
export const DRACO_DECODER_PATH =
  "https://cdn.jsdelivr.net/npm/three@0.185.0/examples/jsm/libs/draco/gltf/";

export function assetUrl(rel: string): string {
  return `${ASSET_BASE_URL}/${rel.replace(/^\/+/, "")}`;
}

const failures = new Set<string>();
const listeners = new Set<() => void>();

export function reportAssetFailure(label: string): void {
  if (failures.has(label)) return;
  failures.add(label);
  for (const fn of listeners) fn();
}

export function getAssetFailures(): string[] {
  return Array.from(failures);
}

export function subscribeAssetFailures(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
