from flask import Flask, request, jsonify
from io import BytesIO
import base64
import numpy as np
from PIL import Image

# Matterport Mask R-CNN imports
import os
import sys
import time

# Expect the repo to be installed or added to PYTHONPATH externally
try:
    from mrcnn.config import Config
    from mrcnn import model as modellib
    from mrcnn import utils
except Exception as e:
    Config = object
    modellib = None
    utils = None

MODEL_PATH = os.environ.get(
    "MASK_RCNN_MODEL",
    "/Users/mdfarazali/Documents/Work/Plumtreewebsolutions/work/product_personalizer/pixel-palette-poc/mask_rcnn_coco.h5",
)

class InferenceConfig(Config):
    NAME = "coco_inference"
    NUM_CLASSES = 1 + 80  # COCO
    GPU_COUNT = 1
    IMAGES_PER_GPU = 1
    DETECTION_MIN_CONFIDENCE = 0.6

app = Flask(__name__)

model = None

def load_model():
    global model
    if modellib is None:
        return None
    if model is None:
        config = InferenceConfig()
        model = modellib.MaskRCNN(mode="inference", model_dir="/tmp", config=config)
        model.load_weights(MODEL_PATH, by_name=True)
    return model

COCO_CLASS_NAMES = [
    'BG', 'person', 'bicycle', 'car', 'motorcycle', 'airplane', 'bus', 'train', 'truck',
    'boat', 'traffic light', 'fire hydrant', 'stop sign', 'parking meter', 'bench', 'bird',
    'cat', 'dog', 'horse', 'sheep', 'cow', 'elephant', 'bear', 'zebra', 'giraffe', 'backpack',
    'umbrella', 'handbag', 'tie', 'suitcase', 'frisbee', 'skis', 'snowboard', 'sports ball',
    'kite', 'baseball bat', 'baseball glove', 'skateboard', 'surfboard', 'tennis racket', 'bottle',
    'wine glass', 'cup', 'fork', 'knife', 'spoon', 'bowl', 'banana', 'apple', 'sandwich', 'orange',
    'broccoli', 'carrot', 'hot dog', 'pizza', 'donut', 'cake', 'chair', 'couch', 'potted plant',
    'bed', 'dining table', 'toilet', 'tv', 'laptop', 'mouse', 'remote', 'keyboard', 'cell phone',
    'microwave', 'oven', 'toaster', 'sink', 'refrigerator', 'book', 'clock', 'vase', 'scissors',
    'teddy bear', 'hair drier', 'toothbrush'
]

def mask_to_bbox(mask: np.ndarray):
    ys, xs = np.where(mask)
    if len(xs) == 0 or len(ys) == 0:
        return None
    x1, x2 = xs.min(), xs.max()
    y1, y2 = ys.min(), ys.max()
    return x1, y1, x2 - x1, y2 - y1

def mug_zones_from_mask(mask, w, h):
    bbox = mask_to_bbox(mask)
    if not bbox:
        return []
    x, y, bw, bh = bbox
    # Split handle heuristically on rightmost 25% of bbox
    handle_x = x + int(bw * 0.7)
    zones = [
        {
            "name": "Mug Body",
            "type": "background",
            "position": {"x": (x / w) * 100, "y": (y / h) * 100, "width": (int(bw * 0.7) / w) * 100, "height": (bh / h) * 100},
            "customizable": True,
            "suggestedColors": ["#ffffff", "#000000", "#004b23", "#7e22ce"]
        },
        {
            "name": "Mug Handle",
            "type": "background",
            "position": {"x": (handle_x / w) * 100, "y": (y / h) * 100, "width": ((x + bw - handle_x) / w) * 100, "height": (bh / h) * 100},
            "customizable": True,
            "suggestedColors": ["#ffffff", "#000000"]
        },
        {
            "name": "Deloitte Logo",
            "type": "logo",
            "position": {"x": ((x + bw * 0.35) / w) * 100, "y": ((y + bh * 0.45) / h) * 100, "width": (bw * 0.3 / w) * 100, "height": (bh * 0.15 / h) * 100},
            "customizable": True,
            "suggestedColors": ["#ffffff", "#000000"]
        }
    ]
    return zones

def tshirt_like_zones_from_person(mask, w, h):
    bbox = mask_to_bbox(mask)
    if not bbox:
        return []
    x, y, bw, bh = bbox
    torso_y = y + int(bh * 0.2)
    torso_h = int(bh * 0.5)
    torso_x = x + int(bw * 0.2)
    torso_w = int(bw * 0.6)
    zones = [
        {
            "name": "Polo Shirt Body",
            "type": "background",
            "position": {"x": (torso_x / w) * 100, "y": (torso_y / h) * 100, "width": (torso_w / w) * 100, "height": (torso_h / h) * 100},
            "customizable": True,
            "suggestedColors": ["#84cc16", "#0ea5e9", "#ef4444", "#000000", "#ffffff"]
        },
        {
            "name": "Embroidered Logo",
            "type": "logo",
            "position": {"x": ((torso_x + torso_w*0.75) / w) * 100, "y": ((torso_y + torso_h*0.15) / h) * 100, "width": (torso_w * 0.12 / w) * 100, "height": (torso_h * 0.12 / h) * 100},
            "customizable": True,
            "suggestedColors": ["#000000", "#ffffff", "#ef4444"]
        },
        {
            "name": "Buttons",
            "type": "background",
            "position": {"x": ((torso_x + torso_w*0.48) / w) * 100, "y": ((torso_y + torso_h*0.05) / h) * 100, "width": (torso_w * 0.04 / w) * 100, "height": (torso_h * 0.7 / h) * 100},
            "customizable": True,
            "suggestedColors": ["#000000", "#ffffff"]
        },
        {
            "name": "Neck Tag Label",
            "type": "text",
            "position": {"x": ((torso_x + torso_w*0.25) / w) * 100, "y": ((torso_y - torso_h*0.15) / h) * 100, "width": (torso_w * 0.2 / w) * 100, "height": (torso_h * 0.15 / h) * 100},
            "customizable": False
        }
    ]
    return zones

@app.route('/detect-zones', methods=['POST'])
def detect_zones():
    data = request.get_json(force=True)
    img_b64 = data.get('image_base64')
    if not img_b64:
        return jsonify({"error": "image_base64 required"}), 400
    try:
        image = Image.open(BytesIO(base64.b64decode(img_b64))).convert('RGB')
    except Exception:
        return jsonify({"error": "invalid image"}), 400

    w, h = image.size

    if modellib is None:
        # If Mask R-CNN is unavailable, return empty
        return jsonify({"zones": []})

    mdl = load_model()
    arr = np.array(image)
    results = mdl.detect([arr], verbose=0)
    r = results[0]
    zones = []

    for i, cls_id in enumerate(r['class_ids']):
        class_name = COCO_CLASS_NAMES[cls_id] if cls_id < len(COCO_CLASS_NAMES) else str(cls_id)
        mask = r['masks'][:, :, i]
        if class_name in ['cup', 'wine glass']:
            zones = mug_zones_from_mask(mask, w, h)
            break
        if class_name == 'person':
            zones = tshirt_like_zones_from_person(mask, w, h)
            # Don't break; prefer a mug if present, otherwise use person

    return jsonify({"zones": zones})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001)

