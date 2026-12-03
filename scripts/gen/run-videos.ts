// Video generation: image-to-video clips for the cinematic sequences.
// Usage: bun scripts/gen/run-videos.ts [jobId ...] [--resume]
//   --resume  re-poll tasks recorded in videos/<id>.task instead of creating new ones.
// Jobs run one at a time; every call retries on 429 because the image and
// video endpoints share the same account-level rate limit.
import fs from "node:fs";
import path from "node:path";
import ZAI from "/home/z/.bun/install/global/node_modules/z-ai-web-dev-sdk/dist/index.js";

const ROOT = "/home/z/my-project/terminal-40-assets";
const ORIG = path.join(ROOT, "originals");
const OUT = path.join(ROOT, "videos");
fs.mkdirSync(OUT, { recursive: true });

const dataUrl = (id: string) => `data:image/png;base64,${fs.readFileSync(path.join(ORIG, `${id}.png`)).toString("base64")}`;

type Job = { id: string; prompt: string; frames: string[]; size: string; duration: number; quality: "speed" | "quality" };

const JOBS: Job[] = [
  {
    id: "hero",
    frames: ["arch/hero-exterior"],
    size: "1920x1080",
    duration: 10,
    quality: "quality",
    prompt:
      "Slow, steady cinematic dolly forward toward the glass entrance pavilion of a contemporary food terminal at blue hour. People walk calmly across the wet plaza toward the doors. Warm interior light flickers softly through the curtain wall. Reflections shimmer on the paving. The architecture stays perfectly rigid, stable and unchanged. No camera shake, no zoom, no cuts, no text, no logos. Photorealistic.",
  },
  {
    id: "enter",
    frames: ["arch/enter-approach", "arch/interior-concourse"],
    size: "1280x720",
    duration: 10,
    quality: "speed",
    prompt:
      "Continuous first-person walking shot: the camera glides forward along a landscaped plaza toward the glass entrance of a contemporary food terminal at dusk, passes under a cantilevered steel-and-timber canopy, moves through the open glass doors and continues into a bright double-height food hall with a timber ceiling, a linear skylight, long oak tables and glass restaurant storefronts. Smooth, constant forward motion. Architecture rigid and stable. No cuts, no camera shake, no text, no logos. Photorealistic.",
  },
  {
    id: "concourse",
    frames: ["arch/interior-concourse"],
    size: "1280x720",
    duration: 5,
    quality: "speed",
    prompt:
      "Slow lateral tracking shot inside a bright double-height food hall with a timber-slat ceiling and a linear skylight. People sit at long oak tables eating and talking softly, a few people walk through the concourse. Steam rises from plates. Daylight shifts gently. The camera moves smoothly sideways. Architecture stays rigid. No cuts, no text, no logos. Photorealistic.",
  },
  {
    id: "mezzanine",
    frames: ["arch/interior-evening"],
    size: "1280x720",
    duration: 5,
    quality: "speed",
    prompt:
      "Slow, subtle push-in on an evening interior of a contemporary food hall: warm pendant lights, people sharing food at long tables, deep blue dusk visible through a tall glass wall. Gentle ambient motion only. Architecture rigid and stable. No cuts, no text, no logos. Photorealistic.",
  },
];

const argv = process.argv.slice(2);
const resume = argv.includes("--resume");
const wanted = argv.filter((a) => !a.startsWith("--"));
const jobs = JOBS.filter((j) => wanted.length === 0 || wanted.includes(j.id));

const zai = await ZAI.create();

async function withRetry<T>(label: string, fn: () => Promise<T>, maxAttempts = 40): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (!msg.includes("429") || attempt >= maxAttempts) throw e;
      console.log(`[video] ${label}: rate limited, waiting 30s (attempt ${attempt})`);
      await new Promise((r) => setTimeout(r, 30000));
    }
  }
}

const taskFile = (id: string) => path.join(OUT, `${id}.task`);

async function run(job: Job) {
  const started = Date.now();
  let taskId: string | undefined;
  if (resume && fs.existsSync(taskFile(job.id))) {
    taskId = fs.readFileSync(taskFile(job.id), "utf8").trim();
    console.log(`[video] ${job.id}: resuming task ${taskId}`);
  }
  if (!taskId) {
    if (fs.existsSync(path.join(OUT, `${job.id}.mp4`))) {
      console.log(`[video] ${job.id}: already downloaded, skipping`);
      return;
    }
    console.log(`[video] ${job.id}: creating task`);
    const task = await withRetry(`${job.id} create`, () =>
      zai.video.generations.create({
        prompt: job.prompt,
        image_url: job.frames.map(dataUrl),
        quality: job.quality,
        size: job.size,
        duration: job.duration,
        fps: 30,
      }),
    );
    taskId = task.id;
    fs.writeFileSync(taskFile(job.id), String(taskId));
    console.log(`[video] ${job.id}: task ${taskId} (${task.task_status})`);
  }

  let polls = 0;
  // Up to ~50 minutes of polling per clip.
  while (polls < 200) {
    polls++;
    const result = await withRetry(`${job.id} poll`, () => zai.async.result.query(taskId as string));
    if (result.task_status !== "PROCESSING" && result.task_status !== "UNKNOWN") {
      fs.writeFileSync(path.join(OUT, `${job.id}.json`), JSON.stringify(result, null, 2));
      const url = result.video_result?.[0]?.url ?? result.video_url;
      if (result.task_status !== "SUCCESS" || !url) {
        console.log(`[video] ${job.id}: FAILED status=${result.task_status}`);
        return;
      }
      const buf = await withRetry(`${job.id} download`, async () => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`download failed ${res.status}`);
        return Buffer.from(await res.arrayBuffer());
      });
      fs.writeFileSync(path.join(OUT, `${job.id}.mp4`), buf);
      console.log(`[video] ${job.id}: done ${(buf.length / 1048576).toFixed(1)}MB in ${((Date.now() - started) / 1000).toFixed(0)}s`);
      return;
    }
    if (polls % 8 === 0) console.log(`[video] ${job.id}: still processing (${polls * 15}s)`);
    await new Promise((r) => setTimeout(r, 15000));
  }
  console.log(`[video] ${job.id}: gave up polling after ${polls} attempts`);
}

for (const job of jobs) {
  try {
    await run(job);
  } catch (e) {
    console.log(`[video] ${job.id}: ERROR ${e instanceof Error ? e.message : String(e)}`);
  }
}
process.exit(0);
