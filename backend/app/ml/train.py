from ultralytics import YOLO
from pathlib import Path
# 1. Load a pre-trained model (recommended for faster convergence)
# 'yolov8n.pt' is the nano model—small, fast, and good for a start.
model = YOLO('/content/drive/MyDrive/civic_issue_detector_v4/weights/best.pt')

# 2. Define the path to your dataset configuration file
data_yaml_path = Path(r'/content/archive/config.yaml')

# 3. Start training!
print(f"Starting training on data defined in: {data_yaml_path}")
results = model.train(
    data=data_yaml_path,  # Path to your custom data config file
    epochs=25,            # Number of training iterations (adjust as needed)
    imgsz=640,            # Input image size (standard YOLO size)
    batch=16,             # Batch size (adjust based on your GPU memor
    project='/content/drive/MyDrive',
    name='civic_issue_detector_v4',  # Name of the run for output folder
    save_period=1
)

print("Training complete. Results saved in runs/detect/civic_issue_detector")