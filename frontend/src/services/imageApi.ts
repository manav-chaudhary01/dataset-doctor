export async function analyzeImageDataset(_file: File): Promise<never> {
  throw new Error(
    "Image analysis is not exposed by the current backend yet. The image pipeline is ready for an API route, but no upload endpoint is available."
  );
}