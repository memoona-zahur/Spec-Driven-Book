# Physics Simulation with Gazebo

## Introduction

This chapter covers the fundamental physics simulation concepts in Gazebo that form the foundation of digital twin technology for humanoid robots. Understanding these concepts is critical for creating realistic virtual representations that accurately mirror real-world robot behaviors.

Digital twins rely on accurate physics simulation to predict how robots will perform under various conditions before deploying expensive physical hardware. Gazebo provides a robust, open-source framework for simulating complex robotic systems with realistic physics.

## Gravity and Force Modeling

### Gravitational Forces

All objects in a Gazebo simulation are subject to gravity, which provides the foundation for realistic physical behavior. Gazebo's physics engines (ODE, Bullet, Simbody, DART) calculate gravitational forces based on:

- **Mass distribution**: How mass is distributed throughout the robot's body
- **Center of mass**: The point where gravitational force effectively acts
- **Gravity vector**: Direction and magnitude of gravitational acceleration (typically 9.81 m/s² downward on Earth)

For humanoid robots, accurate gravity modeling is essential because:
- Balance and stability depend on proper mass distribution
- Walking and locomotion patterns must counteract gravity
- Falling and recovery behaviors are gravity-dependent

### Force Application

Beyond gravity, robots experience various forces:
- **Contact forces**: From touching surfaces or other objects
- **Joint forces**: Torques applied at joints to create movement
- **External forces**: Pushes, wind, or environmental interactions

## Collision Detection and Response

### Collision Detection Systems

Gazebo uses sophisticated algorithms to detect when objects intersect:

- **Bounding box checks**: Simple, fast collision detection between rectangular volumes
- **Mesh-based collisions**: Precise collision detection using detailed geometric models
- **Convex hulls**: Efficient collision shapes that approximate complex geometries

### Collision Response

When collisions occur, Gazebo calculates:
- **Impulse forces**: Instantaneous forces from impact
- **Friction**: Resistance to sliding motion
- **Restitution**: "Bounciness" or energy conservation during collision
- **Contact joints**: Temporary constraints that prevent objects from interpenetrating

For humanoid robots, collision response affects:
- Foot-ground contact during walking
- Hand-object interactions during manipulation
- Safety during falls or unexpected contacts

## Joint Dynamics and Articulation

### Joint Types

Gazebo supports various joint types essential for humanoid robotics:
- **Revolute joints**: Rotate around an axis (like elbows and knees)
- **Prismatic joints**: Slide linearly (like telescoping arms)
- **Universal joints**: Allow rotation in two axes (like wrists)
- **Ball joints**: Provide three degrees of freedom (like shoulders and hips)
- **Fixed joints**: Rigid connections between links

### Joint Dynamics Properties

Each joint has properties that affect movement:
- **Damping**: Resistance to motion (simulates friction in bearings)
- **Friction**: Static resistance to movement initiation
- **Stiffness**: Resistance to displacement (for compliant joints)
- **Limits**: Maximum and minimum angular or linear positions

### Actuation and Control

Robots apply forces/torques at joints to create desired movements:
- **Position control**: Move joint to specific angle
- **Velocity control**: Control how fast joints move
- **Torque control**: Apply specific forces at joints
- **PID controllers**: Common feedback control algorithms

## World Modeling and Environment Creation

### Creating Simulated Worlds

Gazebo worlds define the environment where robots operate:

- **Lighting**: Directional, point, and spot lights for realistic illumination
- **Ground planes**: Flat surfaces for robots to walk on
- **Terrain**: Height maps for uneven surfaces
- **Static objects**: Walls, furniture, obstacles

### Physics Properties

World elements have physical properties:
- **Material properties**: Hardness, friction coefficients
- **Visual appearance**: Textures and colors for rendering
- **Collision properties**: Which objects can collide with what

### Atmospheric Conditions

Simulate different conditions:
- **Gravity variations**: Different planetary gravity
- **Air density**: Affects aerodynamic forces
- **Wind**: External forces on lightweight robots

## Simulating Humanoid Dynamics

### Balance and Stability

Humanoid robots must actively maintain balance:
- **Zero Moment Point (ZMP)**: The critical point for stability
- **Support polygon**: Area where center of mass must stay
- **Center of Pressure**: Where ground reaction forces act

### Walking Gaits

Simulating bipedal locomotion requires:
- **Gait generation**: Patterns for leg movement
- **Weight shifting**: Moving center of mass during steps
- **Double/single support phases**: When one or both feet touch ground
- **Impact absorption**: Handling foot landing forces

### Falling and Recovery

Digital twins help study failure modes:
- **Safe falling**: Minimizing damage during falls
- **Get-up strategies**: How robots can stand after falling
- **Damage assessment**: Predicting which components might break

## Best Practices for Physics Simulation

### Model Simplification

- Use simplified collision shapes for better performance
- Start with basic models before adding complexity
- Balance accuracy with computational cost

### Parameter Tuning

- Match simulation parameters to real robot specifications
- Calibrate simulation using real-world data
- Validate simulation results against physical experiments

### Performance Optimization

- Adjust physics engine time steps for stability vs speed
- Use appropriate solver iterations for required accuracy
- Leverage GPU acceleration when available

## Practical Gazebo World Setup

### Basic World File Structure
```xml
<?xml version="1.0" ?>
<sdf version="1.7">
  <world name="humanoid_simulation">
    <!-- Include default physics -->
    <physics type="ode">
      <gravity>0 0 -9.8</gravity>
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1.0</real_time_factor>
      <real_time_update_rate>1000</real_time_update_rate>
    </physics>

    <!-- Ambient lighting -->
    <light name="sun" type="directional">
      <cast_shadows>true</cast_shadows>
      <pose>0 0 10 0 0 0</pose>
      <diffuse>0.8 0.8 0.8 1</diffuse>
      <specular>0.2 0.2 0.2 1</specular>
      <attenuation>
        <range>1000</range>
      </attenuation>
      <direction>-0.4 0.2 -1</direction>
    </light>

    <!-- Ground plane -->
    <model name="ground_plane">
      <static>true</static>
      <link name="link">
        <collision name="collision">
          <geometry>
            <plane>
              <normal>0 0 1</normal>
              <size>100 100</size>
            </plane>
          </geometry>
          <surface>
            <friction>
              <ode>
                <mu>1.0</mu>
                <mu2>1.0</mu2>
              </ode>
            </friction>
          </surface>
        </collision>
        <visual name="visual">
          <geometry>
            <plane>
              <normal>0 0 1</normal>
              <size>100 100</size>
            </plane>
          </geometry>
          <material>
            <ambient>0.7 0.7 0.7 1</ambient>
            <diffuse>0.7 0.7 0.7 1</diffuse>
            <specular>0.0 0.0 0.0 1</specular>
          </material>
        </visual>
      </link>
    </model>

    <!-- Your robot will be spawned here -->
  </world>
</sdf>
```

### Spawning Robot in Gazebo
```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Pose
from gazebo_msgs.srv import SpawnEntity
from std_srvs.srv import Empty
import time

class RobotSpawner(Node):
    def __init__(self):
        super().__init__('robot_spawner')
        self.spawn_client = self.create_client(SpawnEntity, '/spawn_entity')
        self.unpause_client = self.create_client(Empty, '/unpause_physics')

        while not self.spawn_client.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Spawn service not available, waiting...')

        while not self.unpause_client.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Unpause service not available, waiting...')

    def spawn_robot(self, robot_name, urdf_xml, x=0.0, y=0.0, z=1.0):
        """Spawn robot in Gazebo simulation"""
        spawn_request = SpawnEntity.Request()
        spawn_request.name = robot_name
        spawn_request.xml = urdf_xml
        spawn_request.initial_pose.position.x = x
        spawn_request.initial_pose.position.y = y
        spawn_request.initial_pose.position.z = z

        future = self.spawn_client.call_async(spawn_request)
        rclpy.spin_until_future_complete(self, future)

        if future.result() is not None:
            self.get_logger().info(f'Robot {robot_name} spawned successfully')

            # Unpause physics to start simulation
            unpause_request = Empty.Request()
            unpause_future = self.unpause_client.call_async(unpause_request)
            rclpy.spin_until_future_complete(self, unpause_future)
            self.get_logger().info('Physics simulation started')
        else:
            self.get_logger().error(f'Failed to spawn robot: {future.exception()}')

def main():
    rclpy.init()
    spawner = RobotSpawner()

    # Load your robot URDF
    with open('/path/to/your/robot.urdf', 'r') as f:
        robot_urdf = f.read()

    spawner.spawn_robot('humanoid_robot', robot_urdf)
    rclpy.spin(spawner)
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Physics Parameter Tuning
```xml
<!-- Advanced physics configuration -->
<physics type="ode">
  <!-- Gravity settings -->
  <gravity>0 0 -9.81</gravity>

  <!-- Solver settings -->
  <ode>
    <solver>
      <type>quick</type>
      <iters>100</iters>
      <sor>1.3</sor>
    </solver>
    <constraints>
      <cfm>0.0</cfm>
      <erp>0.2</erp>
      <contact_max_correcting_vel>100.0</contact_max_correcting_vel>
      <contact_surface_layer>0.001</contact_surface_layer>
    </constraints>
  </ode>

  <!-- Time stepping -->
  <max_step_size>0.001</max_step_size>
  <real_time_factor>1.0</real_time_factor>
  <real_time_update_rate>1000</real_time_update_rate>
</physics>
```

## Advanced Simulation Techniques

### Terrain Generation
```xml
<!-- Uneven terrain for walking simulation -->
<model name="uneven_terrain">
  <static>true</static>
  <link name="link">
    <collision name="collision">
      <geometry>
        <heightmap>
          <uri>file://media/materials/textures/rough_terrain.png</uri>
          <size>10 10 2</size>
          <pos>0 0 0</pos>
        </heightmap>
      </geometry>
    </collision>
    <visual name="visual">
      <geometry>
        <heightmap>
          <uri>file://media/materials/textures/rough_terrain.png</uri>
          <size>10 10 2</size>
          <pos>0 0 0</pos>
        </heightmap>
      </geometry>
    </visual>
  </link>
</model>
```

### Wind Effects Simulation
```xml
<!-- Wind simulation for outdoor environments -->
<model name="wind_box">
  <link name="link">
    <inertial>
      <mass>1.0</mass>
      <inertia>
        <ixx>1</ixx>
        <ixy>0</ixy>
        <ixz>0</ixz>
        <iyy>1</iyy>
        <iyz>0</iyz>
        <izz>1</izz>
      </inertia>
    </inertial>

    <!-- Wind plugin -->
    <plugin name="wind_plugin" filename="libgazebo_wind_plugin.so">
      <body_name>wind_box</body_name>
      <frame_id>wind_box</frame_id>
      <wind_direction>1 0 0</wind_direction>
      <wind_force>0.5 0 0</wind_force>
      <wind_variance>0.1</wind_variance>
    </plugin>
  </link>
</model>
```

## Controlling Robots in Simulation

### Joint Control Interface
```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import Float64MultiArray
from sensor_msgs.msg import JointState
import numpy as np

class GazeboJointController(Node):
    def __init__(self):
        super().__init__('gazebo_joint_controller')

        # Publishers for joint commands
        self.joint_cmd_publishers = {}
        joint_names = [
            'left_hip_pitch', 'left_knee', 'left_ankle',
            'right_hip_pitch', 'right_knee', 'right_ankle',
            'left_shoulder', 'left_elbow', 'right_shoulder', 'right_elbow'
        ]

        for joint_name in joint_names:
            cmd_topic = f'/humanoid/{joint_name}/position_commands'
            self.joint_cmd_publishers[joint_name] = self.create_publisher(
                Float64MultiArray, cmd_topic, 10)

        # Subscriber for joint states
        self.joint_state_sub = self.create_subscription(
            JointState, '/humanoid/joint_states', self.joint_state_callback, 10)

        self.current_joint_positions = {}
        self.timer = self.create_timer(0.01, self.control_loop)  # 100Hz control

    def joint_state_callback(self, msg):
        """Update current joint positions"""
        for i, name in enumerate(msg.name):
            if i < len(msg.position):
                self.current_joint_positions[name] = msg.position[i]

    def send_joint_commands(self, commands_dict):
        """Send position commands to joints"""
        for joint_name, position in commands_dict.items():
            if joint_name in self.joint_cmd_publishers:
                msg = Float64MultiArray()
                msg.data = [position]
                self.joint_cmd_publishers[joint_name].publish(msg)

    def balance_controller(self):
        """Simple balance controller using joint positions"""
        # Get current center of mass estimate from joint positions
        hip_pos = self.current_joint_positions.get('left_hip_pitch', 0.0)

        # Simple PD controller for balance
        desired_position = 0.0  # Neutral stance
        current_error = desired_position - hip_pos
        derivative = 0.0  # Could calculate from previous readings

        kp = 10.0  # Proportional gain
        kd = 1.0   # Derivative gain

        control_output = kp * current_error + kd * derivative

        # Send balance correction commands
        balance_cmds = {
            'left_hip_pitch': control_output * 0.1,
            'right_hip_pitch': control_output * 0.1,
            'left_ankle': -control_output * 0.05,
            'right_ankle': -control_output * 0.05
        }

        self.send_joint_commands(balance_cmds)

    def control_loop(self):
        """Main control loop"""
        if self.current_joint_positions:
            self.balance_controller()

def main():
    rclpy.init()
    controller = GazeboJointController()
    rclpy.spin(controller)
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Simulation Validation

### Comparing Simulation vs Real Data
```python
import matplotlib.pyplot as plt
import numpy as np

class SimulationValidator:
    def __init__(self):
        self.sim_data = []
        self.real_data = []

    def collect_simulation_data(self, sim_robot):
        """Collect data from simulation"""
        joint_positions = sim_robot.get_joint_positions()
        com_positions = sim_robot.get_center_of_mass()
        contact_forces = sim_robot.get_contact_forces()

        return {
            'time': sim_robot.get_sim_time(),
            'joints': joint_positions,
            'com': com_positions,
            'forces': contact_forces
        }

    def collect_real_data(self, real_robot):
        """Collect data from real robot"""
        # Interface with real robot sensors
        joint_positions = real_robot.get_encoder_values()
        imu_data = real_robot.get_imu_data()
        ft_sensors = real_robot.get_force_torque_data()

        return {
            'time': real_robot.get_timestamp(),
            'joints': joint_positions,
            'imu': imu_data,
            'forces': ft_sensors
        }

    def validate_simulation(self, threshold=0.1):
        """Validate simulation accuracy"""
        # Calculate error metrics
        joint_errors = []
        com_errors = []

        for sim_datum, real_datum in zip(self.sim_data, self.real_data):
            # Compare joint positions
            for j_name in sim_datum['joints']:
                if j_name in real_datum['joints']:
                    error = abs(sim_datum['joints'][j_name] - real_datum['joints'][j_name])
                    joint_errors.append(error)

            # Compare center of mass (if available)
            if 'com' in sim_datum and 'imu' in real_datum:
                # Simplified comparison
                sim_com_z = sim_datum['com'][2]
                real_imu_acc_z = real_datum['imu'].linear_acceleration.z
                com_errors.append(abs(sim_com_z - real_imu_acc_z))

        avg_joint_error = np.mean(joint_errors) if joint_errors else 0
        avg_com_error = np.mean(com_errors) if com_errors else 0

        print(f"Average joint error: {avg_joint_error:.3f}")
        print(f"Average COM error: {avg_com_error:.3f}")

        return avg_joint_error < threshold and avg_com_error < threshold

    def plot_comparison(self):
        """Plot simulation vs real data comparison"""
        fig, axes = plt.subplots(2, 2, figsize=(12, 8))

        # Plot joint positions
        sim_times = [d['time'] for d in self.sim_data]
        real_times = [d['time'] for d in self.real_data]

        # Example: plotting left hip joint
        sim_hip = [d['joints'].get('left_hip_pitch', 0) for d in self.sim_data]
        real_hip = [d['joints'].get('left_hip_pitch', 0) for d in self.real_data]

        axes[0,0].plot(sim_times, sim_hip, label='Simulation', alpha=0.7)
        axes[0,0].plot(real_times, real_hip, label='Real', alpha=0.7)
        axes[0,0].set_title('Left Hip Joint Position')
        axes[0,0].legend()

        # Add more plots as needed
        plt.tight_layout()
        plt.show()
```

## Performance Optimization

### Physics Engine Tuning
```bash
# Launch Gazebo with optimized parameters
export GAZEBO_MODEL_DATABASE_URI="https://fuel.gazebosim.org"
export GAZEBO_RESOURCE_PATH="/usr/share/gazebo-11/models:$GAZEBO_RESOURCE_PATH"
export GAZEBO_PLUGIN_PATH="/usr/lib/x86_64-linux-gnu/gazebo-11/plugins:$GAZEBO_PLUGIN_PATH"

# Launch with specific physics parameters
gzserver --verbose \
  --physics-engine libgazebo_ros_init.so \
  --max-step-size 0.001 \
  --real-time-factor 1.0 \
  --iters-per-step 100 \
  your_world.world
```

### Model Complexity Management
```xml
<!-- Use simplified collision models for performance -->
<link name="complex_visual_link">
  <!-- Detailed visual geometry -->
  <visual name="visual">
    <geometry>
      <mesh filename="meshes/detailed_robot.dae"/>
    </geometry>
  </visual>

  <!-- Simplified collision geometry -->
  <collision name="collision">
    <geometry>
      <cylinder radius="0.1" length="0.3"/>
    </geometry>
  </collision>
</link>
```

## Debugging Simulation Issues

### Common Problems and Solutions
```python
# 1. Robot falls through floor
# Solution: Check mass, collision geometry, and physics parameters
def debug_falling_robot(robot_model):
    print(f"Mass: {robot_model.mass}")
    print(f"Inertia: {robot_model.inertia}")
    print(f"Gravity: {robot_model.gravity_enabled}")

# 2. Joints don't move as expected
# Solution: Check joint limits, transmission, and controller configs
def debug_joint_issues(robot_model):
    for joint in robot_model.joints:
        print(f"Joint {joint.name}:")
        print(f"  Type: {joint.type}")
        print(f"  Limits: {joint.lower_limit} to {joint.upper_limit}")
        print(f"  Current position: {joint.position}")
        print(f"  Applied effort: {joint.effort}")

# 3. Simulation instability
# Solution: Reduce time step, increase solver iterations
def tune_physics_params(world_config):
    world_config.max_step_size = 0.0005  # Smaller time step
    world_config.solver_iterations = 200  # More iterations
    world_config.erp = 0.1               # Lower error reduction
```

## Practical Exercises

### Exercise 1: Simple Balance Simulation
Create a 2D bipedal robot that can maintain balance:
- Design a simple robot with 2 legs and a torso
- Implement a balance controller using joint feedback
- Test on flat and slightly uneven terrain
- Measure stability metrics

### Exercise 2: Walking Pattern Generator
Create a basic walking controller:
- Implement a simple gait pattern
- Coordinate hip, knee, and ankle movements
- Test forward walking speed and stability
- Add turning capability

### Exercise 3: Fall Recovery
Program a fall recovery sequence:
- Detect when robot falls
- Implement get-up motion sequence
- Test from different fall orientations
- Optimize for speed and safety

### Exercise 4: Terrain Adaptation
Test robot on various terrains:
- Flat ground
- Small bumps and steps
- Sloped surfaces
- Slippery surfaces (low friction)
- Validate performance metrics across all terrains

## Integration with AI Agents

### Simulation-Based Learning
```python
class SimulationLearningEnv:
    def __init__(self):
        self.reset_simulation()
        self.episode_count = 0

    def reset_simulation(self):
        """Reset simulation to initial state"""
        # Call Gazebo services to reset model pose
        reset_req = Empty.Request()
        future = self.reset_client.call_async(reset_req)
        rclpy.spin_until_future_complete(self, future)

        self.episode_count += 1
        return self.get_observation()

    def get_observation(self):
        """Get current robot state for AI agent"""
        obs = {
            'joint_positions': self.current_joint_positions,
            'joint_velocities': self.current_joint_velocities,
            'imu_orientation': self.current_imu_orientation,
            'imu_angular_velocity': self.current_imu_angular_velocity,
            'center_of_mass': self.calculate_com(),
            'contact_states': self.get_contact_states()
        }
        return obs

    def apply_action(self, action):
        """Apply action from AI agent to simulation"""
        # Convert AI action to joint commands
        joint_commands = self.action_to_joints(action)
        self.send_joint_commands(joint_commands)

        # Step simulation
        time.sleep(0.01)  # Control frequency

        # Get reward and next observation
        reward = self.calculate_reward()
        done = self.check_episode_done()
        next_obs = self.get_observation()

        return next_obs, reward, done, {}

    def calculate_reward(self):
        """Calculate reward based on robot behavior"""
        # Reward for staying upright
        upright_bonus = 1.0 if self.is_upright() else -1.0

        # Reward for moving forward
        forward_progress = self.get_forward_velocity()

        # Penalty for falling
        fall_penalty = -10.0 if self.has_fallen() else 0.0

        return upright_bonus + forward_progress + fall_penalty
```

## Validation and Testing Framework

### Automated Testing Script
```python
#!/usr/bin/env python3
import unittest
import rclpy
from simulation_validator import SimulationValidator

class TestGazeboSimulation(unittest.TestCase):
    def setUp(self):
        self.validator = SimulationValidator()

    def test_robot_spawn(self):
        """Test that robot spawns correctly in simulation"""
        robot = self.validator.spawn_test_robot()
        self.assertIsNotNone(robot)
        self.assertTrue(robot.is_alive())

    def test_balance_stability(self):
        """Test robot balance over time"""
        robot = self.validator.spawn_test_robot()
        initial_com = robot.get_center_of_mass()

        # Let robot balance for 10 seconds
        self.validator.run_simulation(10.0)

        final_com = robot.get_center_of_mass()
        stability_score = self.validator.calculate_stability(initial_com, final_com)

        self.assertGreater(stability_score, 0.8)  # 80% stability threshold

    def test_joint_limits(self):
        """Test that joints respect limits"""
        robot = self.validator.spawn_test_robot()

        for joint_name in robot.get_joint_names():
            pos = robot.get_joint_position(joint_name)
            limits = robot.get_joint_limits(joint_name)

            self.assertGreaterEqual(pos, limits.min_position)
            self.assertLessEqual(pos, limits.max_position)

if __name__ == '__main__':
    rclpy.init()
    unittest.main()
    rclpy.shutdown()
```

## Checkpoint Assessment

**To proceed to Chapter 2, you should be able to:**
✅ Create a Gazebo world with proper physics configuration
✅ Spawn a humanoid robot model in simulation
✅ Control robot joints using ROS 2 interfaces
✅ Implement basic balance and walking behaviors
✅ Validate simulation results against expected outcomes
✅ Debug common simulation issues

**Portfolio Project:** Build a complete simulation environment with:
- Custom world with varied terrain
- Humanoid robot model with proper URDF
- Balance controller to keep robot upright
- Basic walking gait implementation
- Automated testing framework

## Summary

Physics simulation in Gazebo provides the foundation for digital twin technology by:

1. **Realistic Physics**: Accurate modeling of gravity, collisions, and forces
2. **Interactive Environments**: Dynamic worlds that respond to robot actions
3. **Sensor Simulation**: Virtual sensors that mimic real hardware
4. **Control Interfaces**: ROS 2 integration for real control algorithms
5. **Validation Tools**: Methods to verify simulation accuracy

The key to effective simulation is balancing computational efficiency with physical accuracy. Start simple and gradually add complexity as needed. Always validate simulation results against real-world expectations.

**Next**: In Chapter 2, you'll learn how to enhance your simulation with high-fidelity visual environments using Unity for more realistic perception and interaction.
