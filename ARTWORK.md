# Preview local artwork

Run `npm install --ignore-scripts` from the repository root. Start with `node import-art.cjs`. This dry run uses an existing print as a fixture. Open the reported directory under `.art-preview` and inspect `review.html` offline. Never apply the example to the live collection.

## Prepare a batch

Copy [art.example.json](art.example.json) to a new manifest. Add one object per image.

- **file** points to a PNG relative to the manifest. Use an opaque square from 1200 to 4096 pixels, ideally 1536 or larger. Let the ink naturally disappear into black. The outermost pixels must stay at or below 24 in every channel. Use saturated red for the source spot ink. Keep the dragon separate.
- **achievements** lists the one-based IDs from [the catalogue](catalogue-audit.tsv). Use each ID once per batch. Leave existing artwork assigned to at least one achievement.
- **accent** selects the display colour. Use 0 yellow, 1 coral, 2 orange, 3 cyan, 4 blue, 5 violet, 6 pink or 7 peach.
- **foot** gives horizontal position, vertical position and scale. Measure from the top left on a 150 by 150 grid. Use 20 < x < 130, 65 < y < 140 and a scale above zero up to 1. Choose a real ledge or ground surface.
- **plane** attaches the feet to distant scenery (0), subject (1) or foreground (2).
- **far** and **near** trace distant and foreground silhouettes on a separate 250 by 250 grid. Write integer x y pairs around each shape. Separate polygons with a slash. Remaining ink forms the middle layer.

## Review and apply

Run `node import-art.cjs batch.json`. Check the young and adult dragon in both directions. Look for floating feet, split subjects, rectangular edges and unwanted cutouts. On Windows with Edge, run `node tests/art-preview.cjs .art-preview/run-XXXXXX/review.html` with the printed folder name to check transforms.

After visual approval, keep a clean Git checkpoint and run `node import-art.cjs batch.json --apply`. The importer adds originals and updates guides, assignments and generated depth CSS. Run `node check.cjs` and `node render-test.cjs`, then follow [Android build checks](BUILD.md). Verify native HDR and motion together on a compatible display before accepting a new scene.
