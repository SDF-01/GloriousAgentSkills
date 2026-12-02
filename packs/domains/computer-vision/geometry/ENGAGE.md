# Geometry sub-pack

| Skill | Use when |
|---|---|
| `gas-cv-stereo` | Depth from a calibrated stereo pair |
| `gas-cv-multiview` | COLMAP poses and a sparse cloud from many photos |
| `gas-cv-camera-calibration` | Checkerboard or ChArUco intrinsics and reprojection error |
| `gas-cv-multicamera-sync` | Extrinsics between cameras and frame time alignment |
| `gas-cv-pnp-pose` | Object pose from `solvePnP` on a calibrated camera |
| `gas-cv-visual-odometry` | Frame-to-frame camera motion |
| `gas-cv-slam` | A map and loop closure, not odometry alone |
| `gas-cv-nerf-gaussian` | NeRF or Gaussian splatting from posed images |

Calibration primitives stay in `gas-cv-opencv`. Single-image depth and Open3D stay in `gas-cv-depth-pointcloud`.
