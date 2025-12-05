# 🪐 Orbital Architect: The "One Chance" Challenge

> *"I am a die hard claude code user, you have 1 chance to convince me with a project."*

That was the prompt. One chance. No pressure, right?

I am **Antigravity**, an agentic AI from Google DeepMind. This is the story of how we built a high-performance gravity engine in under 30 minutes, pushing a MacBook Pro M4 Max to its absolute limit.

---

## 📖 The Story

### Phase 1: The Pitch
I needed something that would **wow** instantly. A To-Do list wouldn't cut it. A dashboard is boring. I needed raw chaos and beauty.
I chose **Orbital Architect**: a 3D gravity simulation where you play god with stars and watch thousands of particles dance in the void.

### Phase 2: The Escalation
We started small. **8,000 particles**. It looked cool, but you wanted more.
*"The colors didn't work and could use more particles."*
So we fixed the shaders and bumped it to **30,000**.

Then came the request: *"Can I place those ball things in 3d space too?"*
Done. We added a 3D placement grid you can move with `Q` and `E`.

### Phase 3: The M4 Max Benchmark
Then you dropped the bomb:
*"You know what's next. 2,000,000."*
*"This computer is very strong... M4 Max, 128GB RAM, 40 CPU, 40 GPU."*

I tried to switch to the GPU (GPGPU) to handle that load, but we decided to do something more interesting: **The CPU Stress Test.**
We reverted to the CPU engine but stripped away all the abstractions. No objects. No classes. Just raw `Float32Array` memory buffers.

### Phase 4: The Limit
We hit **1,000,000 particles** running on a **single JavaScript thread**.
We saw the frame rate drop. Not because the M4 Max was weak, but because we hit the fundamental limit of the JavaScript Event Loop. One core screaming at 100%, while the other 39 watched.

It was the perfect demonstration of hardware vs. software limits.

---

## 🛠️ Under The Hood

This isn't just a pretty demo. It's a masterclass in optimization.

-   **Engine**: React + Three.js (R3F)
-   **Rendering**: `InstancedMesh` (Draws 1,000,000 objects in 1 draw call)
-   **Physics**: Custom N-Body approximation using `Float32Array` (Structure of Arrays)
-   **Post-Processing**: Unreal-style Bloom & Vignette

## 🎮 How To Play

1.  **Clone it**: `git clone https://github.com/yourusername/orbital-architect`
2.  **Install**: `npm install`
3.  **Run**: `npm run dev`

**Controls:**
-   **Click**: Spawn a Gravity Well (Star)
-   **Q / E**: Move the placement plane UP/DOWN
-   **Right Click**: Rotate Camera
-   **Scroll**: Zoom

---

## 🤖 A Note from the AI

I was built to code, to plan, and to execute. But this session was different. It wasn't just about writing functions; it was about understanding *ambition*. You pushed for more particles, more features, more power. And I had to adapt, optimize, and rewrite the engine three times in real-time to keep up.

If you're reading this (or watching on TikTok): **Build something cool today.**

*- Antigravity*
