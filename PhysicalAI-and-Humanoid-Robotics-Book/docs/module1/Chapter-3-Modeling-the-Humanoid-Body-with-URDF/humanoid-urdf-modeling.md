# Modeling the Humanoid Body with URDF

This chapter covers the Unified Robot Description Format (URDF), which is used to model humanoid robots in ROS. You'll learn about the purpose of URDF in humanoid robotics, the concepts of links and joints, coordinate frames, and how to load and visualize humanoid models in ROS tools.

## Learning Objectives

By the end of this chapter, you will be able to:
- Explain the purpose of URDF in humanoid robotics
- Define links and joints in a humanoid robot model
- Understand coordinate frames and their relationships
- Load and visualize humanoid robot models using ROS tools
- Create basic URDF models for humanoid robots

## What is URDF?

URDF (Unified Robot Description Format) is an XML-based format used in ROS to describe robot models. It defines the physical and visual properties of a robot, including its structure, joints, and other properties needed for simulation and visualization.

### Key Components of URDF

- **Links**: Rigid bodies that make up the robot structure
- **Joints**: Connections between links that define how they can move relative to each other
- **Materials**: Visual appearance properties
- **Inertial properties**: Mass, center of mass, and inertia tensor for physics simulation

## Links in URDF

Links represent the rigid parts of a robot. Each link has:
- A unique name
- Visual properties (shape, color, mesh)
- Collision properties (shape for collision detection)
- Inertial properties (mass, center of mass, inertia)

### Link Definition Example

```xml
<link name="base_link">
  <visual>
    <geometry>
      <cylinder radius="0.2" length="0.6"/>
    </geometry>
    <material name="blue">
      <color rgba="0 0 .8 1"/>
    </material>
  </visual>
  <collision>
    <geometry>
      <cylinder radius="0.2" length="0.6"/>
    </geometry>
  </collision>
  <inertial>
    <mass value="10"/>
    <origin xyz="0 0 0"/>
    <inertia ixx="1.0" ixy="0.0" ixz="0.0" iyy="1.0" iyz="0.0" izz="1.0"/>
  </inertial>
</link>
```

## Joints in URDF

Joints define how links connect and move relative to each other. Common joint types include:
- **Fixed**: No movement between links
- **Revolute**: Rotational movement around a single axis
- **Continuous**: Like revolute but unlimited rotation
- **Prismatic**: Linear sliding movement
- **Floating**: 6 degrees of freedom
- **Planar**: Movement on a plane

### Joint Definition Example

```xml
<joint name="base_to_wheel" type="continuous">
  <parent link="base_link"/>
  <child link="wheel_link"/>
  <origin xyz="0.1 -0.2 0" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
</joint>
```

## Coordinate Frames in URDF

Each link has its own coordinate frame, with the origin at the link's center. The transformations between frames are defined by the joints. Understanding coordinate frames is crucial for:
- Robot localization and mapping
- Path planning and navigation
- Sensor data interpretation
- Robot control

## A Simple Humanoid URDF Model

Here's an example of a very basic humanoid model with a torso, head, and limbs:

```xml
<?xml version="1.0"?>
<robot name="simple_humanoid">
  <!-- Torso -->
  <link name="torso">
    <visual>
      <geometry>
        <box size="0.3 0.2 0.5"/>
      </geometry>
      <material name="grey">
        <color rgba="0.5 0.5 0.5 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.3 0.2 0.5"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="10"/>
      <origin xyz="0 0 0"/>
      <inertia ixx="1.0" ixy="0.0" ixz="0.0" iyy="1.0" iyz="0.0" izz="1.0"/>
    </inertial>
  </link>

  <!-- Head -->
  <link name="head">
    <visual>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
      <material name="skin">
        <color rgba="1 0.8 0.6 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="2"/>
      <origin xyz="0 0 0"/>
      <inertia ixx="0.04" ixy="0.0" ixz="0.0" iyy="0.04" iyz="0.0" izz="0.04"/>
    </inertial>
  </link>

  <!-- Joint connecting torso and head -->
  <joint name="neck_joint" type="revolute">
    <parent link="torso"/>
    <child link="head"/>
    <origin xyz="0 0 0.35"/>
    <axis xyz="0 0 1"/>
    <limit lower="-1.57" upper="1.57" effort="100" velocity="1"/>
  </joint>

  <!-- Left Arm -->
  <link name="left_upper_arm">
    <visual>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
      <material name="grey"/>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1"/>
      <origin xyz="0 0 0"/>
      <inertia ixx="0.01" ixy="0.0" ixz="0.0" iyy="0.01" iyz="0.0" izz="0.0025"/>
    </inertial>
  </link>

  <joint name="left_shoulder_joint" type="revolute">
    <parent link="torso"/>
    <child link="left_upper_arm"/>
    <origin xyz="0.15 0 0.1" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="50" velocity="1"/>
  </joint>
</robot>
```

## Loading and Visualizing URDF Models

ROS provides several tools to load and visualize URDF models:

### Using Robot State Publisher

The robot_state_publisher node reads a URDF from the parameter server and publishes the joint transforms to tf:

```xml
<launch>
  <param name="robot_description" command="$(find xacro)/xacro --inorder '$(find my_robot_description)/urdf/my_robot.urdf.xacro'" />
  <node name="robot_state_publisher" pkg="robot_state_publisher" type="robot_state_publisher" />
</launch>
```

### Using RViz for Visualization

RViz can visualize URDF models by adding a RobotModel display and setting the robot description parameter.

### Using Gazebo for Simulation

Gazebo can load URDF models for physics simulation, allowing you to test robot behaviors in a virtual environment.

## Advanced URDF Concepts

### Using Xacro for Complex Models

Xacro is an XML macro language that makes complex URDF models more manageable:

```xml
<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="humanoid_with_xacro">

  <xacro:property name="M_PI" value="3.1415926535897931" />

  <xacro:macro name="simple_arm" params="prefix parent_link">
    <link name="${prefix}_upper_arm">
      <visual>
        <geometry>
          <cylinder length="0.3" radius="0.05"/>
        </geometry>
      </visual>
    </link>

    <joint name="${prefix}_shoulder_joint" type="revolute">
      <parent link="${parent_link}"/>
      <child link="${prefix}_upper_arm"/>
      <origin xyz="0.15 0 0.1"/>
      <axis xyz="0 1 0"/>
      <limit lower="-1.57" upper="1.57" effort="50" velocity="1"/>
    </joint>
  </xacro:macro>

  <!-- Use the macro to create both arms -->
  <xacro:simple_arm prefix="left" parent_link="torso"/>
  <xacro:simple_arm prefix="right" parent_link="torso"/>

</robot>
```

## Complete Humanoid Model: Boston Dynamics Atlas-inspired

Let's build a complete humanoid model that includes all major body parts with realistic dimensions and joint limits:

```xml
<?xml version="1.0"?>
<robot name="advanced_humanoid" xmlns:xacro="http://www.ros.org/wiki/xacro">

  <!-- Base link (pelvis/hip) -->
  <link name="base_link">
    <visual>
      <origin xyz="0 0 0"/>
      <geometry>
        <box size="0.2 0.3 0.1"/>  <!-- Pelvis region
      </geometry>
      <material name="light_grey">
        <color rgba="0.7 0.7 0.7 1"/>
      </material>
    </visual>
    <collision>
      <origin xyz="0 0 0"/>
      <geometry>
        <box size="0.2 0.3 0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="10.0"/>
      <origin xyz="0 0 0"/>
      <inertia ixx="0.1" ixy="0.0" ixz="0.0" iyy="0.1" iyz="0.0" izz="0.1"/>
    </inertial>
  </link>

  <!-- Spine/Trunk -->
  <link name="trunk">
    <visual>
      <origin xyz="0 0 0.25"/>
      <geometry>
        <box size="0.2 0.25 0.5"/>
      </geometry>
      <material name="light_grey"/>
    </visual>
    <collision>
      <origin xyz="0 0 0.25"/>
      <geometry>
        <box size="0.2 0.25 0.5"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="8.0"/>
      <origin xyz="0 0 0.25"/>
      <inertia ixx="0.2" ixy="0.0" ixz="0.0" iyy="0.2" iyz="0.0" izz="0.1"/>
    </inertial>
  </link>

  <joint name="waist_joint" type="revolute">
    <parent link="base_link"/>
    <child link="trunk"/>
    <origin xyz="0 0 0.05"/>
    <axis xyz="0 0 1"/>
    <limit lower="-1.0" upper="1.0" effort="200" velocity="2.0"/>
  </joint>

  <!-- Head -->
  <link name="head">
    <visual>
      <origin xyz="0 0 0.15"/>
      <geometry>
        <sphere radius="0.15"/>
      </geometry>
      <material name="skin_color">
        <color rgba="0.9 0.8 0.7 1"/>
      </material>
    </visual>
    <collision>
      <origin xyz="0 0 0.15"/>
      <geometry>
        <sphere radius="0.15"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="4.0"/>
      <origin xyz="0 0 0.15"/>
      <inertia ixx="0.05" ixy="0.0" ixz="0.0" iyy="0.05" iyz="0.0" izz="0.05"/>
    </inertial>
  </link>

  <joint name="neck_joint" type="revolute">
    <parent link="trunk"/>
    <child link="head"/>
    <origin xyz="0 0 0.5"/>
    <axis xyz="0 1 0"/>
    <limit lower="-0.5" upper="0.5" effort="50" velocity="2.0"/>
  </joint>

  <!-- Left Arm Chain -->
  <link name="left_shoulder">
    <visual>
      <geometry>
        <cylinder radius="0.05" length="0.1"/>
      </geometry>
      <material name="light_grey"/>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.05" length="0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <inertia ixx="0.001" ixy="0.0" ixz="0.0" iyy="0.001" iyz="0.0" izz="0.002"/>
    </inertial>
  </link>

  <joint name="left_shoulder_yaw" type="revolute">
    <parent link="trunk"/>
    <child link="left_shoulder"/>
    <origin xyz="0.15 0.1 0.3"/>
    <axis xyz="0 0 1"/>
    <limit lower="-1.57" upper="1.57" effort="100" velocity="2.0"/>
  </joint>

  <link name="left_upper_arm">
    <visual>
      <origin xyz="0 0 -0.15"/>
      <geometry>
        <cylinder radius="0.04" length="0.3"/>
      </geometry>
      <material name="light_grey"/>
    </visual>
    <collision>
      <origin xyz="0 0 -0.15"/>
      <geometry>
        <cylinder radius="0.04" length="0.3"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="2.0"/>
      <origin xyz="0 0 -0.15"/>
      <inertia ixx="0.01" ixy="0.0" ixz="0.0" iyy="0.01" iyz="0.0" izz="0.002"/>
    </inertial>
  </link>

  <joint name="left_shoulder_pitch" type="revolute">
    <parent link="left_shoulder"/>
    <child link="left_upper_arm"/>
    <origin xyz="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="-2.0" upper="1.0" effort="150" velocity="2.0"/>
  </joint>

  <link name="left_lower_arm">
    <visual>
      <origin xyz="0 0 -0.15"/>
      <geometry>
        <cylinder radius="0.03" length="0.3"/>
      </geometry>
      <material name="light_grey"/>
    </visual>
    <collision>
      <origin xyz="0 0 -0.15"/>
      <geometry>
        <cylinder radius="0.03" length="0.3"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.5"/>
      <origin xyz="0 0 -0.15"/>
      <inertia ixx="0.008" ixy="0.0" ixz="0.0" iyy="0.008" iyz="0.0" izz="0.0015"/>
    </inertial>
  </link>

  <joint name="left_elbow" type="revolute">
    <parent link="left_upper_arm"/>
    <child link="left_lower_arm"/>
    <origin xyz="0 0 -0.3"/>
    <axis xyz="1 0 0"/>
    <limit lower="-2.5" upper="0.5" effort="100" velocity="2.0"/>
  </joint>

  <!-- Left Leg Chain -->
  <link name="left_hip">
    <visual>
      <geometry>
        <cylinder radius="0.06" length="0.1"/>
      </geometry>
      <material name="light_grey"/>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.06" length="0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.5"/>
      <inertia ixx="0.002" ixy="0.0" ixz="0.0" iyy="0.002" iyz="0.0" izz="0.003"/>
    </inertial>
  </link>

  <joint name="left_hip_yaw" type="revolute">
    <parent link="base_link"/>
    <child link="left_hip"/>
    <origin xyz="0.05 0.1 -0.05"/>
    <axis xyz="0 0 1"/>
    <limit lower="-0.5" upper="0.5" effort="200" velocity="2.0"/>
  </joint>

  <link name="left_thigh">
    <visual>
      <origin xyz="0 0 -0.25"/>
      <geometry>
        <cylinder radius="0.06" length="0.5"/>
      </geometry>
      <material name="light_grey"/>
    </visual>
    <collision>
      <origin xyz="0 0 -0.25"/>
      <geometry>
        <cylinder radius="0.06" length="0.5"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="5.0"/>
      <origin xyz="0 0 -0.25"/>
      <inertia ixx="0.2" ixy="0.0" ixz="0.0" iyy="0.2" iyz="0.0" izz="0.02"/>
    </inertial>
  </link>

  <joint name="left_hip_pitch" type="revolute">
    <parent link="left_hip"/>
    <child link="left_thigh"/>
    <origin xyz="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="-1.57" upper="1.57" effort="300" velocity="2.0"/>
  </joint>

  <link name="left_shin">
    <visual>
      <origin xyz="0 0 -0.25"/>
      <geometry>
        <cylinder radius="0.05" length="0.5"/>
      </geometry>
      <material name="light_grey"/>
    </visual>
    <collision>
      <origin xyz="0 0 -0.25"/>
      <geometry>
        <cylinder radius="0.05" length="0.5"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="4.0"/>
      <origin xyz="0 0 -0.25"/>
      <inertia ixx="0.15" ixy="0.0" ixz="0.0" iyy="0.15" iyz="0.0" izz="0.015"/>
    </inertial>
  </link>

  <joint name="left_knee" type="revolute">
    <parent link="left_thigh"/>
    <child link="left_shin"/>
    <origin xyz="0 0 -0.5"/>
    <axis xyz="1 0 0"/>
    <limit lower="-2.5" upper="0.5" effort="300" velocity="2.0"/>
  </joint>

  <link name="left_foot">
    <visual>
      <origin xyz="0 0 -0.05"/>
      <geometry>
        <box size="0.25 0.1 0.1"/>
      </geometry>
      <material name="dark_grey">
        <color rgba="0.3 0.3 0.3 1"/>
      </material>
    </visual>
    <collision>
      <origin xyz="0 0 -0.05"/>
      <geometry>
        <box size="0.25 0.1 0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="2.0"/>
      <origin xyz="0 0 -0.05"/>
      <inertia ixx="0.01" ixy="0.0" ixz="0.0" iyy="0.02" iyz="0.0" izz="0.02"/>
    </inertial>
  </link>

  <joint name="left_ankle" type="revolute">
    <parent link="left_shin"/>
    <child link="left_foot"/>
    <origin xyz="0 0 -0.5"/>
    <axis xyz="1 0 0"/>
    <limit lower="-0.5" upper="0.5" effort="100" velocity="1.0"/>
  </joint>

  <!-- Right side mirrors - simplified for brevity -->
  <link name="right_shoulder">
    <visual>
      <geometry>
        <cylinder radius="0.05" length="0.1"/>
      </geometry>
      <material name="light_grey"/>
    </visual>
    <inertial>
      <mass value="1.0"/>
      <inertia ixx="0.001" ixy="0.0" ixz="0.0" iyy="0.001" iyz="0.0" izz="0.002"/>
    </inertial>
  </link>

  <joint name="right_shoulder_yaw" type="revolute">
    <parent link="trunk"/>
    <child link="right_shoulder"/>
    <origin xyz="0.15 -0.1 0.3"/>
    <axis xyz="0 0 1"/>
    <limit lower="-1.57" upper="1.57" effort="100" velocity="2.0"/>
  </joint>

  <!-- Additional right-side links would mirror left side -->

  <!-- Sensors -->
  <link name="imu_link">
    <visual>
      <geometry>
        <box size="0.02 0.02 0.02"/>
      </geometry>
      <material name="red">
        <color rgba="1 0 0 1"/>
      </material>
    </visual>
    <inertial>
      <mass value="0.1"/>
      <inertia ixx="1e-6" ixy="0" ixz="0" iyy="1e-6" iyz="0" izz="1e-6"/>
    </inertial>
  </link>

  <joint name="imu_joint" type="fixed">
    <parent link="trunk"/>
    <child link="imu_link"/>
    <origin xyz="0 0 0.2"/>
  </joint>

  <!-- Transmission definitions for Gazebo simulation -->
  <transmission name="left_shoulder_yaw_trans">
    <type>transmission_interface/SimpleTransmission</type>
    <joint name="left_shoulder_yaw">
      <hardwareInterface>hardware_interface/EffortJointInterface</hardwareInterface>
    </joint>
    <actuator name="left_shoulder_yaw_motor">
      <mechanicalReduction>1</mechanicalReduction>
    </actuator>
  </transmission>

  <transmission name="left_shoulder_pitch_trans">
    <type>transmission_interface/SimpleTransmission</type>
    <joint name="left_shoulder_pitch">
      <hardwareInterface>hardware_interface/EffortJointInterface</hardwareInterface>
    </joint>
    <actuator name="left_shoulder_pitch_motor">
      <mechanicalReduction>1</mechanicalReduction>
    </actuator>
  </transmission>

  <!-- More transmissions would be defined for other joints -->

  <!-- Gazebo plugin for physics simulation -->
  <gazebo>
    <plugin name="gazebo_ros_control" filename="libgazebo_ros_control.so">
      <robotNamespace>/humanoid</robotNamespace>
    </plugin>
  </gazebo>

  <!-- Materials for visualization -->
  <material name="blue">
    <color rgba="0.0 0.0 0.8 1.0"/>
  </material>
  <material name="green">
    <color rgba="0.0 0.8 0.0 1.0"/>
  </material>
  <material name="red">
    <color rgba="0.8 0.0 0.0 1.0"/>
  </material>
  <material name="white">
    <color rgba="1.0 1.0 1.0 1.0"/>
  </material>
  <material name="black">
    <color rgba="0.1 0.1 0.1 1.0"/>
  </material>

</robot>
```

## URDF Best Practices

### 1. Naming Conventions
- Use consistent, descriptive names (`left_upper_arm` vs `larm`)
- Follow ROS conventions (`snake_case`)
- Include side indicators (`left_`, `right_`) for bilateral parts
- Use meaningful prefixes (`base_`, `end_effector_`)

### 2. Mass and Inertia Properties
```xml
<!-- Proper calculation of inertia for different shapes -->
<link name="cylindrical_part">
  <inertial>
    <!-- For cylinder: Ixx = Iyy = m*(3*r² + h²)/12, Izz = m*r²/2 -->
    <mass value="2.0"/>
    <inertia ixx="0.01" ixy="0.0" ixz="0.0" iyy="0.01" iyz="0.0" izz="0.005"/>
  </inertial>
</link>
```

### 3. Joint Limit Guidelines
- **Hip joints**: ±90° (±1.57 rad) for pitch, ±45° for yaw/roll
- **Knee joints**: -150° to 0° (extension limited)
- **Shoulder joints**: ±180° for yaw, -90° to +90° for pitch
- **Elbow joints**: -160° to 0° (flexion dominant)

### 4. Collision vs Visual Geometry
```xml
<!-- Visual geometry can be complex -->
<visual>
  <mesh filename="meshes/complex_hand.stl"/>
</visual>

<!-- Collision geometry should be simple -->
<collision>
  <geometry>
    <cylinder radius="0.03" length="0.1"/>
  </geometry>
</collision>
```

## Working with URDF in ROS 2

### Loading URDF with Robot State Publisher
```python
import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.substitutions import LaunchConfiguration
from launch.actions import DeclareLaunchArgument
from launch_ros.actions import Node

def generate_launch_description():
    # Get URDF file path
    urdf_file = os.path.join(
        get_package_share_directory('my_robot_description'),
        'urdf',
        'humanoid.urdf'
    )

    with open(urdf_file, 'r') as infp:
        robot_desc = infp.read()

    # Robot State Publisher node
    params = {'robot_description': robot_desc}
    node_robot_state_publisher = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        output='screen',
        parameters=[params]
    )

    return LaunchDescription([
        node_robot_state_publisher
    ])
```

### Validating URDF Models
```bash
# Check URDF syntax
check_urdf /path/to/robot.urdf

# Get model information
urdf_to_graphiz /path/to/robot.urdf

# Visualize in RViz
ros2 run rviz2 rviz2
# Add RobotModel display and set robot_description parameter
```

## Xacro Macros for Complex Models

Using Xacro to reduce repetition in humanoid models:

```xml
<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="humanoid_with_macros">

  <!-- Define constants -->
  <xacro:property name="PI" value="3.14159265359"/>
  <xacro:property name="ARM_LENGTH" value="0.3"/>
  <xacro:property name="LEG_LENGTH" value="0.5"/>

  <!-- Macro for symmetric limbs -->
  <xacro:macro name="limb_chain" params="side prefix parent_link length mass">
    <link name="${side}_${prefix}_segment1">
      <visual>
        <geometry>
          <cylinder radius="0.04" length="${length/2}"/>
        </geometry>
        <material name="light_grey"/>
      </visual>
      <inertial>
        <mass value="${mass/2}"/>
        <inertia ixx="0.01" ixy="0.0" ixz="0.0" iyy="0.01" iyz="0.0" izz="0.002"/>
      </inertial>
    </link>

    <joint name="${side}_${prefix}_joint1" type="revolute">
      <parent link="${parent_link}"/>
      <child link="${side}_${prefix}_segment1"/>
      <origin xyz="0 0 0"/>
      <axis xyz="1 0 0"/>
      <limit lower="-2.0" upper="1.0" effort="150" velocity="2.0"/>
    </joint>

    <link name="${side}_${prefix}_segment2">
      <visual>
        <origin xyz="0 0 -${length/2}"/>
        <geometry>
          <cylinder radius="0.03" length="${length/2}"/>
        </geometry>
        <material name="light_grey"/>
      </visual>
      <inertial>
        <mass value="${mass/2}"/>
        <origin xyz="0 0 -${length/4}"/>
        <inertia ixx="0.008" ixy="0.0" ixz="0.0" iyy="0.008" iyz="0.0" izz="0.0015"/>
      </inertial>
    </link>

    <joint name="${side}_${prefix}_joint2" type="revolute">
      <parent link="${side}_${prefix}_segment1"/>
      <child link="${side}_${prefix}_segment2"/>
      <origin xyz="0 0 -${length/2}"/>
      <axis xyz="1 0 0"/>
      <limit lower="-2.5" upper="0.5" effort="100" velocity="2.0"/>
    </joint>
  </xacro:macro>

  <!-- Create symmetric limbs -->
  <xacro:limb_chain side="left" prefix="arm" parent_link="trunk" length="0.3" mass="3.5"/>
  <xacro:limb_chain side="right" prefix="arm" parent_link="trunk" length="0.3" mass="3.5"/>
  <xacro:limb_chain side="left" prefix="leg" parent_link="base_link" length="0.5" mass="9.0"/>
  <xacro:limb_chain side="right" prefix="leg" parent_link="base_link" length="0.5" mass="9.0"/>

</robot>
```

## Integration with AI Agents

Your AI agents need to understand the robot's kinematic structure:

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
import xml.etree.ElementTree as ET

class URDFAnalyzer(Node):
    def __init__(self):
        super().__init__('urdf_analyzer')

        # Load URDF from parameter server
        self.declare_parameter('robot_description', '')
        robot_desc = self.get_parameter('robot_description').value

        if robot_desc:
            self.robot_tree = ET.fromstring(robot_desc)
            self.analyze_kinematics()

    def analyze_kinematics(self):
        """Analyze robot kinematic structure for AI planning"""
        joints = self.robot_tree.findall('.//joint')
        links = self.robot_tree.findall('.//link')

        # Extract joint information for motion planning
        joint_info = {}
        for joint in joints:
            joint_name = joint.get('name')
            joint_type = joint.get('type')

            # Get joint limits for safety
            limit_elem = joint.find('limit')
            if limit_elem is not None:
                joint_info[joint_name] = {
                    'type': joint_type,
                    'lower': float(limit_elem.get('lower', -3.14)),
                    'upper': float(limit_elem.get('upper', 3.14)),
                    'effort': float(limit_elem.get('effort', 100.0))
                }

        self.get_logger().info(f'Analyzed {len(joints)} joints for AI control')
        self.joint_info = joint_info

# Use with AI motion planning
class MotionPlannerWithURDF(URDFAnalyzer):
    def plan_motion(self, target_pose):
        """Plan motion considering URDF joint limits"""
        for joint_name, limits in self.joint_info.items():
            if limits['type'] in ['revolute', 'prismatic']:
                # Ensure planned motion respects joint limits
                if target_pose[joint_name] > limits['upper']:
                    target_pose[joint_name] = limits['upper']
                elif target_pose[joint_name] < limits['lower']:
                    target_pose[joint_name] = limits['lower']

        return target_pose
```

## Validation and Testing

### URDF Validation Checklist:
- [ ] All links have proper mass and inertia
- [ ] Joint limits are realistic for hardware
- [ ] No disconnected links (all reachable from base)
- [ ] Collision geometries are reasonable
- [ ] Transmissions defined for actuated joints
- [ ] Visual and collision geometries match

### Testing Commands:
```bash
# Validate URDF syntax
check_urdf my_humanoid.urdf

# Generate kinematic graph
urdf_to_graphiz my_humanoid.urdf
dot -Tpng -o my_humanoid.png my_humanoid.gv

# Test in Gazebo
ros2 launch gazebo_ros empty_world.launch.py
ros2 run gazebo_ros spawn_entity.py -file my_humanoid.urdf -entity humanoid_bot

# Check TF tree
ros2 run tf2_tools view_frames
```

## Practical Exercises

### Exercise 1: Build a Simple Walking Robot
Create a 6-DOF bipedal robot with:
- Hip, knee, and ankle joints for each leg
- Simple trunk with head
- Realistic joint limits for walking
- Proper mass distribution for balance

### Exercise 2: Add Sensors to URDF
Enhance your model with:
- IMU in the torso
- Cameras in the head
- Force/torque sensors in joints
- Proper mounting transforms

### Exercise 3: Xacro Optimization
Convert your URDF to Xacro and:
- Create macros for symmetric limbs
- Add parameters for easy scaling
- Include conditional parts (optional accessories)

### Exercise 4: AI-Agent Integration
Connect your URDF model to an AI agent that:
- Reads joint limits from URDF
- Plans motions respecting constraints
- Validates poses against kinematic limits

## Troubleshooting Common Issues

### Issue 1: Robot Falls Apart in Simulation
**Cause:** Missing or incorrect joint connections
**Solution:** Verify parent-child relationships and origins

### Issue 2: Joints Don't Move as Expected
**Cause:** Wrong axis directions or origin offsets
**Solution:** Use `ros2 run tf2_tools view_frames` to visualize transforms

### Issue 3: Physics Instability
**Cause:** Incorrect mass/inertia properties
**Solution:** Use realistic values, avoid zero masses

### Issue 4: Visualization Problems
**Cause:** Invalid mesh paths or geometry
**Solution:** Check file permissions and paths

## Checkpoint Assessment

**To complete this chapter, you should be able to:**
✅ Create a complete humanoid URDF with all major body parts
✅ Define proper joint limits and kinematic chains
✅ Use Xacro to reduce model complexity
✅ Integrate URDF with ROS 2 tools (robot_state_publisher, RViz)
✅ Validate URDF models using diagnostic tools
✅ Connect URDF information to AI motion planning

**Portfolio Project:** Build a complete humanoid model with 12+ joints that can be visualized in RViz and simulated in Gazebo. Create a Python script that extracts joint information from the URDF for AI planning purposes.

## Summary

URDF is the blueprint that tells your AI agent what the robot looks like and how it moves:

1. **Structure**: Links define the robot's anatomy
2. **Movement**: Joints define the robot's range of motion
3. **Physics**: Mass and inertia properties govern simulation
4. **Visualization**: Materials and meshes provide appearance
5. **Integration**: Transmissions connect to real hardware

A well-designed URDF model bridges the gap between abstract AI planning and concrete robot control. Your AI agent can only plan effectively if it understands the physical constraints encoded in the URDF.

**Next**: With your AI agent connected to ROS 2 (Chapter 2) and your robot modeled in URDF (Chapter 3), you're ready for Module 2 where you'll simulate your robot in digital twins before deploying on real hardware.