# ROS 2 Integration for Voice Commands

## Connecting Voice Processing to ROS 2 Architecture

This document details how the voice command processing system integrates with the ROS 2 architecture established in Module 1, enabling seamless communication between voice input and robotic action.

## Overview of ROS 2 Integration

The VLA voice processing system integrates with ROS 2 through:

1. **Message Passing**: Using ROS 2 topics for voice data transmission
2. **Service Calls**: Providing voice processing services
3. **Action Servers**: Managing long-running voice processing tasks
4. **Parameter Management**: Configuring voice processing parameters

## Message Definitions

### Voice Command Message

Define a custom message for voice commands:

```python
# vla_interfaces/msg/VoiceCommand.msg
"""
string text                     # The transcribed text
float32 asr_confidence         # Automatic Speech Recognition confidence
float32 intent_confidence      # Intent extraction confidence
float32 overall_confidence     # Overall command confidence
bool requires_confirmation     # Whether confirmation is needed
string action_type             # Type of action (navigate, manipulate, etc.)
string primary_object          # Primary object mentioned
string target_location         # Target location
string[] secondary_objects     # Additional objects
builtin_interfaces/Time timestamp
"""
```

### Audio Data Message

For raw audio transmission:

```python
# vla_interfaces/msg/AudioData.msg
"""
uint8[] data                   # Raw audio samples
uint32 sample_rate            # Sampling rate in Hz
uint8 bits_per_sample         # Bits per sample (e.g., 16)
uint8 channels                # Number of channels (1 for mono, 2 for stereo)
builtin_interfaces/Time timestamp
"""
```

### Voice Processing Status

For reporting processing status:

```python
# vla_interfaces/msg/VoiceStatus.msg
"""
uint8 LISTENING=0
uint8 PROCESSING=1
uint8 RECOGNIZED=2
uint8 ERROR=3

uint8 status                  # Current status
string current_command        # Currently processing command
float32 processing_progress   # Processing progress (0.0-1.0)
builtin_interfaces/Time timestamp
"""
```

## Node Implementation

### Voice Processing Node

Implement the main voice processing node:

```python
import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, DurabilityPolicy
from std_msgs.msg import String
from sensor_msgs.msg import AudioData
from vla_interfaces.msg import VoiceCommand, VoiceStatus
import threading
import queue
import time

class VoiceProcessingNode(Node):
    def __init__(self):
        super().__init__('voice_processing_node')

        # Configuration parameters
        self.declare_parameter('asr_confidence_threshold', 0.7)
        self.declare_parameter('intent_confidence_threshold', 0.6)
        self.declare_parameter('overall_confidence_threshold', 0.75)
        self.declare_parameter('whisper_model_size', 'small')

        # Get parameters
        self.asr_threshold = self.get_parameter('asr_confidence_threshold').value
        self.intent_threshold = self.get_parameter('intent_confidence_threshold').value
        self.overall_threshold = self.get_parameter('overall_confidence_threshold').value

        # Publishers
        qos_profile = QoSProfile(depth=10)
        qos_profile.durability = DurabilityPolicy.TRANSIENT_LOCAL

        self.voice_cmd_pub = self.create_publisher(VoiceCommand, 'vla/voice_commands', qos_profile)
        self.status_pub = self.create_publisher(VoiceStatus, 'vla/voice_status', 10)
        self.debug_pub = self.create_publisher(String, 'vla/voice_debug', 10)

        # Subscribers
        self.audio_sub = self.create_subscription(
            AudioData,
            'audio/input',
            self.audio_callback,
            10
        )

        # Internal state
        self.audio_queue = queue.Queue()
        self.processing_active = False
        self.voice_processor = self.initialize_voice_processor()

        # Start processing thread
        self.processing_thread = threading.Thread(target=self.process_audio_loop)
        self.processing_thread.daemon = True
        self.processing_thread.start()

    def initialize_voice_processor(self):
        """Initialize the voice processing components"""
        # This would initialize Whisper model and other components
        from whisper_processor import WhisperProcessor
        return WhisperProcessor(model_size=self.get_parameter('whisper_model_size').value)

    def audio_callback(self, msg):
        """Handle incoming audio data"""
        # Add audio data to processing queue
        self.audio_queue.put({
            'data': msg.data,
            'sample_rate': msg.sample_rate,
            'timestamp': msg.timestamp
        })

        # Update status
        status_msg = VoiceStatus()
        status_msg.status = VoiceStatus.PROCESSING
        status_msg.current_command = "Receiving audio"
        status_msg.timestamp = self.get_clock().now().to_msg()
        self.status_pub.publish(status_msg)

    def process_audio_loop(self):
        """Continuous audio processing loop"""
        while rclpy.ok():
            try:
                if not self.audio_queue.empty():
                    audio_packet = self.audio_queue.get(timeout=0.1)

                    # Process audio
                    self.get_logger().info("Processing audio packet")
                    result = self.voice_processor.process_audio(
                        audio_packet['data'],
                        audio_packet['sample_rate']
                    )

                    if result and result.confidence > self.asr_threshold:
                        # Extract intent
                        intent = self.extract_intent(result.text)

                        # Create voice command message
                        cmd_msg = self.create_voice_command_msg(result, intent)

                        # Publish command
                        self.voice_cmd_pub.publish(cmd_msg)

                        # Update status
                        status_msg = VoiceStatus()
                        status_msg.status = VoiceStatus.RECOGNIZED
                        status_msg.current_command = result.text
                        status_msg.timestamp = self.get_clock().now().to_msg()
                        self.status_pub.publish(status_msg)

                        # Debug output
                        debug_msg = String()
                        debug_msg.data = f"Recognized: {result.text} (confidence: {cmd_msg.overall_confidence})"
                        self.debug_pub.publish(debug_msg)

            except queue.Empty:
                time.sleep(0.01)  # Small delay to prevent busy waiting
            except Exception as e:
                self.get_logger().error(f"Error in audio processing: {e}")
                status_msg = VoiceStatus()
                status_msg.status = VoiceStatus.ERROR
                status_msg.current_command = str(e)
                status_msg.timestamp = self.get_clock().now().to_msg()
                self.status_pub.publish(status_msg)

    def extract_intent(self, text):
        """Extract intent from recognized text"""
        # Import intent extraction from Chapter 1
        from intent_extraction import extract_intent
        return extract_intent(text)

    def create_voice_command_msg(self, asr_result, intent):
        """Create VoiceCommand message from processing results"""
        cmd_msg = VoiceCommand()
        cmd_msg.text = asr_result.text
        cmd_msg.asr_confidence = asr_result.confidence
        cmd_msg.intent_confidence = intent.confidence
        cmd_msg.overall_confidence = self.calculate_overall_confidence(asr_result.confidence, intent.confidence)
        cmd_msg.requires_confirmation = cmd_msg.overall_confidence < self.overall_threshold
        cmd_msg.action_type = intent.action_type.value
        cmd_msg.primary_object = intent.primary_object or ""
        cmd_msg.target_location = intent.target_location or ""
        cmd_msg.secondary_objects = intent.secondary_objects
        cmd_msg.timestamp = self.get_clock().now().to_msg()

        return cmd_msg

    def calculate_overall_confidence(self, asr_conf, intent_conf):
        """Calculate overall confidence score"""
        return (asr_conf * 0.6 + intent_conf * 0.4)  # Weighted average
```

## Service Integration

### Voice Processing Service

Implement a service for on-demand voice processing:

```python
from vla_interfaces.srv import ProcessVoiceCommand
from vla_interfaces.msg import VoiceCommand

class VoiceProcessingService(Node):
    def __init__(self):
        super().__init__('voice_processing_service')

        # Create service
        self.service = self.create_service(
            ProcessVoiceCommand,
            'process_voice_command',
            self.process_voice_command_callback
        )

        # Initialize processor
        self.voice_processor = self.initialize_voice_processor()

    def process_voice_command_callback(self, request, response):
        """Process voice command via service call"""
        try:
            # Process the audio data from request
            result = self.voice_processor.process_audio(
                request.audio_data,
                request.sample_rate
            )

            if result and result.confidence > 0.5:  # Basic threshold
                # Extract intent
                intent = self.extract_intent(result.text)

                # Create response
                response.success = True
                response.recognized_text = result.text
                response.confidence = result.confidence
                response.action_type = intent.action_type.value
                response.primary_object = intent.primary_object or ""
                response.target_location = intent.target_location or ""

                # Log successful processing
                self.get_logger().info(f"Processed command: {result.text}")
            else:
                response.success = False
                response.error_message = "Could not recognize speech"

        except Exception as e:
            response.success = False
            response.error_message = str(e)
            self.get_logger().error(f"Error processing voice command: {e}")

        return response
```

## Action Server Integration

### Voice Command Action Server

For managing complex voice command workflows:

```python
from rclpy.action import ActionServer
from vla_interfaces.action import ExecuteVoiceCommand
from vla_interfaces.msg import VoiceCommand

class VoiceCommandActionServer(Node):
    def __init__(self):
        super().__init__('voice_command_action_server')

        # Create action server
        self._action_server = ActionServer(
            self,
            ExecuteVoiceCommand,
            'execute_voice_command',
            self.execute_voice_command_callback
        )

        # Publishers for intermediate results
        self.feedback_pub = self.create_publisher(
            ExecuteVoiceCommand.Feedback,
            'execute_voice_command/_action/feedback',
            10
        )

        self.result_pub = self.create_publisher(
            ExecuteVoiceCommand.Result,
            'execute_voice_command/_action/result',
            10
        )

    def execute_voice_command_callback(self, goal_handle):
        """Execute voice command with feedback"""
        self.get_logger().info(f"Executing voice command: {goal_handle.request.command.text}")

        feedback_msg = ExecuteVoiceCommand.Feedback()
        result = ExecuteVoiceCommand.Result()

        try:
            # Validate command confidence
            if goal_handle.request.command.overall_confidence < 0.75:
                if goal_handle.request.command.requires_confirmation:
                    # Request user confirmation
                    feedback_msg.status = "waiting_for_confirmation"
                    goal_handle.publish_feedback(feedback_msg)

                    # Wait for confirmation (simplified)
                    confirmed = self.wait_for_user_confirmation(goal_handle.request.command)

                    if not confirmed:
                        result.success = False
                        result.message = "Command not confirmed by user"
                        return result
                else:
                    result.success = False
                    result.message = "Command confidence too low"
                    return result

            # Execute the command based on type
            command = goal_handle.request.command
            if command.action_type == "navigate":
                success = self.execute_navigation(command.target_location)
            elif command.action_type == "manipulate":
                success = self.execute_manipulation(command.primary_object)
            else:
                success = self.execute_generic_action(command)

            if success:
                result.success = True
                result.message = "Command executed successfully"
            else:
                result.success = False
                result.message = "Command execution failed"

        except Exception as e:
            result.success = False
            result.message = f"Error executing command: {str(e)}"
            self.get_logger().error(f"Error in voice command execution: {e}")

        return result

    def wait_for_user_confirmation(self, command):
        """Wait for user confirmation of command"""
        # In a real implementation, this would wait for user input
        # This is a simplified version
        import time
        time.sleep(2)  # Simulate waiting for confirmation
        return True  # Simulate user said yes

    def execute_navigation(self, location):
        """Execute navigation command"""
        # This would call navigation action client
        # Implementation depends on navigation stack
        self.get_logger().info(f"Navigating to {location}")
        return True

    def execute_manipulation(self, object_name):
        """Execute manipulation command"""
        # This would call manipulation action client
        self.get_logger().info(f"Manipulating {object_name}")
        return True

    def execute_generic_action(self, command):
        """Execute generic action"""
        self.get_logger().info(f"Executing generic action: {command.action_type}")
        return True
```

## Parameter Configuration

### YAML Configuration

Create configuration files for voice processing parameters:

```yaml
# config/voice_processing_params.yaml
voice_processing_node:
  ros__parameters:
    asr_confidence_threshold: 0.7
    intent_confidence_threshold: 0.6
    overall_confidence_threshold: 0.75
    whisper_model_size: "small"
    vad_threshold: 0.3
    silence_duration_threshold: 1.0
    audio_buffer_size: 1024
    processing_rate: 10.0
    enable_noise_suppression: true
    enable_beamforming: false
    microphone_channel: 0
    audio_device_index: -1
```

### Launch File

Create a launch file to start the voice processing system:

```python
# launch/voice_processing.launch.py
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        # Declare launch arguments
        DeclareLaunchArgument(
            'config_file',
            default_value='/path/to/config/voice_processing_params.yaml',
            description='Path to parameter configuration file'
        ),

        # Voice processing node
        Node(
            package='vla_voice_processing',
            executable='voice_processing_node',
            name='voice_processing_node',
            parameters=[LaunchConfiguration('config_file')],
            output='screen'
        ),

        # Voice processing service
        Node(
            package='vla_voice_processing',
            executable='voice_processing_service',
            name='voice_processing_service',
            parameters=[LaunchConfiguration('config_file')],
            output='screen'
        ),

        # Voice command action server
        Node(
            package='vla_voice_processing',
            executable='voice_command_action_server',
            name='voice_command_action_server',
            parameters=[LaunchConfiguration('config_file')],
            output='screen'
        )
    ])
```

## Quality of Service (QoS) Settings

Configure appropriate QoS settings for voice data:

```python
from rclpy.qos import QoSProfile, ReliabilityPolicy, DurabilityPolicy, HistoryPolicy

# For real-time audio data
audio_qos = QoSProfile(
    depth=1,
    reliability=ReliabilityPolicy.RELIABLE,
    durability=DurabilityPolicy.VOLATILE,
    history=HistoryPolicy.KEEP_LAST
)

# For voice commands (may need to be kept for late-joining nodes)
command_qos = QoSProfile(
    depth=10,
    reliability=ReliabilityPolicy.BEST_EFFORT,
    durability=DurabilityPolicy.TRANSIENT_LOCAL,
    history=HistoryPolicy.KEEP_LAST
)

# For status updates
status_qos = QoSProfile(
    depth=5,
    reliability=ReliabilityPolicy.BEST_EFFORT,
    durability=DurabilityPolicy.VOLATILE,
    history=HistoryPolicy.KEEP_LAST
)
```

## Integration with Existing ROS 2 Infrastructure

### Connecting to Navigation Stack

Integrate voice commands with Navigation2:

```python
from nav2_msgs.action import NavigateToPose
from rclpy.action import ActionClient

class VoiceNavigationIntegration:
    def __init__(self, node):
        self.node = node
        self.nav_client = ActionClient(node, NavigateToPose, 'navigate_to_pose')

        # Subscribe to voice commands
        self.voice_sub = node.create_subscription(
            VoiceCommand,
            'vla/voice_commands',
            self.voice_command_callback,
            10
        )

    def voice_command_callback(self, msg):
        """Handle voice commands for navigation"""
        if msg.action_type == 'navigate' and msg.overall_confidence > 0.75:
            self.execute_navigation_command(msg)

    def execute_navigation_command(self, voice_cmd):
        """Execute navigation based on voice command"""
        # Convert location name to pose (would use a location database)
        pose = self.get_pose_for_location(voice_cmd.target_location)

        if pose:
            goal_msg = NavigateToPose.Goal()
            goal_msg.pose = pose

            self.nav_client.wait_for_server()
            future = self.nav_client.send_goal_async(goal_msg)
            future.add_done_callback(self.navigation_done_callback)
        else:
            self.node.get_logger().warn(f"Unknown location: {voice_cmd.target_location}")

    def get_pose_for_location(self, location_name):
        """Get pose for named location"""
        # This would query a location database
        location_poses = {
            'kitchen': self.create_pose(2.5, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0),
            'living_room': self.create_pose(0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0),
            'bedroom': self.create_pose(-1.5, 2.0, 0.0, 0.0, 0.0, 0.0, 1.0)
        }

        return location_poses.get(location_name.lower().replace(' ', '_'))

    def create_pose(self, x, y, z, ox, oy, oz, ow):
        """Create a pose message"""
        from geometry_msgs.msg import PoseStamped
        pose = PoseStamped()
        pose.pose.position.x = x
        pose.pose.position.y = y
        pose.pose.position.z = z
        pose.pose.orientation.x = ox
        pose.pose.position.y = oy
        pose.pose.orientation.z = oz
        pose.pose.orientation.w = ow
        return pose
```

This integration provides a complete framework for connecting voice processing to the ROS 2 ecosystem, enabling robots to receive, process, and act upon voice commands while maintaining the modularity and flexibility that ROS 2 provides.