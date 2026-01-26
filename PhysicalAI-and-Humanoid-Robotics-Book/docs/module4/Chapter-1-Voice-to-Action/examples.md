# Practical Examples and Code Snippets

## Voice Command Processing Examples

This document provides practical examples of voice command processing in the Vision-Language-Action system, including code snippets and real-world scenarios.

## Example 1: Simple Navigation Command

### Voice Command: "Go to the kitchen"

#### Processing Flow
```python
# 1. Audio input and speech recognition
audio_input = capture_audio()  # Captures audio from robot's microphones
transcription = whisper_model.transcribe(audio_input)
print(f"Transcription: {transcription}")
# Output: "Go to the kitchen"

# 2. Confidence assessment
asr_confidence = calculate_asr_confidence(transcription)
print(f"ASR Confidence: {asr_confidence:.2f}")
# Output: 0.92

# 3. Intent extraction
intent = extract_intent(transcription.text)
print(f"Action Type: {intent.action_type}")
print(f"Target Location: {intent.target_location}")
# Output: Action Type: navigate, Target Location: kitchen

# 4. Confidence calculation
intent_confidence = calculate_intent_confidence(intent, transcription.text)
overall_confidence = calculate_overall_confidence(
    asr_confidence,
    intent_confidence,
    audio_quality=0.9,
    semantic_validity=0.8
)
print(f"Overall Confidence: {overall_confidence:.2f}")
# Output: 0.89

# 5. Validation and execution
if should_execute_command(overall_confidence):
    execute_navigation(intent.target_location)
else:
    request_clarification(transcription.text)
```

### ROS 2 Integration
```python
import rclpy
from rclpy.node import Node
from vla_interfaces.msg import VoiceCommand
from geometry_msgs.msg import Pose
from nav2_msgs.action import NavigateToPose
from rclpy.action import ActionClient

class VoiceNavigationNode(Node):
    def __init__(self):
        super().__init__('voice_navigation_node')

        # Subscribe to voice commands
        self.voice_sub = self.create_subscription(
            VoiceCommand,
            'voice_commands',
            self.voice_command_callback,
            10
        )

        # Create navigation action client
        self.nav_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')

        # Location mapping
        self.location_poses = {
            'kitchen': Pose(position={'x': 2.5, 'y': 1.0, 'z': 0.0}),
            'living room': Pose(position={'x': 0.0, 'y': 0.0, 'z': 0.0}),
            'bedroom': Pose(position={'x': -1.5, 'y': 2.0, 'z': 0.0})
        }

    def voice_command_callback(self, msg):
        """Process incoming voice commands"""
        if msg.action_type == 'navigate' and msg.overall_confidence > 0.75:
            self.navigate_to_location(msg.target_location)
        elif msg.requires_confirmation:
            self.request_user_confirmation(msg)

    def navigate_to_location(self, location_name):
        """Execute navigation to specified location"""
        if location_name in self.location_poses:
            goal_msg = NavigateToPose.Goal()
            goal_msg.pose = self.location_poses[location_name]

            self.nav_client.wait_for_server()
            future = self.nav_client.send_goal_async(goal_msg)
            future.add_done_callback(self.navigation_done_callback)
        else:
            self.get_logger().info(f"Unknown location: {location_name}")

    def navigation_done_callback(self, future):
        """Handle navigation completion"""
        result = future.result()
        if result:
            self.get_logger().info("Navigation completed successfully")
        else:
            self.get_logger().info("Navigation failed")
```

## Example 2: Object Manipulation Command

### Voice Command: "Pick up the red ball"

#### Processing Flow
```python
# 1. Audio input and speech recognition
transcription = whisper_model.transcribe(audio_input)
print(f"Transcription: {transcription.text}")
# Output: "Pick up the red ball"

# 2. Intent extraction
intent = extract_intent(transcription.text)
print(f"Action Type: {intent.action_type}")
print(f"Primary Object: {intent.primary_object}")
print(f"Color Attribute: {intent.parameters.get('color', 'unknown')}")
# Output: Action Type: manipulate, Primary Object: ball, Color Attribute: red

# 3. Validation with vision system
vision_validation = validate_with_vision(intent, vision_system)
print(f"Vision Validation: {vision_validation:.2f}")
# Output: 0.7 (if red ball is visible)

# 4. Execute manipulation
if overall_confidence > 0.8 and vision_validation > 0.6:
    execute_manipulation(intent)
```

### ROS 2 Manipulation Integration
```python
from rclpy.action import ActionClient
from moveit_msgs.action import MoveGroup
from vla_interfaces.msg import ObjectDetection

class VoiceManipulationNode(Node):
    def __init__(self):
        super().__init__('voice_manipulation_node')

        # Subscribe to voice commands
        self.voice_sub = self.create_subscription(
            VoiceCommand,
            'voice_commands',
            self.voice_command_callback,
            10
        )

        # Subscribe to object detections
        self.detection_sub = self.create_subscription(
            ObjectDetection,
            'object_detections',
            self.detection_callback,
            10
        )

        # Action client for manipulation
        self.manip_client = ActionClient(self, MoveGroup, 'move_group')

        # Store detected objects
        self.detected_objects = {}

    def detection_callback(self, msg):
        """Update detected objects"""
        for obj in msg.objects:
            self.detected_objects[obj.name] = {
                'position': obj.position,
                'color': obj.color,
                'size': obj.size
            }

    def voice_command_callback(self, msg):
        """Process manipulation commands"""
        if msg.action_type == 'manipulate' and msg.overall_confidence > 0.8:
            self.execute_grasp_command(msg)

    def execute_grasp_command(self, voice_cmd):
        """Execute object grasping based on voice command"""
        # Find object that matches the description
        target_obj = self.find_matching_object(
            voice_cmd.primary_object,
            voice_cmd.parameters.get('color')
        )

        if target_obj:
            self.grasp_object(target_obj)
        else:
            self.request_clarification(f"Could not find {voice_cmd.primary_object}")

    def find_matching_object(self, obj_name, color=None):
        """Find object matching description"""
        for name, obj_info in self.detected_objects.items():
            if obj_name.lower() in name.lower():
                if color and color.lower() != obj_info['color'].lower():
                    continue
                return obj_info
        return None
```

## Example 3: Complex Multi-Step Command

### Voice Command: "Go to the table, pick up the blue cup, and bring it to me"

#### Processing Flow
```python
# 1. Complex command parsing
transcription = "Go to the table, pick up the blue cup, and bring it to me"

# 2. Task decomposition
tasks = decompose_complex_command(transcription)
print(f"Decomposed tasks: {tasks}")
# Output: [
#   {"action": "navigate", "target": "table"},
#   {"action": "manipulate", "target": "blue cup", "operation": "grasp"},
#   {"action": "navigate", "target": "user", "relative": True}
# ]

# 3. Sequential execution
for task in tasks:
    if task['action'] == 'navigate':
        execute_navigation(task['target'])
    elif task['action'] == 'manipulate':
        execute_manipulation(task['target'], task['operation'])
```

### Multi-Step Task Execution
```python
class MultiStepCommandExecutor:
    def __init__(self, navigation_node, manipulation_node):
        self.nav_node = navigation_node
        self.manip_node = manipulation_node
        self.current_step = 0
        self.command_sequence = []

    def execute_sequence(self, command_tasks):
        """Execute a sequence of tasks"""
        self.command_sequence = command_tasks
        self.current_step = 0

        # Execute first step
        self.execute_current_step()

    def execute_current_step(self):
        """Execute the current step in the sequence"""
        if self.current_step >= len(self.command_sequence):
            self.sequence_complete()
            return

        task = self.command_sequence[self.current_step]

        if task['action'] == 'navigate':
            self.nav_node.navigate_to_location(
                task['target'],
                callback=self.step_complete_callback
            )
        elif task['action'] == 'manipulate':
            self.manip_node.execute_manipulation(
                task['target'],
                task['operation'],
                callback=self.step_complete_callback
            )

    def step_complete_callback(self, success):
        """Handle completion of current step"""
        if success:
            self.current_step += 1
            self.execute_current_step()  # Execute next step
        else:
            self.handle_failure()

    def sequence_complete(self):
        """Handle completion of entire sequence"""
        print("Multi-step command completed successfully")
```

## Example 4: Error Handling and Recovery

### Voice Command: "Do something with that thing"

#### Processing with Error Handling
```python
def process_ambiguous_command(transcription):
    """Handle ambiguous voice commands"""
    try:
        intent = extract_intent(transcription.text)

        # Validate intent
        if not validate_intent(intent):
            # Generate clarification request
            clarification = generate_clarification_request(intent, transcription.text)
            return handle_ambiguous_command(clarification)

        # Check confidence
        confidence = calculate_overall_confidence(
            calculate_asr_confidence(transcription),
            calculate_intent_confidence(intent, transcription.text),
            assess_audio_quality(transording.audio_data),
            assess_semantic_validity(transcription.text, intent)
        )

        if confidence < 0.5:
            return request_clarification(transcription.text)

        return execute_command(intent)

    except Exception as e:
        print(f"Error processing command: {e}")
        return handle_processing_error(transcription.text)

def handle_ambiguous_command(clarification_request):
    """Handle ambiguous command by requesting clarification"""
    # Publish clarification request
    clarification_msg = String()
    clarification_msg.data = clarification_request

    # Publisher would send to speech synthesis system
    # speech_synthesizer.say(clarification_request)

    return "clarification_requested"
```

## Example 5: Safety Validation

### Voice Command: "Go through the door quickly"

#### Safety-Conscious Processing
```python
def process_safety_critical_command(transcription):
    """Process commands with safety considerations"""
    intent = extract_intent(transcription.text)

    # Identify safety keywords
    safety_keywords = ["quickly", "fast", "hurry", "rapidly", "dangerous"]
    has_safety_concerns = any(word in transcription.text.lower() for word in safety_keywords)

    # Calculate confidence with safety considerations
    base_confidence = calculate_overall_confidence(...)

    if has_safety_concerns:
        # Require higher confidence for safety-critical commands
        safety_adjusted_confidence = base_confidence * 0.8  # Reduce confidence for safety
        should_execute = should_execute_command(safety_adjusted_confidence, safety_critical=True)
    else:
        should_execute = should_execute_command(base_confidence, safety_critical=False)

    if should_execute:
        # Execute with safety monitors active
        execute_with_safety_monitors(intent)
    else:
        request_safe_alternative(transcription.text)

def execute_with_safety_monitors(intent):
    """Execute command with safety monitoring"""
    # Activate safety systems
    activate_collision_avoidance()
    set_speed_limits(reduced=True)

    # Execute command
    result = execute_command(intent)

    # Deactivate safety systems after completion
    deactivate_safety_monitors()

    return result
```

## Configuration and Tuning

### Parameter Configuration
```python
# config/vla_voice_config.yaml
vla_voice_processor:
  asr_confidence_threshold: 0.7
  intent_confidence_threshold: 0.6
  overall_confidence_threshold: 0.75
  safety_confidence_multiplier: 0.8
  audio_quality_weight: 0.1
  semantic_validity_weight: 0.2

  # Model parameters
  whisper_model_size: "small"
  vad_threshold: 0.3
  silence_duration_threshold: 1.0

  # Timeout parameters
  command_timeout: 5.0
  confirmation_timeout: 10.0
```

These practical examples demonstrate how the VLA system processes various types of voice commands, from simple navigation requests to complex multi-step manipulations, with proper error handling, safety considerations, and integration with ROS 2 systems. Each example shows the complete flow from voice input to robot action, illustrating the real-world application of the concepts covered in this chapter.