# Live `056584e` verification · 28 November 2026

Pages run 46099720756 succeeded. A fresh Chromium/SwiftShader context served the exact `boot-B9lT_gMf.js` graph, entered gameplay without page errors, and reported world-wide Kikkou ink enabled. At 08:00 actual Tama had her pixel card at `[24.4, 0.06, -39.85]`, and all four actual gull pixel cards had visible flags above the east quay.

`live-check.json` records those assertions. Software rendering only; no physical-device claim. Root inspected the stills and could not see the animals. Source inspection then found the cause: the entire sprite card was tagged `userData.outline`, so the new Kikkou beauty pass hid it. **Object visibility is not rendered visibility.** Those stills are not included as proof of animal appearance. Local source now excludes only the material from IDs, preserving the actual picture and its own one-dot contour; its render-selection regression passes. Useful rendered confirmation is pending.

The earlier live `90430d9` review remains historical evidence. None of these deployed-source checks establishes that the unbuilt local repairs have shipped.
