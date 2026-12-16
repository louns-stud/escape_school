export function isWebGLAvailable() {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
  const available = context !== null;
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return available;
}
