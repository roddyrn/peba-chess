# Royal Battle — candidate assets

The five uploaded models are inspected automatically by `npm run audit:models` (also part of prebuild). The report is saved to model-audit/report.json and uploaded by CI as character-model-audit. It records GLB integrity, geometry, skins, animations, materials, texture references, metadata and SHA-256. Embedded metadata is not proof of license.

| File | Role | Source / license |
|---|---|---|
| royal_queen.glb | Queen | Unverified |
| royal_rook.glb | Rook | Unverified |
| royal_bishop.glb | Bishop | Unverified |
| royal_pawn.glb | Pawn | Unverified |
| bishop_mitre.glb | Bishop accessory | Unverified |

Do not publish these candidates to Pages or register them as combat actors until source URL, author, license and attribution obligations are recorded for each actual file. Existing knight and king credits remain in the build. Candidate GLBs are already in repository history; this gate prevents additional deployment, not prior repository exposure.

Character Studio exposes technical inventory without publishing candidate binaries; use the original local GLB file to preview a candidate. The mitre can be positioned manually for evaluation, not yet attached to a head bone.

Prior selection discussions mentioned multiple alternatives per filename, including CC0 female knight options and CC BY medieval characters. They do not identify the exact uploaded binaries reliably. The 0.6.0 session import verifies SHA-256 against the audited original and does not publish or upload the file. This is not license verification.

0.6.3: the game reads existing public repository candidate files directly by immutable commit URL for owner-directed homologation, validates byte count and SHA-256, and does not copy the binaries into Pages. This is not license verification or a grant of redistribution rights. Before public release, record exact provenance and license or replace candidates. Local import remains optional.
