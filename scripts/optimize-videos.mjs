import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const FFMPEG =
  process.env.FFMPEG ||
  "C:\\Users\\USER\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.1-full_build\\bin\\ffmpeg.exe";

const JOBS = [
  {
    in: "public/video/SK.mp4",
    out: "public/video/SK.mp4",
    args: ["-vf", "scale='min(1280,iw)':-2", "-c:v", "libx264", "-crf", "28", "-preset", "medium", "-an", "-movflags", "+faststart"],
  },
  {
    in: "public/video/Sneakcurenew.mp4",
    out: "public/video/Sneakcurenew.mp4",
    args: ["-vf", "scale='min(1280,iw)':-2", "-c:v", "libx264", "-crf", "28", "-preset", "medium", "-an", "-movflags", "+faststart"],
  },
  {
    in: "public/video/sneakhero.mp4",
    out: "public/video/sneakhero.mp4",
    args: ["-vf", "scale='min(1280,iw)':-2", "-c:v", "libx264", "-crf", "28", "-preset", "medium", "-an", "-movflags", "+faststart"],
  },
  {
    in: "public/video/fixing.mov",
    out: "public/video/forming.mp4",
    args: ["-vf", "scale='min(960,iw)':-2", "-c:v", "libx264", "-crf", "30", "-preset", "medium", "-an", "-movflags", "+faststart"],
  },
  {
    in: "public/video/forming.mov",
    out: "public/video/forming.mp4",
    args: ["-vf", "scale='min(960,iw)':-2", "-c:v", "libx264", "-crf", "30", "-preset", "medium", "-an", "-movflags", "+faststart"],
  },
  {
    in: "public/founder/founderreel.mp4",
    out: "public/founder/founderreel.mp4",
    args: ["-vf", "scale='min(720,iw)':-2", "-c:v", "libx264", "-crf", "28", "-preset", "medium", "-an", "-movflags", "+faststart"],
  },
  {
    in: "public/reel/reel-01.mp4",
    out: "public/reel/reel-01.mp4",
    args: ["-vf", "scale='min(720,iw)':-2", "-c:v", "libx264", "-crf", "28", "-preset", "medium", "-an", "-movflags", "+faststart"],
  },
  {
    in: "public/reel/reel-02.mp4",
    out: "public/reel/reel-02.mp4",
    args: ["-vf", "scale='min(720,iw)':-2", "-c:v", "libx264", "-crf", "28", "-preset", "medium", "-an", "-movflags", "+faststart"],
  },
  {
    in: "public/reel/reel-03.mp4",
    out: "public/reel/reel-03.mp4",
    args: ["-vf", "scale='min(720,iw)':-2", "-c:v", "libx264", "-crf", "28", "-preset", "medium", "-an", "-movflags", "+faststart"],
  },
  {
    in: "public/reel/reel-04.mp4",
    out: "public/reel/reel-04.mp4",
    args: ["-vf", "scale='min(720,iw)':-2", "-c:v", "libx264", "-crf", "28", "-preset", "medium", "-an", "-movflags", "+faststart"],
  },
];

function mb(n) {
  return (n / 1e6).toFixed(2);
}

function compress(job) {
  const input = path.resolve(job.in);
  if (!fs.existsSync(input)) {
    console.log(`skip missing ${job.in}`);
    return;
  }

  const before = fs.statSync(input).size;
  const tmp = `${job.out}.tmp.mp4`;
  const args = ["-y", "-i", input, ...job.args, tmp];
  console.log(`\n> ${job.in} → ${job.out}`);
  const result = spawnSync(FFMPEG, args, { stdio: "inherit" });
  if (result.status !== 0 || !fs.existsSync(tmp)) {
    console.error(`failed: ${job.in}`);
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    return;
  }

  const after = fs.statSync(tmp).size;
  if (after >= before * 0.95 && path.resolve(job.in) === path.resolve(job.out)) {
    console.log(`kept original (${mb(before)}MB, compressed was larger/similar)`);
    fs.unlinkSync(tmp);
    return;
  }

  fs.mkdirSync(path.dirname(job.out), { recursive: true });
  fs.renameSync(tmp, job.out);
  console.log(`✓ ${mb(before)}MB → ${mb(after)}MB`);

  // Keep herovideo.mp4 in sync with SK.mp4 (identical source)
  if (job.out === "public/video/SK.mp4") {
    fs.copyFileSync(job.out, "public/video/herovideo.mp4");
    console.log("✓ synced public/video/herovideo.mp4");
  }
}

for (const job of JOBS) compress(job);

console.log("\nDone.");
