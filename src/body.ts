export async function readBoundedBody(request: Request, maxBytes: number): Promise<string | null> {
  const declared = Number(request.headers.get("Content-Length"));
  if (Number.isFinite(declared) && declared > maxBytes) {
    return null;
  }
  const buffer = new Uint8Array(maxBytes);
  let offset = 0;
  const reader = request.body?.getReader();
  if (reader) {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (offset + value.length > maxBytes) {
        await reader.cancel();
        return null;
      }
      buffer.set(value, offset);
      offset += value.length;
    }
  }
  return new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(
    buffer.subarray(0, offset)
  );
}
