import os

import numpy as np
import onnxruntime as ort
from PIL import Image


CLASS_NAMES = {
    0: "Damaged Road issues",
    1: "Pothole Issues",
    2: "Illegal Parking Issues",
    3: "Broken_StreetLights",
    4: "Fallen trees",
    5: "Littering/Garbage on Public Places",
    6: "Vandalism Issues",
    7: "Water Logging",
    8: "Unknown_Class_8",
    9: "Damaged Electric wires and poles",
}

ISSUE_TEMPLATES = {
    "Damaged Road issues": {
        "title": "Damaged Road",
        "description": "The road surface appears damaged or cracked, causing inconvenience and potential safety hazards for commuters.",
        "category": "Damaged Road Issues",
    },
    "Pothole Issues": {
        "title": "Pothole on Road",
        "description": "A visible pothole is detected on the road, posing risk to vehicles and pedestrians. Needs immediate repair.",
        "category": "Pothole issues",
    },
    "Illegal Parking Issues": {
        "title": "Illegal Parking",
        "description": "Vehicles are parked illegally, obstructing traffic flow or pedestrian walkways. Enforcement required.",
        "category": "Illegal Parking Issues",
    },
    "Broken_StreetLights": {
        "title": "Broken Street Light",
        "description": "A streetlight in the area is broken or not functioning, leading to dark spots and reduced safety at night.",
        "category": "Broken Street Lights",
    },
    "Fallen trees": {
        "title": "Fallen Tree",
        "description": "A fallen tree is blocking the road or public pathway, requiring municipal clearance.",
        "category": "Fallen trees",
    },
    "Littering/Garbage on Public Places": {
        "title": "Garbage on Public Place",
        "description": "Litter or uncollected garbage detected in public space. Needs cleaning and waste management attention.",
        "category": "Littering/Garbage on Public Places",
    },
    "Vandalism Issues": {
        "title": "Vandalism",
        "description": "Public property appears vandalized with graffiti, damage, or destruction. Needs restoration and monitoring.",
        "category": "Vandalism Issues",
    },
    "Water Logging": {
        "title": "Water Logging",
        "description": "Water accumulation detected on road or public area, potentially due to poor drainage or rainwater overflow.",
        "category": "Water Logging",
    },
    "Damaged Electric wires and poles": {
        "title": "Damaged Electric Wires",
        "description": "Exposed or fallen electrical wires/poles pose safety hazards and require immediate attention from authorities.",
        "category": "Damaged Electric wires and poles",
    },
}

_IMAGE_SIZE = 640
_CONFIDENCE_THRESHOLD = 0.4
_session = None


def _get_session():
    global _session
    if _session is None:
        base_dir = os.path.dirname(__file__)
        model_path = os.path.join(
            base_dir,
            "civic_issue_detector_v36",
            "weights",
            "best.onnx",
        )
        if not os.path.isfile(model_path):
            raise FileNotFoundError("ONNX model file not found: " + model_path)

        _session = ort.InferenceSession(
            model_path,
            providers=["CPUExecutionProvider"],
        )
    return _session


def _preprocess_image(image_path):
    image = Image.open(image_path).convert("RGB")
    original_width, original_height = image.size

    scale = min(
        _IMAGE_SIZE / original_width,
        _IMAGE_SIZE / original_height,
    )
    resized_width = round(original_width * scale)
    resized_height = round(original_height * scale)

    image = image.resize(
        (resized_width, resized_height),
        Image.Resampling.BILINEAR,
    )

    pad_width = _IMAGE_SIZE - resized_width
    pad_height = _IMAGE_SIZE - resized_height
    left = round(pad_width / 2 - 0.1)
    top = round(pad_height / 2 - 0.1)

    canvas = Image.new("RGB", (_IMAGE_SIZE, _IMAGE_SIZE), (114, 114, 114))
    canvas.paste(image, (left, top))

    input_array = np.asarray(canvas, dtype=np.float32) / 255.0
    input_array = np.transpose(input_array, (2, 0, 1))[None, ...]

    return input_array, scale, left, top, original_width, original_height


def analyze_issue_image(image_path):
    session = _get_session()
    input_array, scale, pad_left, pad_top, original_width, original_height = (
        _preprocess_image(image_path)
    )

    input_name = session.get_inputs()[0].name
    outputs = session.run(None, {input_name: input_array})
    detections = np.asarray(outputs[0])

    if detections.ndim == 3:
        detections = detections[0]

    class_conf = {}

    for detection in detections:
        if len(detection) < 6 or not np.isfinite(detection).all():
            continue

        confidence = float(detection[4])
        class_id = int(detection[5])

        if confidence < _CONFIDENCE_THRESHOLD:
            continue

        class_name = CLASS_NAMES.get(class_id)
        # Class 8 is an unlabelled training class; don't expose it as a civic category.
        if class_name not in ISSUE_TEMPLATES:
            continue

        class_conf.setdefault(class_name, []).append(confidence)

    average_confidence = {
        name: sum(scores) / len(scores)
        for name, scores in class_conf.items()
    }
    overall_confidence = (
        sum(average_confidence.values()) / len(average_confidence)
        if average_confidence
        else 0.0
    )

    final_draft = {
        "title": "",
        "description": "",
        "category": [],
        "ml_confidence": overall_confidence,
    }

    detected_classes = list(average_confidence.keys())
    for index, class_name in enumerate(detected_classes):
        template = ISSUE_TEMPLATES[class_name]
        separator = "," if index < len(detected_classes) - 1 else ""
        final_draft["title"] += template["title"] + separator
        final_draft["description"] += template["description"] + (
            " " if index < len(detected_classes) - 1 else ""
        )
        final_draft["category"].append(template["category"])

    return final_draft
