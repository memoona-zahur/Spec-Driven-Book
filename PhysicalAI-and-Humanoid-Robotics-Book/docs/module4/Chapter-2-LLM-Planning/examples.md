# Practical Examples and Code Snippets

## LLM-Based Planning in Action

This document provides practical examples of LLM-based planning in the Vision-Language-Action system, including real-world scenarios and implementation code.

## Example 1: Simple Navigation Task

### Voice Command: "Go to the kitchen"

#### Complete Processing Flow

```python
# Complete end-to-end example for navigation task
import asyncio
from vla_components import (
    VoiceProcessor,
    NLPUnderstanding,
    TaskDecomposer,
    SafetyValidator,
    PlanExecutor
)

async def process_navigation_command():
    """
    Process a simple navigation command end-to-end
    """
    # Initialize components
    voice_processor = VoiceProcessor()
    nlu = NLPUnderstanding()
    task_decomposer = TaskDecomposer()
    safety_validator = SafetyValidator()
    plan_executor = PlanExecutor()

    # 1. Receive voice command
    audio_input = await voice_processor.capture_audio()
    transcription = voice_processor.transcribe(audio_input)
    print(f"Transcription: {transcription.text}")
    # Output: "Go to the kitchen"

    # 2. Natural Language Understanding
    intent = nlu.classify_intent(transcription.text)
    entities = nlu.extract_entities(transcription.text)
    print(f"Intent: {intent}, Entities: {entities}")
    # Output: Intent: NAVIGATION, Entities: [LOCATION: kitchen]

    # 3. Task Decomposition
    task_hierarchy = task_decomposer.decompose_task(intent, entities, transcription.text)
    print(f"Task hierarchy: {task_hierarchy}")
    # Output: [NAVIGATE_TO_POSE(kitchen)]

    # 4. Generate Action Sequence
    action_sequence = task_decomposer.generate_action_sequence(task_hierarchy)
    print(f"Action sequence: {action_sequence}")
    # Output: [NAVIGATE_TO_POSE(x=2.5, y=1.0, z=0.0)]

    # 5. Safety Validation
    validation_result = safety_validator.validate_plan(action_sequence, {
        "robot_pose": {"x": 0.0, "y": 0.0, "z": 0.0},
        "human_poses": [{"x": 3.0, "y": 1.5, "z": 0.0}],
        "obstacles": []
    })

    print(f"Validation result: {validation_result}")
    # Output: {"is_safe": True, "violations": [], "confidence": 0.9}

    # 6. Execute Plan
    if validation_result["is_safe"]:
        execution_result = await plan_executor.execute_sequence(action_sequence)
        print(f"Execution result: {execution_result}")
        # Output: {"status": "completed", "duration": 15.2, "accuracy": 0.95}
    else:
        print("Plan rejected due to safety concerns")

# Run the example
asyncio.run(process_navigation_command())
```

### ROS 2 Implementation

```python
# ROS 2 node for navigation command processing
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import PoseStamped
from nav2_msgs.action import NavigateToPose
from rclpy.action import ActionClient
from std_msgs.msg import String
from vla_interfaces.msg import VoiceCommand
from vla_interfaces.srv import ValidatePlan

class NavigationPlanningNode(Node):
    def __init__(self):
        super().__init__('navigation_planning_node')

        # Publishers and subscribers
        self.voice_sub = self.create_subscription(
            VoiceCommand,
            'vla/voice_commands',
            self.voice_command_callback,
            10
        )

        self.goal_pub = self.create_publisher(
            PoseStamped,
            'navigation/goal',
            10
        )

        # Action client for navigation
        self.nav_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')

        # Service server for plan validation
        self.validation_srv = self.create_service(
            ValidatePlan,
            'validate_navigation_plan',
            self.validate_plan_callback
        )

        # Location database
        self.locations = {
            'kitchen': {'x': 2.5, 'y': 1.0, 'z': 0.0, 'theta': 0.0},
            'living_room': {'x': 0.0, 'y': 0.0, 'z': 0.0, 'theta': 0.0},
            'bedroom': {'x': -1.5, 'y': 2.0, 'z': 0.0, 'theta': 1.57}
        }

    def voice_command_callback(self, msg):
        """
        Handle incoming voice commands for navigation
        """
        if msg.action_type == 'navigate' and msg.overall_confidence > 0.75:
            self.process_navigation_command(msg)

    def process_navigation_command(self, voice_cmd):
        """
        Process navigation command and execute
        """
        target_location = voice_cmd.target_location.lower()

        if target_location in self.locations:
            # Create navigation goal
            goal_msg = NavigateToPose.Goal()
            location = self.locations[target_location]

            goal_msg.pose.header.frame_id = 'map'
            goal_msg.pose.pose.position.x = location['x']
            goal_msg.pose.pose.position.y = location['y']
            goal_msg.pose.pose.position.z = location['z']

            # Set orientation (simplified)
            from math import cos, sin
            theta = location['theta']
            goal_msg.pose.pose.orientation.w = cos(theta / 2.0)
            goal_msg.pose.pose.orientation.z = sin(theta / 2.0)

            # Send navigation goal
            self.nav_client.wait_for_server()
            future = self.nav_client.send_goal_async(goal_msg)
            future.add_done_callback(self.navigation_done_callback)

            self.get_logger().info(f"Navigating to {target_location}")
        else:
            self.get_logger().warn(f"Unknown location: {target_location}")

    def navigation_done_callback(self, future):
        """
        Handle navigation completion
        """
        result = future.result()
        if result:
            self.get_logger().info("Navigation completed successfully")
        else:
            self.get_logger().error("Navigation failed")

    def validate_plan_callback(self, request, response):
        """
        Service callback for plan validation
        """
        # Check if path to location is clear
        target_pose = request.target_pose

        # Simple validation: check if target is in known safe locations
        is_safe = any(
            abs(target_pose.position.x - loc['x']) < 0.5 and
            abs(target_pose.position.y - loc['y']) < 0.5
            for loc in self.locations.values()
        )

        response.is_safe = is_safe
        response.confidence = 0.9 if is_safe else 0.1
        response.reason = "Valid location" if is_safe else "Unknown or unsafe location"

        return response

def main(args=None):
    rclpy.init(args=args)

    node = NavigationPlanningNode()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Example 2: Complex Manipulation Task

### Voice Command: "Go to the table, pick up the red cup, and bring it to me"

#### Task Decomposition and Execution

```python
from dataclasses import dataclass
from typing import List, Dict, Any
import asyncio

@dataclass
class TaskStep:
    action_type: str
    target: str
    parameters: Dict[str, Any]
    description: str
    dependencies: List[int] = None

class ComplexManipulationExample:
    def __init__(self):
        self.task_steps = []
        self.completed_steps = []

    async def process_complex_command(self, command: str):
        """
        Process complex multi-step command
        """
        print(f"Processing command: {command}")

        # Step 1: Decompose command
        self.task_steps = self.decompose_complex_command(command)
        print(f"Decomposed into {len(self.task_steps)} steps:")
        for i, step in enumerate(self.task_steps):
            print(f"  {i+1}. {step.description}")

        # Step 2: Validate sequence
        is_valid, errors = self.validate_sequence(self.task_steps)
        if not is_valid:
            print(f"Invalid sequence: {errors}")
            return False

        # Step 3: Execute sequence
        success = await self.execute_sequence()
        return success

    def decompose_complex_command(self, command: str) -> List[TaskStep]:
        """
        Decompose complex command into steps
        """
        steps = []

        # Identify components: "Go to the table, pick up the red cup, and bring it to me"
        # Step 1: Navigate to table
        steps.append(TaskStep(
            action_type="navigate",
            target="table",
            parameters={"location": "table", "speed": "normal"},
            description="Navigate to the table",
            dependencies=[]
        ))

        # Step 2: Detect and identify red cup
        steps.append(TaskStep(
            action_type="detect_object",
            target="red cup",
            parameters={"color": "red", "shape": "cup", "confidence_threshold": 0.8},
            description="Detect the red cup on the table",
            dependencies=[0]  # Depends on reaching the table
        ))

        # Step 3: Grasp the red cup
        steps.append(TaskStep(
            action_type="grasp_object",
            target="red cup",
            parameters={"object_name": "red cup", "grasp_type": "top_grasp", "force": 20.0},
            description="Grasp the red cup",
            dependencies=[1]  # Depends on detecting the cup
        ))

        # Step 4: Navigate to user
        steps.append(TaskStep(
            action_type="navigate",
            target="user",
            parameters={"location": "user", "speed": "careful"},
            description="Navigate to the user with the cup",
            dependencies=[2]  # Depends on grasping the cup
        ))

        # Step 5: Place the cup near user
        steps.append(TaskStep(
            action_type="place_object",
            target="user",
            parameters={"target_pose": "near_user", "placement_type": "careful"},
            description="Place the cup near the user",
            dependencies=[3]  # Depends on reaching the user
        ))

        return steps

    def validate_sequence(self, steps: List[TaskStep]) -> tuple[bool, List[str]]:
        """
        Validate the task sequence for feasibility and safety
        """
        errors = []

        # Check dependencies
        for i, step in enumerate(steps):
            for dep_idx in step.dependencies:
                if dep_idx >= i:
                    errors.append(f"Step {i} depends on future step {dep_idx}")

        # Check resource availability
        # In a real system, this would check if robot has required capabilities
        required_actions = [step.action_type for step in steps]
        available_actions = ["navigate", "detect_object", "grasp_object", "place_object"]

        for action in required_actions:
            if action not in available_actions:
                errors.append(f"Action {action} not available on this robot")

        return len(errors) == 0, errors

    async def execute_sequence(self) -> bool:
        """
        Execute the task sequence
        """
        for i, step in enumerate(self.task_steps):
            print(f"\nExecuting step {i+1}/{len(self.task_steps)}: {step.description}")

            success = await self.execute_single_step(step)

            if success:
                self.completed_steps.append(i)
                print(f"✓ Step {i+1} completed successfully")
            else:
                print(f"✗ Step {i+1} failed")
                # In a real system, might implement recovery
                return False

        print(f"\n✓ All {len(self.task_steps)} steps completed successfully!")
        return True

    async def execute_single_step(self, step: TaskStep) -> bool:
        """
        Execute a single task step
        """
        # Simulate execution time
        await asyncio.sleep(2)  # Simulate processing time

        # In a real system, this would call actual robot actions
        if step.action_type == "navigate":
            return await self.execute_navigation(step)
        elif step.action_type == "detect_object":
            return await self.execute_detection(step)
        elif step.action_type == "grasp_object":
            return await self.execute_grasp(step)
        elif step.action_type == "place_object":
            return await self.execute_placement(step)
        else:
            return False

    async def execute_navigation(self, step: TaskStep) -> bool:
        """
        Execute navigation step
        """
        print(f"  Navigating to {step.target}")
        # Simulate navigation
        await asyncio.sleep(3)  # Simulate travel time
        return True

    async def execute_detection(self, step: TaskStep) -> bool:
        """
        Execute object detection step
        """
        print(f"  Detecting {step.target} with parameters: {step.parameters}")
        # Simulate detection
        await asyncio.sleep(2)  # Simulate detection time
        # Simulate finding the object
        return True

    async def execute_grasp(self, step: TaskStep) -> bool:
        """
        Execute grasping step
        """
        print(f"  Grasping {step.target} with parameters: {step.parameters}")
        # Simulate grasping
        await asyncio.sleep(2)  # Simulate grasping time
        return True

    async def execute_placement(self, step: TaskStep) -> bool:
        """
        Execute placement step
        """
        print(f"  Placing {step.target} with parameters: {step.parameters}")
        # Simulate placement
        await asyncio.sleep(2)  # Simulate placement time
        return True

# Run the example
async def run_complex_example():
    example = ComplexManipulationExample()
    success = await example.process_complex_command(
        "Go to the table, pick up the red cup, and bring it to me"
    )
    print(f"\nOverall result: {'Success' if success else 'Failed'}")

asyncio.run(run_complex_example())
```

## Example 3: Conditional and Context-Aware Planning

### Voice Command: "If the door is open, go through it; otherwise, open the door first"

#### Context-Aware Planning with LLM

```python
import json
from typing import Dict, Any

class ConditionalPlanningExample:
    def __init__(self):
        self.perception_system = PerceptionSystem()
        self.llm_client = None  # Would be initialized with actual LLM client

    def process_conditional_command(self, command: str, context: Dict[str, Any]):
        """
        Process conditional command with context awareness
        """
        # First, get current environmental state
        environment_state = self.perception_system.get_environment_state()

        # Determine which branch of the conditional to execute
        plan = self.generate_conditional_plan(command, environment_state, context)

        # Validate and execute the plan
        validation_result = self.validate_plan(plan, environment_state)

        if validation_result["is_safe"]:
            execution_result = self.execute_plan(plan)
            return execution_result
        else:
            return {"status": "failed", "reason": "Plan not safe"}

    def generate_conditional_plan(self, command: str, env_state: Dict[str, Any], context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Generate plan for conditional command
        """
        # Example: "If the door is open, go through it; otherwise, open the door first"

        # Parse the conditional structure
        condition, action_if_true, action_if_false = self.parse_conditional_command(command)

        # Check condition against environment state
        condition_met = self.evaluate_condition(condition, env_state)

        if condition_met:
            # Execute the 'if true' action
            plan = self.generate_action_sequence(action_if_true, context)
        else:
            # Execute the 'if false' action (which may involve opening the door first)
            plan = self.generate_action_sequence(action_if_false, context)

        return plan

    def parse_conditional_command(self, command: str) -> tuple[str, str, str]:
        """
        Parse conditional command into condition, true action, false action
        """
        # This is a simplified parser
        # In practice, this would use more sophisticated NLP
        if "if" in command.lower() and ("then" in command.lower() or "," in command.lower()):
            # Find the condition and actions
            parts = command.split(",")
            if len(parts) >= 2:
                condition_part = parts[0].replace("if", "").strip()
                action_if_true = parts[1].replace("go through it", "").replace(";", "").strip()

                # Look for "otherwise" or "else" in the second part
                if "otherwise" in parts[1].lower():
                    action_parts = parts[1].split("otherwise")
                    action_if_true = action_parts[0].strip()
                    action_if_false = action_parts[1].strip()
                else:
                    # Default false action
                    action_if_false = f"open the door first, then {parts[1].strip()}"

                return condition_part, f"go through it ({action_if_true})", action_if_false

        # Fallback: return the original command as the action
        return "", command, command

    def evaluate_condition(self, condition: str, env_state: Dict[str, Any]) -> bool:
        """
        Evaluate the condition against environment state
        """
        # Example condition: "the door is open"
        if "door is open" in condition.lower():
            door_state = env_state.get("door_state", "closed")
            return door_state == "open"

        # Example condition: "light is on"
        elif "light is on" in condition.lower():
            light_state = env_state.get("light_state", "off")
            return light_state == "on"

        # Add more conditions as needed
        else:
            return False

    def generate_action_sequence(self, action_desc: str, context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Generate action sequence from action description
        """
        # This would typically use the NLP to actions pipeline
        # For this example, we'll create a simple mapping

        actions = []

        if "go through it" in action_desc.lower():
            # Navigate through the door
            actions.append({
                "action_type": "navigate",
                "target": "through_door",
                "parameters": {"path": context.get("door_path", "default")},
                "description": "Navigate through the open door"
            })
        elif "open the door" in action_desc.lower():
            # Open the door first, then navigate
            actions.append({
                "action_type": "manipulate",
                "target": "door",
                "parameters": {"operation": "open", "force": 10.0},
                "description": "Open the door"
            })
            actions.append({
                "action_type": "navigate",
                "target": "through_door",
                "parameters": {"path": context.get("door_path", "default")},
                "description": "Navigate through the now-open door"
            })

        return actions

    def validate_plan(self, plan: List[Dict[str, Any]], env_state: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate the plan considering environmental state
        """
        violations = []

        for i, action in enumerate(plan):
            # Check safety constraints
            if action["action_type"] == "manipulate":
                # Check if manipulation is safe given environment
                if env_state.get("fragile_objects_nearby", False):
                    violations.append({
                        "type": "safety",
                        "severity": "high",
                        "description": f"Action {i} may damage fragile objects nearby",
                        "action": action
                    })

            elif action["action_type"] == "navigate":
                # Check if navigation path is clear
                if not self.path_clear(action["parameters"].get("path", "default"), env_state):
                    violations.append({
                        "type": "obstacle",
                        "severity": "critical",
                        "description": f"Navigation path blocked for action {i}",
                        "action": action
                    })

        return {
            "is_safe": len(violations) == 0,
            "violations": violations,
            "confidence": 0.9 if len(violations) == 0 else 0.5 - len(violations) * 0.1
        }

    def path_clear(self, path: str, env_state: Dict[str, Any]) -> bool:
        """
        Check if navigation path is clear of obstacles
        """
        # This would check occupancy grid or path planning
        obstacles = env_state.get("obstacles", [])
        # Simplified check
        return len(obstacles) == 0

    def execute_plan(self, plan: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Execute the validated plan
        """
        results = []

        for i, action in enumerate(plan):
            print(f"Executing action {i+1}: {action['description']}")

            # Simulate execution
            success = self.simulate_action_execution(action)

            results.append({
                "action_index": i,
                "action": action,
                "success": success,
                "timestamp": time.time()
            })

            if not success:
                return {
                    "status": "partial_success",
                    "results": results,
                    "reason": f"Action {i} failed"
                }

        return {
            "status": "completed",
            "results": results,
            "reason": "All actions completed successfully"
        }

    def simulate_action_execution(self, action: Dict[str, Any]) -> bool:
        """
        Simulate action execution (in real system, this would call robot)
        """
        import time
        time.sleep(1)  # Simulate execution time
        return True  # Simulate success

class PerceptionSystem:
    def get_environment_state(self) -> Dict[str, Any]:
        """
        Get current environmental state
        """
        # This would interface with actual sensors
        return {
            "door_state": "closed",  # Could be "open" or "closed"
            "light_state": "on",
            "fragile_objects_nearby": False,
            "obstacles": [],
            "humans_nearby": True
        }
```

## Example 4: LLM-Integrated Planning

### Using LLM for Complex Task Understanding

```python
class LLMIntegratedPlanning:
    def __init__(self, llm_client):
        self.llm_client = llm_client
        self.planning_system = PlanningSystem()
        self.safety_validator = SafetyValidator()

    def plan_with_llm(self, natural_language: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Use LLM to assist with complex planning
        """
        # First, ask LLM to break down the task
        task_breakdown = self.llm_break_down_task(natural_language, context)

        # Then, use traditional planning with LLM insights
        plan = self.traditional_planning_with_llm_insights(task_breakdown, context)

        # Validate with safety system
        validation = self.safety_validator.validate_plan(plan, context)

        return {
            "plan": plan,
            "validation": validation,
            "llm_insights": task_breakdown
        }

    def llm_break_down_task(self, command: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Use LLM to understand complex task structure
        """
        prompt = f"""
        Analyze the following command and break it down into logical steps:

        Command: "{command}"

        Context:
        - Robot capabilities: {context.get('capabilities', [])}
        - Environment: {context.get('environment', 'unknown')}
        - Available objects: {context.get('available_objects', [])}
        - Humans present: {context.get('humans_present', False)}

        Please provide:
        1. The main goal
        2. Prerequisites that must be satisfied
        3. The sequence of subtasks needed
        4. Potential obstacles or challenges
        5. Safety considerations
        6. Alternative approaches if the main plan fails

        Format as JSON:
        {{
            "main_goal": "...",
            "prerequisites": [...],
            "subtasks": [
                {{
                    "description": "...",
                    "action_type": "...",
                    "required_conditions": [...],
                    "potential_challenges": [...]
                }}
            ],
            "obstacles": [...],
            "safety_considerations": [...],
            "alternatives": [...]
        }}
        """

        response = self.llm_client.generate(prompt)

        try:
            return json.loads(response)
        except json.JSONDecodeError:
            # Fallback: return basic structure
            return {
                "main_goal": command,
                "prerequisites": [],
                "subtasks": [{"description": command, "action_type": "generic", "required_conditions": []}],
                "obstacles": [],
                "safety_considerations": [],
                "alternatives": []
            }

    def tradional_planning_with_llm_insights(self, llm_analysis: Dict[str, Any], context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Use traditional planning enhanced with LLM insights
        """
        plan = []

        # Create plan based on LLM analysis
        for i, subtask in enumerate(llm_analysis["subtasks"]):
            # Check if prerequisites are met
            if self.verify_prerequisites(subtask["required_conditions"], context):
                # Convert to executable action
                action = self.convert_subtask_to_action(subtask, context)
                plan.append(action)

        return plan

    def verify_prerequisites(self, conditions: List[str], context: Dict[str, Any]) -> bool:
        """
        Verify that prerequisites are satisfied
        """
        # Check each condition against context
        for condition in conditions:
            if condition == "robot_at_home_position":
                if context.get("robot_pose", {}).get("at_home", False) != True:
                    return False
            elif condition == "gripper_open":
                if context.get("gripper_state", "closed") != "open":
                    return False
            # Add more conditions as needed

        return True

    def convert_subtask_to_action(self, subtask: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Convert subtask to executable robot action
        """
        action_type = subtask["action_type"]

        if action_type == "navigate":
            return {
                "action_type": "navigate",
                "target_location": self.extract_location(subtask["description"]),
                "parameters": {"speed": "normal"},
                "description": subtask["description"]
            }
        elif action_type == "manipulate":
            return {
                "action_type": "manipulate",
                "target_object": self.extract_object(subtask["description"]),
                "parameters": {"operation": self.extract_operation(subtask["description"])},
                "description": subtask["description"]
            }
        else:
            return {
                "action_type": "generic",
                "target": subtask["description"],
                "parameters": {},
                "description": subtask["description"]
            }

    def extract_location(self, description: str) -> str:
        """
        Extract location from description (simplified)
        """
        # In practice, this would use NER or similar
        locations = ["kitchen", "living room", "bedroom", "table", "counter"]
        for loc in locations:
            if loc in description.lower():
                return loc
        return "unknown"

    def extract_object(self, description: str) -> str:
        """
        Extract object from description (simplified)
        """
        objects = ["cup", "ball", "book", "phone", "keys"]
        for obj in objects:
            if obj in description.lower():
                return obj
        return "unknown"

    def extract_operation(self, description: str) -> str:
        """
        Extract operation from description (simplified)
        """
        operations = ["grasp", "place", "open", "close", "move"]
        for op in operations:
            if op in description.lower():
                return op
        return "manipulate"

# Example usage
def run_llm_integrated_example():
    # This would require an actual LLM client
    # For this example, we'll show the structure

    # llm_client = initialize_your_llm_client()
    # integrated_planner = LLMIntegratedPlanning(llm_client)

    # result = integrated_planner.plan_with_llm(
    #     "Go to the kitchen, find a cup, fill it with water, and bring it to the living room",
    #     {
    #         "capabilities": ["navigation", "manipulation", "perception"],
    #         "environment": "home",
    #         "available_objects": ["cups", "water_faucet"],
    #         "humans_present": True
    #     }
    # )

    print("LLM-integrated planning example structure shown above.")
    print("In a real implementation, this would connect to an LLM service.")

run_llm_integrated_example()
```

## Example 5: Error Handling and Recovery

### Handling Failed Execution

```python
class ErrorHandlingExample:
    def __init__(self):
        self.recovery_strategies = {
            "navigation_failure": self.handle_navigation_failure,
            "manipulation_failure": self.handle_manipulation_failure,
            "object_not_found": self.handle_object_not_found,
            "collision_detected": self.handle_collision
        }

    async def execute_with_error_handling(self, plan: List[Dict[str, Any]], context: Dict[str, Any]):
        """
        Execute plan with comprehensive error handling
        """
        for i, action in enumerate(plan):
            print(f"Executing action {i+1}/{len(plan)}: {action['description']}")

            try:
                result = await self.execute_single_action_with_retry(action)

                if result["status"] == "success":
                    print(f"✓ Action {i+1} succeeded")
                    continue
                elif result["status"] == "partial_success":
                    print(f"~ Action {i+1} partially succeeded")
                    # Decide whether to continue or abort based on context
                    if not self.should_continue_after_partial_success(result, context):
                        print("Aborting plan due to partial success")
                        return {"status": "aborted", "reason": "Partial success unacceptable"}
                    continue
                else:
                    # Action failed, handle error
                    error_type = result.get("error_type", "unknown")
                    recovery_result = await self.handle_error(error_type, action, plan, i, context)

                    if recovery_result["status"] == "recovered":
                        print(f"✓ Recovered from error, continuing")
                        continue
                    elif recovery_result["status"] == "retry_succeeded":
                        print(f"✓ Retry succeeded, continuing")
                        continue
                    else:
                        print(f"✗ Could not recover from error, aborting")
                        return {"status": "failed", "final_action": i, "error": result}

            except Exception as e:
                print(f"Exception in action {i+1}: {str(e)}")
                error_result = await self.handle_exception(e, action, plan, i, context)

                if error_result["status"] != "recovered":
                    return {"status": "failed", "exception": str(e)}

        return {"status": "completed", "actions_executed": len(plan)}

    async def execute_single_action_with_retry(self, action: Dict[str, Any], max_retries: int = 3) -> Dict[str, Any]:
        """
        Execute single action with retry logic
        """
        for attempt in range(max_retries):
            try:
                # In a real system, this would call the actual robot action
                result = await self.simulate_action_execution(action)

                if result["success"]:
                    return {"status": "success", **result}
                else:
                    print(f"Attempt {attempt + 1} failed: {result.get('error', 'Unknown error')}")
                    if attempt < max_retries - 1:
                        print(f"Retrying... ({max_retries - attempt - 1} attempts left)")
                        await asyncio.sleep(1)  # Wait before retry
                    else:
                        return {"status": "failed", **result}

            except Exception as e:
                print(f"Attempt {attempt + 1} threw exception: {str(e)}")
                if attempt < max_retries - 1:
                    print(f"Retrying... ({max_retries - attempt - 1} attempts left)")
                    await asyncio.sleep(1)
                else:
                    return {"status": "failed", "exception": str(e)}

    async def handle_error(self, error_type: str, failed_action: Dict[str, Any],
                          full_plan: List[Dict[str, Any]], failed_step: int,
                          context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Handle specific error types
        """
        if error_type in self.recovery_strategies:
            return await self.recovery_strategies[error_type](
                failed_action, full_plan, failed_step, context
            )
        else:
            # Generic error handling
            return {"status": "cannot_recover", "reason": f"Unknown error type: {error_type}"}

    async def handle_navigation_failure(self, failed_action: Dict[str, Any],
                                      full_plan: List[Dict[str, Any]],
                                      failed_step: int,
                                      context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Handle navigation failure
        """
        print(f"Handling navigation failure to {failed_action.get('target_location', 'unknown')}")

        # Try alternative route
        alternative_route = self.find_alternative_route(failed_action, context)

        if alternative_route:
            # Modify the action with alternative route
            failed_action["parameters"]["alternative_path"] = alternative_route

            # Retry the action
            retry_result = await self.execute_single_action_with_retry(failed_action)

            if retry_result["success"]:
                return {"status": "retry_succeeded", **retry_result}

        # If alternative route doesn't work, try replanning
        remaining_plan = full_plan[failed_step+1:]
        new_plan = await self.replan_after_failure(failed_action, remaining_plan, context)

        if new_plan:
            # Execute the new plan
            new_result = await self.execute_with_error_handling(new_plan, context)
            if new_result["status"] == "completed":
                return {"status": "recovered", "new_plan_executed": True}

        return {"status": "cannot_recover", "reason": "Navigation failure unrecoverable"}

    async def handle_manipulation_failure(self, failed_action: Dict[str, Any],
                                        full_plan: List[Dict[str, Any]],
                                        failed_step: int,
                                        context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Handle manipulation failure
        """
        print(f"Handling manipulation failure on {failed_action.get('target_object', 'unknown')}")

        # Try alternative grasp
        alternative_grasp = self.find_alternative_grasp(failed_action, context)

        if alternative_grasp:
            failed_action["parameters"]["grasp_type"] = alternative_grasp
            retry_result = await self.execute_single_action_with_retry(failed_action)

            if retry_result["success"]:
                return {"status": "retry_succeeded", **retry_result}

        # If grasp alternatives don't work, consider the object as unavailable
        context["unavailable_objects"] = context.get("unavailable_objects", [])
        context["unavailable_objects"].append(failed_action.get("target_object"))

        # Try to continue with alternative object if available
        remaining_plan = full_plan[failed_step+1:]
        new_plan = await self.adjust_plan_for_unavailable_object(failed_action, remaining_plan, context)

        if new_plan:
            new_result = await self.execute_with_error_handling(new_plan, context)
            if new_result["status"] == "completed":
                return {"status": "recovered", "new_plan_executed": True}

        return {"status": "cannot_recover", "reason": "Manipulation failure unrecoverable"}

    def find_alternative_route(self, failed_action: Dict[str, Any], context: Dict[str, Any]) -> str:
        """
        Find alternative navigation route
        """
        # This would interface with path planning system
        # For example, try going through a different room
        alternative_routes = context.get("alternative_routes", {})
        target = failed_action.get("target_location")

        return alternative_routes.get(target)

    def find_alternative_grasp(self, failed_action: Dict[str, Any], context: Dict[str, Any]) -> str:
        """
        Find alternative grasp approach
        """
        # Different grasp types based on object properties
        object_props = context.get("object_properties", {}).get(failed_action.get("target_object", ""), {})

        if object_props.get("shape") == "cylinder":
            return "side_grasp"
        elif object_props.get("weight", 0) > 1.0:
            return "power_grasp"
        else:
            return "pinch_grasp"

    async def replan_after_failure(self, failed_action: Dict[str, Any],
                                 remaining_plan: List[Dict[str, Any]],
                                 context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Replan remaining actions after failure
        """
        # This would use the planning system to generate new plan
        # considering the failure
        return []  # Placeholder

    async def adjust_plan_for_unavailable_object(self, failed_action: Dict[str, Any],
                                               remaining_plan: List[Dict[str, Any]],
                                               context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Adjust plan when an object becomes unavailable
        """
        # This would modify the plan to use alternative objects
        return []  # Placeholder

    def should_continue_after_partial_success(self, result: Dict[str, Any], context: Dict[str, Any]) -> bool:
        """
        Determine if execution should continue after partial success
        """
        # In many cases, partial success is acceptable
        # but it depends on the specific action and context
        action_type = result.get("action_type", "")

        if action_type == "navigation":
            # Partial navigation success (got close but not exact) might be acceptable
            return result.get("completion_percentage", 0) > 0.8
        elif action_type == "manipulation":
            # Partial manipulation success might not be acceptable
            return result.get("completion_percentage", 0) > 0.95
        else:
            return True

    async def simulate_action_execution(self, action: Dict[str, Any]) -> Dict[str, Any]:
        """
        Simulate action execution with occasional failures
        """
        import random
        import time

        time.sleep(0.5)  # Simulate execution time

        # Simulate occasional failures
        if random.random() < 0.1:  # 10% chance of failure
            return {
                "success": False,
                "error_type": random.choice(["navigation_failure", "object_not_found", "collision_detected"]),
                "error": "Simulated failure for demonstration"
            }
        else:
            return {
                "success": True,
                "completion_percentage": 1.0,
                "execution_time": 0.5
            }

# Example usage
async def run_error_handling_example():
    error_handler = ErrorHandlingExample()

    # Create a sample plan that might fail
    sample_plan = [
        {"action_type": "navigate", "target_location": "kitchen", "description": "Go to kitchen"},
        {"action_type": "manipulate", "target_object": "cup", "description": "Pick up cup"},
        {"action_type": "navigate", "target_location": "living_room", "description": "Go to living room"},
        {"action_type": "place_object", "target_location": "table", "description": "Place cup on table"}
    ]

    context = {
        "robot_pose": {"x": 0, "y": 0, "z": 0},
        "available_objects": ["cup", "table"],
        "alternative_routes": {"living_room": "via_hallway"}
    }

    result = await error_handler.execute_with_error_handling(sample_plan, context)
    print(f"Final result: {result}")

# Run the example
asyncio.run(run_error_handling_example())
```

These practical examples demonstrate how the VLA system handles various types of commands, from simple navigation to complex multi-step manipulations, with proper error handling and safety considerations integrated throughout the planning and execution process.