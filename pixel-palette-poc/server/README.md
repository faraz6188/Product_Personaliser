# Local Mask R-CNN Detector

This lightweight Flask server loads the Matterport Mask R-CNN COCO weights and returns coarse "zones" for mugs and shirts from an uploaded image.

Quick start:

1. Python 3.9+ virtualenv recommended.
2. Install deps (Matterport implementation requires TF1.x):
   - pip install "tensorflow==1.15.5" "numpy<2" flask Pillow
   - pip install "git+https://github.com/matterport/Mask_RCNN.git"
3. Ensure your weights file exists at:
   - /Users/mdfarazali/Documents/Work/Plumtreewebsolutions/work/product_personalizer/pixel-palette-poc/mask_rcnn_coco.h5
   or export env MASK_RCNN_MODEL to your path.
4. Run the server:
   - python app.py

Then, in the UI, go to AI Zone Detection and click "Analyze". The app calls http://localhost:5001/detect-zones.

Notes:
- COCO does not have a dedicated T-shirt class; we approximate a shirt torso from the person mask.
- Mug zones are split heuristically into body/handle and a central logo strip.
