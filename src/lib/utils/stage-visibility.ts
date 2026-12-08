// A scroll can move the canvas before IntersectionObserver delivers its next entry.
export function stageInView(stage: HTMLElement) {
  if (document.hidden) return false;
  const box = stage.getBoundingClientRect();
  return (
    box.bottom > 0 &&
    box.right > 0 &&
    box.top < innerHeight &&
    box.left < innerWidth
  );
}
