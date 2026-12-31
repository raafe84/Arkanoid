# Arkanoid — identifier check (2026-12-31)

Project-local candidates: `PackageID = 0x000000F5`, `PartNumber = 49008401AA`.

- SPAppstore-Repo `main` (60c26d1) and `beta` (2c1f4af): candidate absent from the indices and package filenames. Checked 78 ZIP manifests across both branches (including repeated versions); no matching ID or part number. Also checked eight VBF files for literal candidate values (ASCII and UTF-16LE); compressed VBF contents were not fully decoded.
- SPAppstore SampleRepo (8b5c5b1), SPAppstore app.conf (337b9fc), OpenIHU SDK samples (26c9a58): no candidate collision in their declared IDs. Homebrew is `0x000000C1`, Klocki uses `0x000000F4` / `99780432AA`.
- Public exact-value searches returned no relevant match for the candidate values.
- SPAppstore documentation recommends small IDs in 0x50–0xFF based on practical startup tests. The part number also follows OpenIHU's suggested `49xxxxxxAA` form.

References:
- https://github.com/aaayd/SPAppstore-Repo/blob/main/spappstore.json
- https://github.com/aaayd/SPAppstore-Repo/blob/beta/spappstore.json
- https://github.com/aaayd/SPAppstore/blob/main/docs/the-unit.md#packageid--pick-small-never-change
- https://github.com/x119/OpenIHU/blob/main/sdk/docs/qt-apps.md#manifestfileini

**Limitations:** no comprehensive registry of all Volvo and private apps was available; no formal community allocation or actual IHU inventory was obtained. Candidate is not cleared for vehicle installation. The existing fail-closed parked-state mechanism remains unchanged; no public installable release is produced here. Verify the unit's app inventory and coordinate with the community before release/install.
