# Natural Language to Action Sequences

## Translating Natural Language Instructions to Robot Actions

This document details the process of converting natural language instructions into executable action sequences for robotic systems. This is a critical component of the Vision-Language-Action (VLA) system that bridges human communication and robot behavior.

## Overview of NLP to Actions Pipeline

The conversion from natural language to robot actions involves several stages:

1. **Natural Language Understanding (NLU)**: Comprehending the user's intent
2. **Task Decomposition**: Breaking complex tasks into manageable subtasks
3. **Action Mapping**: Converting abstract tasks to concrete robot actions
4. **Sequence Generation**: Ordering actions appropriately
5. **Validation**: Ensuring the sequence is executable and safe

## Natural Language Understanding (NLU)

### Intent Recognition

Identify the user's ultimate goal from the natural language input:

```python
from enum import Enum
from typing import List, Dict, Any

class RobotIntent(Enum):
    NAVIGATION = "navigation"
    MANIPULATION = "manipulation"
    INFORMATION = "information"
    CONDITIONAL = "conditional"
    SEQUENCE = "sequence"
    QUERY = "query"

def classify_intent(text: str) -> RobotIntent:
    """
    Classify the primary intent of the user's command
    """
    text_lower = text.lower()

    # Navigation intents
    navigation_patterns = [
        r"go to", r"move to", r"navigate to", r"travel to", r"reach",
        r"approach", r"enter", r"exit", r"return to", r"come to"
    ]

    for pattern in navigation_patterns:
        if re.search(pattern, text_lower):
            return RobotIntent.NAVIGATION

    # Manipulation intents
    manipulation_patterns = [
        r"pick up", r"grasp", r"hold", r"take", r"lift", r"carry",
        r"place", r"put", r"set", r"move", r"transport", r"open", r"close"
    ]

    for pattern in manipulation_patterns:
        if re.search(pattern, text_lower):
            return RobotIntent.MANIPULATION

    # Information intents
    info_patterns = [
        r"what", r"tell me", r"describe", r"explain", r"show me", r"report"
    ]

    for pattern in info_patterns:
        if re.search(pattern, text_lower):
            return RobotIntent.INFORMATION

    # Conditional intents
    conditional_patterns = [
        r"if", r"only if", r"provided that", r"in case", r"when"
    ]

    for pattern in conditional_patterns:
        if re.search(pattern, text_lower):
            return RobotIntent.CONDITIONAL

    # Default to sequence for complex commands
    return RobotIntent.SEQUENCE
```

### Entity Extraction

Identify objects, locations, and parameters mentioned in the command:

```python
import re
from dataclasses import dataclass
from typing import Optional, List

@dataclass
class NLPEntity:
    text: str
    entity_type: str
    start_pos: int
    end_pos: int
    normalized_value: Optional[str] = None

def extract_entities(text: str) -> List[NLPEntity]:
    """
    Extract entities from natural language text
    """
    entities = []

    # Extract locations
    location_patterns = [
        r"\b(kitchen|living room|bedroom|office|hallway|bathroom|garage|garden|outside|dining room|study)\b",
        r"\b(table|chair|counter|couch|desk|shelf|cabinet|refrigerator|microwave|stove|sink|door|window)\b"
    ]

    for pattern in location_patterns:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            entities.append(NLPEntity(
                text=match.group(),
                entity_type="LOCATION",
                start_pos=match.start(),
                end_pos=match.end(),
                normalized_value=normalize_location(match.group())
            ))

    # Extract objects
    object_patterns = [
        r"\b(ball|cup|bottle|book|pen|phone|keys|wallet|computer|laptop|tablet|glass|plate|fork|knife|spoon|bowl|box|bag|hat|coat|shoe|sock)\b",
        r"\b(red|blue|green|yellow|black|white|orange|purple|pink|brown) (\w+)\b"  # Color + object
    ]

    for pattern in object_patterns:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            entities.append(NLPEntity(
                text=match.group(),
                entity_type="OBJECT",
                start_pos=match.start(),
                end_pos=match.end(),
                normalized_value=normalize_object(match.group())
            ))

    # Extract quantities and measurements
    quantity_patterns = [
        r"\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\b",
        r"\b(\d+) (cm|m|mm|meter|inch|foot|feet)\b",
        r"\b(slow|fast|quickly|carefully|gently|firmly)\b"
    ]

    for pattern in quantity_patterns:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            entities.append(NLPEntity(
                text=match.group(),
                entity_type="QUANTITY",
                start_pos=match.start(),
                end_pos=match.end(),
                normalized_value=normalize_quantity(match.group())
            ))

    return entities

def normalize_location(location: str) -> str:
    """Normalize location names to canonical forms"""
    location_map = {
        "living room": "living_room",
        "dining room": "dining_room",
        "bed room": "bedroom"
    }
    return location_map.get(location.lower(), location.lower())

def normalize_object(obj: str) -> str:
    """Normalize object names to canonical forms"""
    # Implementation would map synonyms to canonical forms
    return obj.lower()

def normalize_quantity(quantity: str) -> str:
    """Normalize quantity expressions"""
    # Implementation would convert to standard units
    return quantity.lower()
```

## Task Decomposition

### Hierarchical Task Analysis

Break down complex tasks into simpler subtasks:

```python
@dataclass
class TaskStep:
    action_type: str
    target: str
    parameters: Dict[str, Any]
    dependencies: List[int]  # Indices of tasks that must complete first
    description: str

def decompose_task(intent: RobotIntent, entities: List[NLPEntity], text: str) -> List[TaskStep]:
    """
    Decompose a complex task into simpler steps
    """
    steps = []

    if intent == RobotIntent.SEQUENCE or "and" in text.lower():
        # Complex command with multiple parts
        subtasks = identify_subtasks(text)

        for i, subtask in enumerate(subtasks):
            action_type, target, params = parse_subtask(subtask)

            steps.append(TaskStep(
                action_type=action_type,
                target=target,
                parameters=params,
                dependencies=[],  # Will be determined based on logical flow
                description=subtask
            ))
    else:
        # Simple task
        action_type, target, params = parse_simple_task(intent, entities)

        steps.append(TaskStep(
            action_type=action_type,
            target=target,
            parameters=params,
            dependencies=[],
            description=text
        ))

    # Determine dependencies based on logical flow
    steps = determine_dependencies(steps)

    return steps

def identify_subtasks(text: str) -> List[str]:
    """
    Identify subtasks in a complex command
    """
    # Split by conjunctions
    subtasks = re.split(r',| and | then | after that | next ', text)

    # Clean up subtasks
    subtasks = [task.strip() for task in subtasks if task.strip()]

    return subtasks

def parse_subtask(subtask: str) -> tuple:
    """
    Parse a subtask into action type, target, and parameters
    """
    intent = classify_intent(subtask)
    entities = extract_entities(subtask)

    if intent == RobotIntent.NAVIGATION:
        target = find_entity_by_type(entities, "LOCATION")
        return "navigate", target, {}
    elif intent == RobotIntent.MANIPULATION:
        target = find_entity_by_type(entities, "OBJECT") or find_entity_by_type(entities, "LOCATION")
        return "manipulate", target, {}
    else:
        return "generic", subtask, {}

def find_entity_by_type(entities: List[NLPEntity], entity_type: str) -> str:
    """Find the first entity of a given type"""
    for entity in entities:
        if entity.entity_type == entity_type:
            return entity.normalized_value or entity.text
    return ""
```

### Dependency Analysis

Determine which tasks must precede others:

```python
def determine_dependencies(steps: List[TaskStep]) -> List[TaskStep]:
    """
    Analyze task dependencies based on logical flow
    """
    for i, step in enumerate(steps):
        # Navigation usually comes before manipulation
        if step.action_type == "manipulate" and i > 0:
            # Check if previous step was navigation to the same location
            prev_step = steps[i-1]
            if prev_step.action_type == "navigate":
                step.dependencies.append(i-1)

        # Some tasks require specific preconditions
        if "fill" in step.description.lower():
            # Need to navigate to sink first
            for j, prev_step in enumerate(steps[:i]):
                if "sink" in prev_step.description.lower():
                    step.dependencies.append(j)

        # Transport tasks require picking up before placing
        if "place" in step.description.lower() or "put" in step.description.lower():
            # Look for previous pickup action
            for j, prev_step in enumerate(steps[:i]):
                if "pick up" in prev_step.description.lower() or "grasp" in prev_step.description.lower():
                    step.dependencies.append(j)

    return steps
```

## Action Mapping

### Robot Action Vocabulary

Map high-level intentions to specific robot actions:

```python
from enum import Enum

class RobotAction(Enum):
    NAVIGATE_TO_POSE = "navigate_to_pose"
    GRASP_OBJECT = "grasp_object"
    PLACE_OBJECT = "place_object"
    OPEN_GRIPPER = "open_gripper"
    CLOSE_GRIPPER = "close_gripper"
    DETECT_OBJECT = "detect_object"
    MOVE_ARM = "move_arm"
    SPEAK = "speak"
    LISTEN = "listen"
    STOP_ROBOT = "stop_robot"
    RESET_ARM = "reset_arm"

def map_to_robot_action(action_type: str, target: str, params: Dict) -> RobotAction:
    """
    Map high-level action type to specific robot action
    """
    if action_type == "navigate":
        return RobotAction.NAVIGATE_TO_POSE
    elif action_type == "manipulate":
        if target in ["open", "unlock"]:
            return RobotAction.OPEN_GRIPPER
        elif target in ["close", "lock", "grasp", "pick up"]:
            return RobotAction.GRASP_OBJECT
        else:
            return RobotAction.PLACE_OBJECT
    elif action_type == "speak":
        return RobotAction.SPEAK
    elif action_type == "listen":
        return RobotAction.LISTEN
    else:
        return RobotAction.NAVIGATE_TO_POSE  # Default fallback
```

### Parameter Mapping

Convert natural language parameters to robot-specific parameters:

```python
def map_parameters(robot_action: RobotAction, target: str, text_params: Dict[str, str]) -> Dict[str, Any]:
    """
    Map natural language parameters to robot action parameters
    """
    params = {}

    if robot_action == RobotAction.NAVIGATE_TO_POSE:
        # Convert location name to pose
        params["pose"] = get_pose_for_location(target)
        params["speed"] = text_params.get("speed", "normal")

    elif robot_action == RobotAction.GRASP_OBJECT:
        # Convert object description to grasp parameters
        params["object_name"] = target
        params["grasp_type"] = determine_grasp_type(target)
        params["approach_direction"] = text_params.get("approach", "top_down")

    elif robot_action == RobotAction.PLACE_OBJECT:
        params["target_pose"] = get_pose_for_location(target)
        params["placement_type"] = text_params.get("placement", "careful")

    elif robot_action == RobotAction.SPEAK:
        params["text"] = target
        params["voice_pitch"] = text_params.get("pitch", "normal")
        params["speed"] = text_params.get("speed", "normal")

    return params

def get_pose_for_location(location_name: str) -> Dict:
    """
    Get pose for a named location
    """
    # This would typically query a location database
    location_poses = {
        "kitchen": {"x": 2.5, "y": 1.0, "z": 0.0, "orientation": [0, 0, 0, 1]},
        "living_room": {"x": 0.0, "y": 0.0, "z": 0.0, "orientation": [0, 0, 0, 1]},
        "bedroom": {"x": -1.5, "y": 2.0, "z": 0.0, "orientation": [0, 0, 0, 1]},
        "table": {"x": 1.0, "y": 0.5, "z": 0.8, "orientation": [0, 0, 0, 1]},
        "counter": {"x": 2.0, "y": 0.0, "z": 0.9, "orientation": [0, 0, 0, 1]},
        "couch": {"x": 0.5, "y": -1.0, "z": 0.5, "orientation": [0, 0, 0, 1]}
    }

    return location_poses.get(location_name, {"x": 0.0, "y": 0.0, "z": 0.0, "orientation": [0, 0, 0, 1]})

def determine_grasp_type(object_name: str) -> str:
    """
    Determine appropriate grasp type based on object
    """
    small_objects = ["pen", "keys", "phone", "cup", "bottle", "book"]
    large_objects = ["box", "bag", "hat", "coat"]

    if object_name in small_objects:
        return "pinch_grasp"
    elif object_name in large_objects:
        return "power_grasp"
    else:
        return "pinch_grasp"  # Default
```

## Sequence Generation

### Action Sequence Construction

Build the final sequence of robot actions:

```python
@dataclass
class RobotActionStep:
    action: RobotAction
    parameters: Dict[str, Any]
    description: str
    timeout: float = 30.0  # seconds
    retries: int = 3

def generate_action_sequence(natural_language: str) -> List[RobotActionStep]:
    """
    Generate a sequence of robot actions from natural language
    """
    # Step 1: Parse the natural language
    intent = classify_intent(natural_language)
    entities = extract_entities(natural_language)

    # Step 2: Decompose the task
    task_steps = decompose_task(intent, entities, natural_language)

    # Step 3: Map to robot actions
    action_sequence = []
    for task_step in task_steps:
        robot_action = map_to_robot_action(
            task_step.action_type,
            task_step.target,
            task_step.parameters
        )

        params = map_parameters(robot_action, task_step.target, task_step.parameters)

        action_sequence.append(RobotActionStep(
            action=robot_action,
            parameters=params,
            description=task_step.description
        ))

    # Step 4: Optimize the sequence
    action_sequence = optimize_sequence(action_sequence)

    return action_sequence

def optimize_sequence(actions: List[RobotActionStep]) -> List[RobotActionStep]:
    """
    Optimize the action sequence for efficiency
    """
    # Combine similar actions
    optimized = []

    i = 0
    while i < len(actions):
        current = actions[i]

        # Check if we can combine with next action
        if (i < len(actions) - 1 and
            current.action == RobotAction.NAVIGATE_TO_POSE and
            actions[i+1].action == RobotAction.NAVIGATE_TO_POSE):
            # Combine navigation to nearby locations
            combined_pose = combine_poses(current.parameters["pose"], actions[i+1].parameters["pose"])
            optimized.append(RobotActionStep(
                action=RobotAction.NAVIGATE_TO_POSE,
                parameters={"pose": combined_pose},
                description=f"Navigate via {current.parameters['pose']} to {actions[i+1].parameters['pose']}"
            ))
            i += 2  # Skip next action since it's combined
        else:
            optimized.append(current)
            i += 1

    return optimized

def combine_poses(pose1: Dict, pose2: Dict) -> Dict:
    """
    Combine two poses (simplified implementation)
    """
    # This would implement a more sophisticated pose combination
    # For now, just return the second pose
    return pose2
```

## Validation and Safety Checks

### Sequence Validation

Verify the action sequence is executable and safe:

```python
def validate_action_sequence(sequence: List[RobotActionStep]) -> tuple[bool, List[str]]:
    """
    Validate that the action sequence is executable and safe
    """
    errors = []

    for i, action_step in enumerate(sequence):
        # Check action parameters
        param_errors = validate_action_parameters(action_step)
        errors.extend([f"Step {i}: {error}" for error in param_errors])

        # Check safety constraints
        safety_errors = check_safety_constraints(action_step)
        errors.extend([f"Step {i}: {error}" for error in safety_errors])

    return len(errors) == 0, errors

def validate_action_parameters(action_step: RobotActionStep) -> List[str]:
    """
    Validate parameters for a specific action
    """
    errors = []

    if action_step.action == RobotAction.NAVIGATE_TO_POSE:
        pose = action_step.parameters.get("pose")
        if not pose:
            errors.append("Missing pose parameter for navigation")
        else:
            if not all(key in pose for key in ["x", "y", "z"]):
                errors.append("Pose missing required coordinates")

    elif action_step.action == RobotAction.GRASP_OBJECT:
        obj_name = action_step.parameters.get("object_name")
        if not obj_name:
            errors.append("Missing object name for grasp action")

    return errors

def check_safety_constraints(action_step: RobotActionStep) -> List[str]:
    """
    Check safety constraints for an action
    """
    errors = []

    # Example safety checks
    if action_step.action == RobotAction.NAVIGATE_TO_POSE:
        pose = action_step.parameters["pose"]
        # Check if pose is in a safe area
        if not is_safe_navigation_target(pose):
            errors.append("Navigation target is in unsafe area")

    # Check speed parameters
    speed = action_step.parameters.get("speed", "normal")
    if speed == "fast" and action_step.action == RobotAction.MOVE_ARM:
        errors.append("Fast arm movements are disabled for safety")

    return errors

def is_safe_navigation_target(pose: Dict) -> bool:
    """
    Check if navigation target is in a safe area
    """
    # This would typically check against a safety map
    # For now, just return True
    return True
```

## Integration with LLMs

### Prompt Engineering for Action Generation

Use LLMs to assist with action sequence generation:

```python
def generate_action_sequence_with_llm(natural_language: str, llm_client) -> List[RobotActionStep]:
    """
    Use LLM to assist with action sequence generation
    """
    prompt = f"""
    Convert the following natural language command into a sequence of robotic actions:

    Command: "{natural_language}"

    Available actions:
    - NAVIGATE_TO_POSE: Move robot to a specific location
    - GRASP_OBJECT: Pick up an object
    - PLACE_OBJECT: Place an object at a location
    - DETECT_OBJECT: Look for a specific object
    - SPEAK: Speak a phrase
    - STOP_ROBOT: Stop robot movement

    Please provide:
    1. A sequence of actions
    2. Required parameters for each action
    3. Dependencies between actions
    4. Safety considerations

    Format as JSON with structure:
    {{
        "actions": [
            {{
                "action_type": "...",
                "target": "...",
                "parameters": {{}},
                "description": "..."
            }}
        ]
    }}
    """

    response = llm_client.generate(prompt)

    try:
        result = json.loads(response)
        # Convert to RobotActionStep objects
        action_sequence = []
        for action_data in result.get("actions", []):
            robot_action = map_to_robot_action(
                action_data["action_type"],
                action_data["target"],
                action_data.get("parameters", {})
            )

            params = map_parameters(robot_action, action_data["target"], action_data.get("parameters", {}))

            action_sequence.append(RobotActionStep(
                action=robot_action,
                parameters=params,
                description=action_data["description"]
            ))

        return action_sequence
    except json.JSONDecodeError:
        # Fallback to traditional parsing
        return generate_action_sequence(natural_language)
```

This comprehensive approach to converting natural language to robot actions provides a robust framework for the VLA system to understand and execute complex human instructions while ensuring safety and reliability.