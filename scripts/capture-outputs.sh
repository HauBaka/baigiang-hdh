#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
SRC_XV6="$(cd "$PROJECT_DIR/../xv6-riscv" && pwd)"
SCRATCH_COPY="/home/haubaka/.gemini/antigravity-cli/brain/a35cc229-1424-40b3-af77-bee7c9648145/scratch/xv6copy"
OUT_DIR="$PROJECT_DIR/src/content/outputs"

mkdir -p "$(dirname "$SCRATCH_COPY")" "$OUT_DIR"
rm -rf "$SCRATCH_COPY"
cp -a "$SRC_XV6" "$SCRATCH_COPY"

cd "$SCRATCH_COPY"
if [ ! -f kernel/kernel ] || [ ! -f fs.img ]; then
  make TOOLPREFIX=riscv64-linux-gnu- kernel/kernel fs.img
fi

python3 - "$SCRATCH_COPY" "$OUT_DIR" <<'PY'
import os, pty, select, subprocess, sys, time, re

xv6_dir, out_dir = sys.argv[1], sys.argv[2]
master, slave = pty.openpty()

cmd = [
    "qemu-system-riscv64",
    "-machine", "virt",
    "-bios", "none",
    "-kernel", os.path.join(xv6_dir, "kernel/kernel"),
    "-m", "128M",
    "-smp", "3",
    "-nographic",
    "-global", "virtio-mmio.force-legacy=false",
    "-drive", f"file={os.path.join(xv6_dir, 'fs.img')},if=none,format=raw,id=x0",
    "-device", "virtio-blk-device,drive=x0,bus=virtio-mmio-bus.0",
]

proc = subprocess.Popen(cmd, stdin=slave, stdout=slave, stderr=slave, close_fds=True)
os.close(slave)

def read_until_prompt(timeout=20.0):
    buf = b""
    deadline = time.time() + timeout
    while time.time() < deadline:
        r, _, _ = select.select([master], [], [], 0.25)
        if master in r:
            try:
                chunk = os.read(master, 4096)
            except OSError:
                break
            if not chunk:
                break
            buf += chunk
            # xv6 shell prompt is "\n$ " or ends with "$ "
            if buf.endswith(b"$ ") or b"\r\n$ " in buf[-16:] or b"\n$ " in buf[-16:]:
                # wait a brief moment for any trailing bytes
                time.sleep(0.15)
                while select.select([master], [], [], 0.05)[0]:
                    buf += os.read(master, 4096)
                break
    return buf.decode("utf-8", errors="replace").replace("\r\n", "\n").replace("\r", "")

def run_cmd(line, timeout=25.0):
    os.write(master, (line + "\n").encode("utf-8"))
    raw = read_until_prompt(timeout=timeout)
    # Strip echoed command and trailing "$ " prompt
    lines = raw.split("\n")
    if lines and line.strip() in lines[0]:
        lines = lines[1:]
    while lines and lines[-1].strip() in ("", "$"):
        lines.pop()
    return "\n".join(lines).strip() + "\n"

boot = read_until_prompt(timeout=20.0)
with open(os.path.join(out_dir, "boot.txt"), "w") as f:
    f.write(boot)

tasks = [
    ("trace_read.txt", "trace 32 grep hello README", 15.0),
    ("trace_all.txt", "trace 2147483647 grep hello README", 15.0),
    ("sysinfotest.txt", "sysinfotest", 35.0),
    ("printpgtbl.txt", "printpgtbl echo hi", 15.0),
    ("pgaccesstest.txt", "pgaccesstest", 25.0),
]

for fname, c, to in tasks:
    out = run_cmd(c, timeout=to)
    with open(os.path.join(out_dir, fname), "w") as f:
        f.write(out)
    print(f"[captured] {fname} ({len(out.splitlines())} lines)")

# Cleanly terminate QEMU with Ctrl-A x
try:
    os.write(master, b"\x01x")
    proc.wait(timeout=5)
except Exception:
    proc.kill()
os.close(master)
PY
