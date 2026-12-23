import assert from "node:assert/strict";
import { test } from "node:test";
import type { ApplyState } from "../../agent/apply-controller.ts";
import type { CapturePreviewPort } from "../../agent/snapshot.ts";
import { captureThumbnail } from "../capture-thumbnail.ts";

const applied: ApplyState = {
  phase: "applied",
  attemptId: 1,
  appliedRevision: 3,
  diagnostics: [],
};
const controller = { getState: () => applied };
const frame = {
  blob: new Blob(["frame"], { type: "image/png" }),
  width: 160,
  height: 90,
  mimeType: "image/png",
  canvasWidth: 640,
  canvasHeight: 360,
  backend: "webgpu",
  appliedRevision: 3,
  uniforms: {},
  assertCurrent() {},
} as const;

test("captures a bounded PNG for the revision being saved", async () => {
  const port: CapturePreviewPort = {
    async capture(request) {
      assert.equal(request.expectedAppliedRevision, 3);
      assert.equal(request.maxDimension, 160);
      assert.ok(request.signal);
      return frame;
    },
  };
  assert.equal(await captureThumbnail(3, controller, port), frame.blob);
});

test("skips missing, unapplied and in-progress previews", async () => {
  let calls = 0;
  const port = {
    async capture() {
      calls++;
      return frame;
    },
  };
  const drawing = {
    getState: () => ({ ...applied, phase: "drawing" as const }),
  };
  assert.equal(await captureThumbnail(3, controller, null), undefined);
  assert.equal(await captureThumbnail(4, controller, port), undefined);
  assert.equal(await captureThumbnail(3, drawing, port), undefined);
  assert.equal(calls, 0);
});

test("discards a capture if another Apply finishes for the same revision", async () => {
  let state = applied;
  const pending = captureThumbnail(
    3,
    { getState: () => state },
    {
      capture: async () => frame,
    },
  );
  state = { ...applied, attemptId: 2 };
  assert.equal(await pending, undefined);
});

test("a failed capture or a stale frame lets the save continue without an image", async () => {
  const fail = () => {
    throw new Error("preview unavailable");
  };
  assert.equal(
    await captureThumbnail(3, controller, { capture: fail }),
    undefined,
  );
  assert.equal(
    await captureThumbnail(3, controller, {
      capture: async () => ({ ...frame, assertCurrent: fail }),
    }),
    undefined,
  );
});
