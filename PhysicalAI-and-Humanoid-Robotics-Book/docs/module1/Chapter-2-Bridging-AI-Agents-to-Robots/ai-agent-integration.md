# Bridging AI Agents to Robots

This chapter focuses on connecting Python-based AI agents to ROS controllers using the rclpy library. You'll learn how to write ROS 2 nodes in Python, connect AI agents to ROS controllers, and implement the communication patterns needed to publish commands and subscribe to sensor data.

## Learning Objectives

By the end of this chapter, you will be able to:
- Write ROS 2 nodes in Python using rclpy
- Connect AI agents to ROS controllers
- Publish commands to robots from your AI agent
- Subscribe to sensor data from robots in your AI agent
- Implement the complete communication loop between AI agent and robot

## Introduction to rclpy

rclpy is the Python client library for ROS 2. It provides the standard ROS 2 APIs for creating nodes, publishers, subscribers, services, and actions. Using rclpy, you can integrate your Python-based AI algorithms with ROS 2's communication infrastructure.

### Key Concepts in rclpy

- **Node**: The basic execution unit in ROS 2. All communication is done through nodes.
- **Publisher**: Used to send messages to topics.
- **Subscriber**: Used to receive messages from topics.
- **Service Client**: Used to make requests to services.
- **Service Server**: Used to provide services to other nodes.
- **Action Client/Server**: Used for long-running tasks with feedback.

## Creating Your First AI Agent Bridge Node

Let's start by creating a simple bridge node that connects your AI agent to the ROS 2 ecosystem. This node will act as the interface between your AI logic and the robot's control systems.

### Basic Node Structure

```python
import rclpy
from rclpy.node import Node

class AIAgentBridge(Node):
    def __init__(self):
        super().__init__('ai_agent_bridge')
        # Initialize publishers, subscribers, and other components here
        self.get_logger().info('AI Agent Bridge node initialized')

def main(args=None):
    rclpy.init(args=args)
    ai_agent_bridge = AIAgentBridge()

    try:
        rclpy.spin(ai_agent_bridge)
    except KeyboardInterrupt:
        pass
    finally:
        ai_agent_bridge.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Publishing Commands to Robots

One of the primary functions of an AI agent is to send commands to robots. This is typically done through ROS topics using publishers.

### Command Topics

Common command topics include:
- `/cmd_vel` for velocity commands
- `/joint_commands` for joint position/effort commands
- `/move_base/goal` for navigation goals

### Example: Velocity Commands

```python
from geometry_msgs.msg import Twist

class AIAgentBridge(Node):
    def __init__(self):
        super().__init__('ai_agent_bridge')
        self.cmd_vel_publisher = self.create_publisher(Twist, '/cmd_vel', 10)

    def send_velocity_command(self, linear_x, angular_z):
        msg = Twist()
        msg.linear.x = linear_x
        msg.angular.z = angular_z
        self.cmd_vel_publisher.publish(msg)
```

## Subscribing to Sensor Data

Equally important is receiving sensor data from the robot to inform your AI agent's decisions.

### Common Sensor Topics

- `/scan` for LIDAR data
- `/camera/rgb/image_raw` for camera images
- `/imu/data` for inertial measurement unit data
- `/joint_states` for joint position/velocity/effort
- `/odom` for odometry data

### Example: Processing Sensor Data

```python
from sensor_msgs.msg import LaserScan

class AIAgentBridge(Node):
    def __init__(self):
        super().__init__('ai_agent_bridge')
        self.scan_subscription = self.create_subscription(
            LaserScan,
            '/scan',
            self.scan_callback,
            10
        )

    def scan_callback(self, msg):
        # Process LIDAR data here
        min_distance = min(msg.ranges)
        if min_distance < 1.0:  # If obstacle is closer than 1 meter
            self.get_logger().warn('Obstacle detected!')
```

## Complete AI Agent Example

Here's a complete example that demonstrates both publishing commands and subscribing to sensor data:

```python
#!/usr/bin/env python3
"""
AI Agent Bridge Example

This example demonstrates how to connect an AI agent to ROS 2,
publish commands to robots, and subscribe to sensor data.
"""

import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from sensor_msgs.msg import LaserScan


class AIAgentBridge(Node):
    def __init__(self):
        super().__init__('ai_agent_bridge')

        # Publisher for velocity commands
        self.cmd_vel_publisher = self.create_publisher(Twist, '/cmd_vel', 10)

        # Subscriber for LIDAR data
        self.scan_subscription = self.create_subscription(
            LaserScan,
            '/scan',
            self.scan_callback,
            10
        )

        # Timer for AI decision making
        self.timer = self.create_timer(0.1, self.ai_decision_loop)

        self.safety_distance = 1.0  # meters
        self.get_logger().info('AI Agent Bridge initialized')

    def scan_callback(self, msg):
        """Process incoming LIDAR data"""
        if len(msg.ranges) > 0:
            min_distance = min([r for r in msg.ranges if r > 0 and r < float('inf')], default=float('inf'))
            if min_distance < self.safety_distance:
                self.get_logger().warn(f'Obstacle detected at {min_distance:.2f}m')

    def ai_decision_loop(self):
        """Simple AI decision making"""
        msg = Twist()

        # Simple obstacle avoidance: if clear ahead, move forward
        # This is a placeholder - replace with your actual AI logic
        msg.linear.x = 0.5  # Move forward at 0.5 m/s
        msg.angular.z = 0.0  # No rotation

        self.cmd_vel_publisher.publish(msg)


def main(args=None):
    rclpy.init(args=args)
    ai_agent_bridge = AIAgentBridge()

    try:
        rclpy.spin(ai_agent_bridge)
    except KeyboardInterrupt:
        pass
    finally:
        ai_agent_bridge.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

## Advanced AI Agent Patterns

### Pattern 1: Connecting Large Language Models (LLMs) to Robots

**Real-World Use Case:** Voice-controlled robot that understands natural language commands like "pick up the red box" or "walk to the kitchen."

```python
import openai
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from std_msgs.msg import String

class LLMRobotController(Node):
    def __init__(self, api_key):
        super().__init__('llm_robot_controller')
        self.llm_client = openai.OpenAI(api_key=api_key)

        # Subscribe to voice commands
        self.voice_subscriber = self.create_subscription(
            String, '/voice_command', self.voice_callback, 10)

        # Publish robot commands
        self.cmd_publisher = self.create_publisher(Twist, '/cmd_vel', 10)
        self.get_logger().info('LLM Robot Controller ready')

    def voice_callback(self, msg):
        """Process natural language command"""
        command = msg.data
        self.get_logger().info(f'Processing command: {command}')

        # Use LLM to interpret command
        robot_command = self.interpret_command(command)

        # Execute the command
        self.execute_command(robot_command)

    def interpret_command(self, natural_language):
        """Use LLM to convert natural language to robot action"""
        prompt = f"""Convert this natural language command to robot actions:
        Command: {natural_language}

        Available actions:
        - move_forward(speed): Move forward at specified speed (0.0-1.0)
        - turn_left(angle): Turn left by specified angle (degrees)
        - stop(): Stop all movement

        Output format: action_name(parameter)
        Example: "walk forward slowly" → move_forward(0.3)
        """

        response = self.llm_client.chat.completions.create(
            model="gpt-4",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=50
        )

        return response.choices[0].message.content

    def execute_command(self, robot_command):
        """Execute parsed robot command"""
        if 'move_forward' in robot_command:
            # Extract speed from command like "move_forward(0.5)"
            speed = float(robot_command.split('(')[1].split(')')[0])
            twist = Twist()
            twist.linear.x = speed
            self.cmd_publisher.publish(twist)
            self.get_logger().info(f'Moving forward at {speed} m/s')

        elif 'stop' in robot_command:
            twist = Twist()
            twist.linear.x = 0.0
            twist.angular.z = 0.0
            self.cmd_publisher.publish(twist)
            self.get_logger().info('Stopping robot')
```

### Pattern 2: Multi-Sensor Fusion for AI Decisions

**Problem:** AI agents need to combine data from multiple sensors for robust decision-making.

```python
from sensor_msgs.msg import LaserScan, Image, Imu
from cv_bridge import CvBridge
import cv2
import numpy as np

class MultiSensorAI(Node):
    def __init__(self):
        super().__init__('multi_sensor_ai')

        # Subscribe to multiple sensors
        self.scan_sub = self.create_subscription(
            LaserScan, '/scan', self.scan_callback, 10)
        self.camera_sub = self.create_subscription(
            Image, '/camera/image_raw', self.camera_callback, 10)
        self.imu_sub = self.create_subscription(
            Imu, '/imu/data', self.imu_callback, 10)

        self.cv_bridge = CvBridge()
        self.sensor_data = {
            'lidar': None,
            'camera': None,
            'imu': None
        }

        # Decision timer
        self.timer = self.create_timer(0.1, self.fusion_decision)

    def scan_callback(self, msg):
        self.sensor_data['lidar'] = {
            'ranges': msg.ranges,
            'min_distance': min([r for r in msg.ranges if r > 0])
        }

    def camera_callback(self, msg):
        cv_image = self.cv_bridge.imgmsg_to_cv2(msg, "bgr8")
        # Simple object detection (in reality, use ML model)
        gray = cv2.cvtColor(cv_image, cv2.COLOR_BGR2GRAY)
        edges = cv2.Canny(gray, 100, 200)
        edge_count = np.sum(edges > 0)
        self.sensor_data['camera'] = {'edge_count': edge_count}

    def imu_callback(self, msg):
        orientation = msg.orientation
        linear_accel = msg.linear_acceleration
        self.sensor_data['imu'] = {
            'orientation': orientation,
            'acceleration': linear_accel
        }

    def fusion_decision(self):
        """Fuse sensor data to make decisions"""
        if None in self.sensor_data.values():
            return  # Wait for all sensors

        # Simple fusion logic
        lidar_min = self.sensor_data['lidar']['min_distance']
        camera_edges = self.sensor_data['camera']['edge_count']

        if lidar_min < 0.5 and camera_edges > 10000:
            self.get_logger().warning('Obstacle detected with high confidence!')
        elif lidar_min < 0.5 or camera_edges > 10000:
            self.get_logger().info('Possible obstacle - proceed with caution')
```

### Pattern 3: State Machine for AI Behavior

**Use Case:** Robot needs different behaviors for different situations (exploring, approaching, grasping).

```python
from enum import Enum, auto

class RobotState(Enum):
    IDLE = auto()
    EXPLORING = auto()
    APPROACHING = auto()
    GRASPING = auto()
    RETURNING = auto()

class StateBasedAI(Node):
    def __init__(self):
        super().__init__('state_based_ai')
        self.state = RobotState.IDLE
        self.target_object = None

        # Subscribers
        self.object_sub = self.create_subscription(
            String, '/detected_objects', self.object_callback, 10)

        # Publishers
        self.cmd_pub = self.create_publisher(Twist, '/cmd_vel', 10)

        # State machine timer
        self.timer = self.create_timer(0.5, self.state_machine_update)

    def object_callback(self, msg):
        """Receive detected objects from perception system"""
        if self.state == RobotState.EXPLORING:
            self.target_object = msg.data
            self.state = RobotState.APPROACHING
            self.get_logger().info(f'Found {self.target_object}, approaching...')

    def state_machine_update(self):
        """Main state machine logic"""
        if self.state == RobotState.IDLE:
            # Start exploring
            self.state = RobotState.EXPLORING
            self.get_logger().info('Starting exploration')

        elif self.state == RobotState.EXPLORING:
            # Random walk exploration
            twist = Twist()
            twist.linear.x = 0.3
            twist.angular.z = 0.1
            self.cmd_pub.publish(twist)

        elif self.state == RobotState.APPROACHING:
            # Move toward target
            twist = Twist()
            twist.linear.x = 0.2
            twist.angular.z = 0.0
            self.cmd_pub.publish(twist)

            # Check if close enough to grasp
            if self.check_close_to_target():
                self.state = RobotState.GRASPING
                self.get_logger().info('Close enough, starting grasp...')

        elif self.state == RobotState.GRASPING:
            # Execute grasp sequence
            self.execute_grasp()
            self.state = RobotState.RETURNING

        elif self.state == RobotState.RETURNING:
            # Return to start
            twist = Twist()
            twist.linear.x = -0.3  # Move backward
            self.cmd_pub.publish(twist)
```

### Pattern 4: Error Handling and Recovery

**Critical for real-world deployment:** AI agents must handle sensor failures and unexpected situations.

```python
class ResilientAI(Node):
    def __init__(self):
        super().__init__('resilient_ai')
        self.sensor_timeouts = {
            'lidar': 0,
            'camera': 0,
            'imu': 0
        }
        self.max_timeout = 5.0  # 5 seconds

        # Sensor subscriptions with timeout tracking
        self.scan_sub = self.create_subscription(
            LaserScan, '/scan', self.scan_callback, 10)

        self.timer = self.create_timer(1.0, self.check_sensor_health)

    def scan_callback(self, msg):
        self.sensor_timeouts['lidar'] = 0  # Reset timeout

    def check_sensor_health(self):
        """Monitor sensor health and implement fallbacks"""
        current_time = self.get_clock().now()

        # Check each sensor
        for sensor, timeout in self.sensor_timeouts.items():
            timeout += 1.0  # Add 1 second since last check

            if timeout > self.max_timeout:
                self.get_logger().error(f'{sensor} timeout - implementing fallback')
                self.activate_fallback_mode(sensor)
            else:
                self.sensor_timeouts[sensor] = timeout

    def activate_fallback_mode(self, failed_sensor):
        """Activate appropriate fallback strategy"""
        if failed_sensor == 'lidar':
            # Use camera-based obstacle detection
            self.get_logger().info('Switching to camera-only navigation')
        elif failed_sensor == 'camera':
            # Use LIDAR-only navigation
            self.get_logger().info('Switching to LIDAR-only navigation')
        else:
            # Conservative slow movement
            self.get_logger().warning('Multiple sensors failed - entering safe mode')
```

## Integration Patterns in Production Systems

### Pattern 5: Multi-Agent Coordination

```python
class MultiAgentCoordinator(Node):
    def __init__(self):
        super().__init__('multi_agent_coordinator')

        # Simulate multiple AI agents
        self.agents = {
            'navigation': NavigationAgent(),
            'perception': PerceptionAgent(),
            'manipulation': ManipulationAgent()
        }

        # Coordination logic
        self.timer = self.create_timer(0.2, self.coordinate_agents)

    def coordinate_agents(self):
        """Coordinate multiple AI agents"""
        # Get perceptions
        objects = self.agents['perception'].get_detected_objects()

        # Plan navigation
        if objects:
            target = objects[0]
            path = self.agents['navigation'].plan_path(target)

            # Execute manipulation if at target
            if self.agents['navigation'].at_target():
                self.agents['manipulation'].execute_grasp(target)
```

### Pattern 6: Learning from Human Demonstrations

```python
class LearningFromDemonstration(Node):
    def __init__(self):
        super().__init__('lfd_agent')

        # Record human demonstrations
        self.demonstrations = []
        self.recording = False

        # Subscribe to human control inputs
        self.joy_sub = self.create_subscription(
            Joy, '/joy', self.joy_callback, 10)

        # ML model for learning (simplified)
        self.model = self.create_simple_model()

    def joy_callback(self, msg):
        """Record human joystick inputs as demonstrations"""
        if self.recording:
            demo = {
                'state': self.get_current_state(),
                'action': self.extract_action(msg),
                'reward': 0  # Would be calculated
            }
            self.demonstrations.append(demo)

    def learn_from_demos(self):
        """Learn policy from demonstrations"""
        if len(self.demonstrations) > 100:
            self.get_logger().info('Training on demonstrations...')
            # Train ML model here
            self.model.train(self.demonstrations)
```

## Real-World Case Study: Warehouse Robot AI

**Problem:** Autonomous robot needs to navigate warehouse, pick items, and avoid humans.

**Solution Architecture:**
```
┌─────────────────────────────────────────┐
│           High-Level Planner            │
│ (LLM for natural language task parsing) │
├─────────────────────────────────────────┤
│          Task Decomposer                │
│ (Breaks tasks into sub-goals)           │
├─────────────────────────────────────────┤
│      Navigation & Obstacle Avoidance    │
│ (LIDAR + camera fusion, state machine)  │
├─────────────────────────────────────────┤
│          Manipulation Controller         │
│ (Arm control, grasp planning)           │
└─────────────────────────────────────────┘
```

**Implementation Snippet:**
```python
class WarehouseRobotAI(Node):
    def __init__(self):
        super().__init__('warehouse_robot_ai')

        # Multi-modal perception
        self.perception = MultiSensorPerception()

        # Hierarchical planning
        self.planner = HierarchicalPlanner()

        # Safety monitor
        self.safety = SafetyMonitor()

        # Main execution loop
        self.timer = self.create_timer(0.1, self.execute_task)

    def execute_task(self, task_description):
        """Execute a warehouse task"""
        # 1. Parse task with LLM
        parsed_task = self.llm_parse(task_description)

        # 2. Generate plan
        plan = self.planner.generate_plan(parsed_task)

        # 3. Execute with safety checks
        for step in plan:
            if self.safety.check_safe(step):
                self.execute_step(step)
            else:
                self.replan_with_constraints(step)
```

## Practical Exercises

### Exercise 1: LLM-Controlled Navigation
**Task:** Create a voice-controlled robot that understands:
1. "Move forward 2 meters"
2. "Turn right 90 degrees"
3. "Stop"
4. "Go to the red door"

**Requirements:**
- Use OpenAI API or local LLM
- Implement safety limits (max speed, obstacle detection)
- Add confirmation feedback ("Moving forward 2 meters")

### Exercise 2: Multi-Sensor Obstacle Avoidance
**Task:** Build an AI agent that fuses:
- LIDAR for distance measurements
- Camera for object classification
- IMU for robot orientation

**Challenge:** Create a confidence score for obstacle detection that combines all sensors.

### Exercise 3: State-Based Task Execution
**Task:** Implement a state machine for "Fetch and Deliver":
1. **IDLE**: Wait for command
2. **NAVIGATE_TO_ITEM**: Move to item location
3. **PICK_ITEM**: Grasp item
4. **NAVIGATE_TO_DESTINATION**: Move to delivery point
5. **PLACE_ITEM**: Release item
6. **RETURN_HOME**: Go back to start

### Exercise 4: Fault-Tolerant AI
**Task:** Create an AI agent that handles:
- Sensor failures (LIDAR disconnection)
- Communication timeouts
- Unexpected obstacles
- Low battery situations

**Requirement:** Implement at least 3 fallback strategies.

## Performance Optimization Tips

### Tip 1: Async Processing
```python
import asyncio

class AsyncAI(Node):
    async def process_sensor_data(self):
        """Process sensors without blocking"""
        while rclpy.ok():
            # Async sensor reading
            lidar_data = await self.get_lidar_async()
            camera_data = await self.get_camera_async()

            # Fuse data
            decision = await self.make_decision_async(lidar_data, camera_data)

            # Execute
            await self.execute_decision_async(decision)
```

### Tip 2: Message Filtering
```python
from message_filters import ApproximateTimeSynchronizer, Subscriber

# Sync multiple sensor messages
scan_sub = Subscriber(self, LaserScan, '/scan')
image_sub = Subscriber(self, Image, '/camera/image_raw')

ts = ApproximateTimeSynchronizer([scan_sub, image_sub], queue_size=10, slop=0.1)
ts.registerCallback(self.sync_callback)
```

### Tip 3: Computational Budgeting
```python
class BudgetedAI(Node):
    def __init__(self):
        self.computation_budget = 0.1  # 100ms per cycle

    def decision_cycle(self):
        start_time = time.time()

        # Prioritized processing
        tasks = [
            (self.safety_check, 0.02),  # 20ms for safety
            (self.obstacle_avoidance, 0.05),  # 50ms for navigation
            (self.task_planning, 0.03),  # 30ms for planning
        ]

        for task, budget in tasks:
            if time.time() - start_time < self.computation_budget:
                task()
```

## Debugging AI Agent Integration

### Common Issues and Solutions:
1. **High Latency**: Use async processing, message filtering
2. **Sensor Data Mismatch**: Implement time synchronization
3. **Command Overload**: Rate limit commands, use action servers
4. **State Confusion**: Add comprehensive logging, state visualization
5. **LLM Hallucinations**: Add validation layers, safety checks

### Debugging Commands:
```bash
# Monitor AI agent performance
ros2 topic hz /ai_decisions

# Check computation time
ros2 param get /ai_agent computation_time

# View state transitions
ros2 topic echo /ai_state

# Test with simulated sensor data
ros2 bag play sensor_data.bag
```

## Checkpoint Assessment

**To proceed to Chapter 3, you should be able to:**
✅ Connect an AI model (LLM or ML) to ROS 2
✅ Fuse data from at least 2 sensor types
✅ Implement a state machine for robot behavior
✅ Handle at least one type of error/failure
✅ Optimize AI agent performance for real-time operation

**Production-Ready Checklist:**
- [ ] AI agent runs reliably for 24+ hours
- [ ] Handles all expected sensor failures
- [ ] Meets real-time performance requirements
- [ ] Passes safety validation tests
- [ ] Documentation for integration and maintenance

## Summary

Bridging AI agents to robots requires more than just connecting publishers and subscribers. It involves:

1. **Intelligent Communication**: Using appropriate patterns (topics, services, actions)
2. **Multi-Modal Perception**: Fusing LIDAR, cameras, IMUs, etc.
3. **Robust Decision Making**: State machines, error handling, fallbacks
4. **Performance Optimization**: Async processing, computation budgeting
5. **Safety Integration**: Validation layers, emergency stops

The most successful AI-robot integrations follow a **layered architecture**:
- **Layer 1**: Raw sensor processing (fast, reliable)
- **Layer 2**: Perception fusion (combines multiple sensors)
- **Layer 3**: Decision making (AI/ML models)
- **Layer 4**: Safety monitoring (overrides unsafe decisions)
- **Layer 5**: Human interaction (LLMs, voice, interfaces)

**Remember**: Your AI agent is only as good as its connection to the physical world. Spend as much time on the integration layer as you do on the AI algorithms themselves.

**Next**: In Chapter 3, you'll learn how to model the physical robot body with URDF - essential for your AI agent to understand what it's controlling.