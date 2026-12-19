export interface VideoFileWriter {
  write(chunk: Blob): Promise<void>;
  close(): Promise<void>;
  abort(): Promise<void>;
}

const pauseAt = 8 * 1024 * 1024;
const resumeAt = 2 * 1024 * 1024;
const maxPending = 32 * 1024 * 1024;

export function createVideoDiskSink(writer: VideoFileWriter) {
  let queue = Promise.resolve();
  let pending = 0;
  let bytes = 0;
  let closed = false;
  let failure: Error | undefined;

  return {
    get error() { return failure; },
    shouldPause(paused: boolean) { return pending > (paused ? resumeAt : pauseAt); },
    append(chunk: Blob) {
      if (closed || failure || !chunk.size) return;
      if (pending + chunk.size > maxPending) {
        failure = new Error("El disco no admite el ritmo de grabación. La exportación se canceló.");
        return;
      }
      pending += chunk.size;
      queue = queue.then(async () => {
        if (failure) return;
        try {
          await writer.write(chunk);
          bytes += chunk.size;
        } catch (error) {
          failure = error instanceof Error ? error : new Error("No se pudo escribir el vídeo.");
        }
      }).finally(() => { pending -= chunk.size; });
    },
    async finish() {
      closed = true;
      await queue;
      if (failure) throw failure;
      if (!bytes) throw new Error("La grabación está vacía.");
      await writer.close();
    },
    async abort() {
      closed = true;
      failure ??= new Error("Exportación cancelada.");
      await queue;
      await writer.abort();
    },
  };
}
