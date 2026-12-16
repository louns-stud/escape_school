// Collects every geometry, material and texture a builder creates so one call releases them all.
export function createDisposer() {
  const resources = new Set();
  return {
    track(resource) {
      resources.add(resource);
      return resource;
    },
    dispose() {
      for (const resource of resources) resource.dispose();
      resources.clear();
    },
  };
}
