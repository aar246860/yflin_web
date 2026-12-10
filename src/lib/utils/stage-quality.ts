/** Cap the backing buffer on small screens, touch devices and constrained hardware. */
export function stagePixelRatioCap() {
  const { deviceMemory, hardwareConcurrency } = navigator as Navigator & { deviceMemory?: number };
  const compact = matchMedia("(width < 768px), (pointer: coarse)").matches;
  const limitedMemory = deviceMemory !== undefined && deviceMemory > 0 && deviceMemory <= 4;
  const limitedCPU = hardwareConcurrency > 0 && hardwareConcurrency <= 4;
  return compact || limitedMemory || limitedCPU ? 1.25 : 2;
}
