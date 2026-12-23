import type { ApplyController } from "../agent/apply-controller.ts";
import type { CapturePreviewPort } from "../agent/snapshot.ts";

export async function captureThumbnail(
  revision: number,
  controller: Pick<ApplyController, "getState">,
  port: CapturePreviewPort | null,
) {
  const before = controller.getState();
  if (
    !port ||
    before.phase !== "applied" ||
    before.appliedRevision !== revision
  )
    return;

  try {
    const frame = await port.capture({
      expectedAppliedRevision: revision,
      maxDimension: 160,
      signal: AbortSignal.timeout(1_000),
    });
    // A new Apply can start while the previous revision is still on screen.
    const after = controller.getState();
    if (after.phase !== "applied" || after.attemptId !== before.attemptId)
      return;
    frame.assertCurrent();
    return frame.blob;
  } catch {
    // A missing or stale preview must never prevent saving the source.
    return undefined;
  }
}
