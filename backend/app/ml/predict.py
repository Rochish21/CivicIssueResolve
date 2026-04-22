from ultralytics import YOLO
import os

def analyze_issue_image(image_path):
    issue_templates = {
        'Damaged Road issues': {
            "title": "Damaged Road",
            "description": "The road surface appears damaged or cracked, causing inconvenience and potential safety hazards for commuters.",
            "category": "Damaged Road Issues"
        },
        'Pothole Issues': {
            "title": "Pothole on Road",
            "description": "A visible pothole is detected on the road, posing risk to vehicles and pedestrians. Needs immediate repair.",
            "category": "Pothole issues"
        },
        'Illegal Parking Issues': {
            "title": "Illegal Parking",
            "description": "Vehicles are parked illegally, obstructing traffic flow or pedestrian walkways. Enforcement required.",
            "category": "Illegal Parking Issues"
        },
        'Broken_StreetLights': {
            "title": "Broken Street Light",
            "description": "A streetlight in the area is broken or not functioning, leading to dark spots and reduced safety at night.",
            "category": "Broken Street Lights"
        },
        'Fallen trees': {
            "title": "Fallen Tree",
            "description": "A fallen tree is blocking the road or public pathway, requiring municipal clearance.",
            "category": "Fallen trees"
        },
        'Littering/Garbage on Public Places': {
            "title": "Garbage on Public Place",
            "description": "Litter or uncollected garbage detected in public space. Needs cleaning and waste management attention.",
            "category": "Littering/Garbage on Public Places"
        },
        'Vandalism Issues': {
            "title": "Vandalism",
            "description": "Public property appears vandalized with graffiti, damage, or destruction. Needs restoration and monitoring.",
            "category": "Vandalism Issues"
        },
        'Water Logging': {
            "title": "Water Logging",
            "description": "Water accumulation detected on road or public area, potentially due to poor drainage or rainwater overflow.",
            "category": "Water Logging"
        },
        'Damaged Electric wires and poles': {
            "title": "Damaged Electric Wires",
            "description": "Exposed or fallen electrical wires/poles pose safety hazards and require immediate attention from authorities.",
            "category": "Damaged Electric wires and poles"
        }
    }

    base_dir = os.path.dirname(__file__)
    model_path = os.path.join(base_dir, "civic_issue_detector_v36", "weights", "best.pt")

    model = YOLO(model_path)
    results = model.predict(source=image_path, conf=0.4, save=False)

    class_conf = {}  

    for r in results:
        if r.boxes is not None and len(r.boxes) > 0:
            for box in r.boxes:
                cls_id = int(box.cls)
                conf = float(box.conf)
                cls_name = r.names[cls_id]
                class_conf.setdefault(cls_name, []).append(conf)

    avg_conf = {cls: sum(confs) / len(confs) for cls, confs in class_conf.items()}
    overall_conf = sum(avg_conf.values()) / len(avg_conf) if avg_conf else 0.0
    classes = list(avg_conf.keys())

    final_draft = {
        'title': '',
        'description': '',
        'category': [],
        'ml_confidence': overall_conf 
    }

    for i, cls_name in enumerate(classes):
        tpl = issue_templates[cls_name]
        final_draft["title"] += tpl["title"] + (',' if i < len(classes) - 1 else '')
        final_draft["description"] += tpl["description"] + (' ' if i < len(classes) - 1 else '')
        final_draft["category"].append(tpl["category"])

    print(final_draft)
    return final_draft
