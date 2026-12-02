# 3D and robotics perception

Image detection, monocular depth, and solvePnP stay where they are. Nothing here commands a motor or a vehicle.

| Skill | Use when |
|---|---|
| `gas-cv-lidar` | 3D boxes in a point cloud |
| `gas-cv-lidar-fusion` | Points and a calibrated camera together |
| `gas-cv-tracking-3d` | Ids on 3D boxes |
| `gas-cv-object-pose` | 6DoF from a mesh or a learned model |
| `gas-cv-bev` | A ground grid in metres |
| `gas-cv-grasp` | A gripper pose, not a robot command |
| `gas-cv-depth-sensors` | RealSense or ZED |
| `gas-cv-sim-to-real` | A sim-trained model scored on real val |

Known correspondences stay in `gas-cv-pnp-pose`. Generating sim images stays in `gas-cv-sim-data`.
