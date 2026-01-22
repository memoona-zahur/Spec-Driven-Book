# Quickstart Guide: The Robotic Nervous System (ROS 2)

## Prerequisites
- Ubuntu 22.04 LTS (or similar Linux distribution)
- ROS 2 Humble Hawksbill installed
- Python 3.10+
- Node.js 18+ and npm for Docusaurus
- Git for version control

## Setup Instructions

### 1. Install ROS 2 Humble Hawksbill
```bash
# Add ROS 2 repository
sudo apt update && sudo apt install -y curl gnupg lsb-release
curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key | sudo gpg --dearmor -o /usr/share/keyrings/ros-archive-keyring.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] http://packages.ros.org/ros2/ubuntu $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/ros2.list > /dev/null

sudo apt update
sudo apt install -y ros-humble-desktop
sudo apt install -y python3-rosdep2
sudo rosdep init
rosdep update

# Source ROS 2 environment
source /opt/ros/humble/setup.bash
```

### 2. Setup Development Environment
```bash
# Create workspace
mkdir -p ~/ros2_ws/src
cd ~/ros2_ws

# Source ROS 2 environment (add to ~/.bashrc for persistence)
source /opt/ros/humble/setup.bash

# Install Python dependencies
pip3 install rclpy

# Install Docusaurus prerequisites
sudo apt install nodejs npm
```

### 3. Clone and Setup Documentation
```bash
# Clone the repository
git clone <repository-url>
cd <repository-name>

# Install Docusaurus dependencies
cd docs
npm install

# Build and start documentation server
npm start
```

### 4. Test ROS 2 Examples
```bash
# Navigate to examples
cd ~/ros2_ws/src/<project>/examples/ros2-architecture

# Run a basic example
python3 nodes-topics-services.py

# Verify ROS 2 is working
source /opt/ros/humble/setup.bash
ros2 topic list
```

## Running the Examples

### Chapter 1: Introduction to ROS 2 Architecture
```bash
cd examples/ros2-architecture
python3 nodes-topics-services.py
# This example demonstrates creating a publisher and subscriber node
```

### Chapter 2: Bridging AI Agents to Robots with rclpy
```bash
cd examples/ai-agent-bridge
python3 rclpy-ai-bridge.py
# This example shows how to connect an AI agent to ROS controllers
```

### Chapter 3: Modeling the Humanoid Body with URDF
```bash
# Launch URDF visualization in Gazebo
cd examples/urdf-modeling
# Use ROS 2 launch system to visualize the humanoid model
ros2 launch urdf_example.launch.py
```

## Building Documentation
```bash
cd docs
npm run build
# Output will be in the build/ directory, ready for deployment
```

## Verification Steps
1. Confirm ROS 2 environment is sourced: `printenv | grep ROS`
2. Check available topics: `ros2 topic list`
3. Verify Docusaurus server runs: `npm start` (should open browser at localhost:3000)
4. Test example code runs without errors
5. Confirm all documentation links work properly

## Troubleshooting
- If ROS 2 commands are not found: Ensure you've sourced the setup.bash file
- If Docusaurus fails to start: Check that Node.js and npm are properly installed
- If examples don't run: Verify all Python dependencies are installed
- For URDF visualization: Ensure Gazebo is properly installed and running