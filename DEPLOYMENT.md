# 🚀 Deployment & Architecture Strategy

This document outlines the recommended deployment paths for **Orbital Architect**, ranging from a simple static demo to a full-stack application.

## 🌐 Frontend Deployment

Since this is a client-side **Vite + React** application, we should prioritize **Edge Delivery** (CDNs) over traditional servers.

### 1. Vercel (Recommended 🏆)
*   **Why**: Built by the creators of Next.js but fully optimized for Vite. It offers the fastest global Edge Network, ensuring large 3D assets load instantly anywhere in the world.
*   **Workflow**: Connect GitHub Repo -> Auto-detect Vite -> Deploy.
*   **Pros**: Zero config, instant rollbacks, preview deployments for every PR.

### 2. Netlify
*   **Why**: The pioneer of the "JAMstack". Extremely reliable and easy to use.
*   **Pros**: Great "Drag & Drop" support if avoiding Git. Solid free tier.

### 3. GitHub Pages
*   **Why**: Completely free and lives right next to your code.
*   **Pros**: No external accounts needed.
*   **Cons**: Slightly more manual config (needs a `base` path in `vite.config.js`).

---

## 💾 Backend Options (If Needed)

If we decide to add features like **"Save Galaxy"**, **"Share Creation"**, or **"Multiplayer"**, we need a backend.

### 1. Supabase (Recommended 🏆)
*   **Type**: Backend-as-a-Service (BaaS) built on **PostgreSQL**.
*   **Why**:
    *   **Relational Data**: Perfect for structured data like User Profiles, Galaxy Layouts, and High Scores.
    *   **No Vendor Lock-in**: It's open source. You can export your data easily.
    *   **Developer Experience**: Incredible TypeScript support. It feels native to the modern React ecosystem.
*   **Best For**: Saving/Loading scenes, User Auth, Leaderboards.

### 2. Firebase
*   **Type**: NoSQL Document Store (JSON).
*   **Why**: The legacy king of BaaS.
*   **Pros**: Unmatched for mobile push notifications and simple realtime syncing.
*   **Cons**:
    *   **NoSQL Mismatch**: Storing structured 3D data (thousands of particle coordinates) in a JSON document tree is inefficient compared to SQL tables.
    *   **Vendor Lock-in**: Proprietary technology makes it hard to migrate your data or host it yourself later.
    *   **Query Limitations**: Complex queries (e.g., "Find galaxies with > 10 stars created last week") are difficult and often require expensive workarounds in Firestore.
*   **Verdict**: Great for chat apps, but **not recommended** for Orbital Architect.

### 3. Fly.io + Docker
*   **Type**: "Real" Server Hosting.
*   **Why**: If we need **True Real-time Multiplayer** (WebSockets).
*   **Pros**: Runs persistent Node.js/Go servers close to the user.
*   **Best For**: Multiplayer games where you need to see other cursors/particles moving in real-time.

---

## 🎯 Final Recommendation

**Phase 1 (Current)**: Deploy Frontend to **Vercel**.
**Phase 2 (Persistence)**: Add **Supabase** for saving galaxies.
**Phase 3 (Multiplayer)**: Spin up a WebSocket server on **Fly.io**.
