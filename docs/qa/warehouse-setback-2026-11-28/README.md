# Harbour Warehouse setback review · 28 November 2026

The unchanged generated reports and PNGs here compare the published warehouse at (−13.6, −41.4) with the local placement at (−15.2, −41.0). The building moves 1.6 m west and 0.4 m inland without changing its dimensions. The authored implementation and physical measurements are in [the task brief](../../../briefs/WAREHOUSE-RAMP-SETBACK-2026-11-28.md).

The lead inspected the matching desktop overviews, all three local desktop views (overview, ramp level and apron) and the local 390 × 844 phone overview. The approach between ramp and warehouse is visibly wider. The local entry approach reports a valid quay route and no static obstruction. **This candidate is rejected:** independent review identified two active signs from `old-town.js` left at the old position. The big 港倉庫 fascia visibly floats in the ramp-level view. The module-only regression missed those full-World fittings; a correction and fresh local views are required.

The first run's two local cases passed with zero console/page/request errors and stable source. Its live-before case failed at navigation with `ERR_CERT_AUTHORITY_INVALID`; that report remains unchanged and its overall result is **false**. The live-only retry outside the sandbox network bridge passed with TLS verification enabled, the expected published `boot-B9lT_gMf.js`, zero errors and stable local source. Both reports record the same canonical authored source hash `f2fa5aae7b9cf8e419c96cecfa4aeec142841fe84858e0936bed3b3dbb010a00`.

These are posed, frozen actual-World views using software Chromium/SwiftShader and current Kikkou ink. They establish static placement and visibility, not unpaused ferry walking, the final runtime build, physical-device performance or complete release acceptance. The phone camera's audit `blocked` flag is retained; its screenshot is still a useful high overview, not proof of ordinary camera collision behavior. The two ferry poses differ slightly with their real harbour motion, as recorded. Raw renderer counters accumulate across audit draws and are not per-frame budgets.

- [Published overview](live-before-retry/live-before/overview.png)
- [Local overview](source-after-and-tls-failure/source-after/overview.png)
- [Local ramp-level view](source-after-and-tls-failure/source-after/ramp-level.png)
- [Local apron view](source-after-and-tls-failure/source-after/apron.png)
- [Local phone overview](source-after-and-tls-failure/source-after-mobile/overview.png)

The exact first harness and the modified live-only retry harness are copied beside their raw reports. No publication occurred during this pass.

## Corrected local candidate

`corrected-source-after/` preserves the fresh local-only rerender after both old-town signs were translated and given physical mountings. Both desktop and phone cases pass with zero recorded errors and unchanged source identities. Their setup records the actual signs and mounts and verifies the signs against the shared placement contract. Root inspected all four new views: overview, ramp-level, apron and phone. The fascia is now over its canopy with brackets meeting its rear; the co-op enamel sits on the warehouse wall with studs. The earlier candidate above remains rejected and is retained to explain what the independent review caught.

The strengthened full-World warehouse regression passes **7/7**. It independently includes active old-town dressing, checks both sign placements, dimensions and facing, and ray-checks the real mounting geometry against panel and wall. The static review's motion, camera and hardware limits above still apply.

- [Corrected overview](corrected-source-after/source-after/overview.png)
- [Corrected ramp-level view](corrected-source-after/source-after/ramp-level.png)
- [Corrected apron view](corrected-source-after/source-after/apron.png)
- [Corrected phone view](corrected-source-after/source-after-mobile/overview.png)
