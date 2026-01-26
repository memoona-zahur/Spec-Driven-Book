# Intent Extraction from Transcribed Text

## Understanding User Intent in Voice Commands

Once speech has been converted to text, the next critical step in the VLA pipeline is extracting the underlying intent from the transcribed command. This process transforms natural language into structured, actionable robot instructions.

## Overview of Intent Extraction

Intent extraction involves understanding what the user wants the robot to do by analyzing the transcribed text. The process includes:

1. **Command Classification**: Determining the type of action requested
2. **Entity Recognition**: Identifying objects, locations, and parameters
3. **Dependency Parsing**: Understanding relationships between different parts of the command
4. **Structured Output**: Creating a machine-readable representation of the intent

## Command Classification

### Action Categories
Voice commands in robotic systems typically fall into several categories:

- **Navigation Commands**: "Go to the kitchen", "Come here"
- **Manipulation Commands**: "Pick up the red ball", "Open the door"
- **Interaction Commands**: "Say hello", "Wave your hand"
- **Information Requests**: "What is in the room?", "Tell me the time"
- **Query Commands**: "Where is the coffee?", "Show me the blue box"

### Classification Approach
```python
from enum import Enum
from typing import List, Dict, Any

class ActionType(Enum):
    NAVIGATE = "navigate"
    MANIPULATE = "manipulate"
    INTERACT = "interact"
    INFORM = "inform"
    QUERY = "query"

def classify_command(text: str) -> ActionType:
    """
    Classify the command based on keywords and patterns
    """
    text_lower = text.lower()

    # Navigation patterns
    navigate_keywords = ["go to", "come to", "move to", "navigate to", "walk to", "drive to"]
    if any(keyword in text_lower for keyword in navigate_keywords):
        return ActionType.NAVIGATE

    # Manipulation patterns
    manipulation_keywords = ["pick up", "grasp", "take", "get", "bring", "place", "put", "move"]
    if any(keyword in text_lower for keyword in manipulation_keywords):
        return ActionType.MANIPULATE

    # Interaction patterns
    interaction_keywords = ["say", "tell", "speak", "wave", "point", "look"]
    if any(keyword in text_lower for keyword in interaction_keywords):
        return ActionType.INTERACT

    # Information patterns
    inform_keywords = ["what", "tell me", "explain", "describe"]
    if any(keyword in text_lower for keyword in inform_keywords):
        return ActionType.INFORM

    # Query patterns
    query_keywords = ["where", "locate", "find", "show me", "show"]
    if any(keyword in text_lower for keyword in query_keywords):
        return ActionType.QUERY

    # Default to navigation if uncertain
    return ActionType.NAVIGATE
```

## Entity Recognition

### Named Entity Recognition (NER) for Robotics
Identify important entities in the command:

- **Objects**: "red ball", "blue cup", "door"
- **Locations**: "kitchen", "living room", "table"
- **Quantities**: "three", "two meters", "slowly"
- **Colors**: "red", "blue", "green"
- **Shapes**: "ball", "box", "cup"

### Entity Extraction
```python
import re
from dataclasses import dataclass
from typing import Optional, List

@dataclass
class Entity:
    text: str
    entity_type: str
    start_pos: int
    end_pos: int

def extract_entities(text: str) -> List[Entity]:
    """
    Extract entities from the text
    """
    entities = []

    # Color patterns
    color_patterns = r"\b(red|blue|green|yellow|black|white|orange|purple|pink|brown)\b"
    for match in re.finditer(color_patterns, text, re.IGNORECASE):
        entities.append(Entity(
            text=match.group(),
            entity_type="COLOR",
            start_pos=match.start(),
            end_pos=match.end()
        ))

    # Object patterns
    object_patterns = r"\b(ball|cup|box|door|table|chair|book|pen|bottle)\b"
    for match in re.finditer(object_patterns, text, re.IGNORECASE):
        entities.append(Entity(
            text=match.group(),
            entity_type="OBJECT",
            start_pos=match.start(),
            end_pos=match.end()
        ))

    # Location patterns
    location_patterns = r"\b(kitchen|living room|bedroom|office|hallway|bathroom|garage|garden|outside)\b"
    for match in re.finditer(location_patterns, text, re.IGNORECASE):
        entities.append(Entity(
            text=match.group(),
            entity_type="LOCATION",
            start_pos=match.start(),
            end_pos=match.end()
        ))

    # Quantity patterns
    quantity_patterns = r"\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\b"
    for match in re.finditer(quantity_patterns, text, re.IGNORECASE):
        entities.append(Entity(
            text=match.group(),
            entity_type="QUANTITY",
            start_pos=match.start(),
            end_pos=match.end()
        ))

    return entities
```

## Dependency Parsing

### Understanding Relationships
Analyze the grammatical structure to understand relationships between entities:

- **Subject-Verb-Object**: "Robot, pick up the red ball" (robot=subject, pick up=verb, red ball=object)
- **Prepositional Phrases**: "Put the ball in the box" (ball=object, box=location)
- **Modifiers**: "Slowly open the door" (slowly modifies open)

### Parsing Approach
```python
def parse_dependencies(text: str, entities: List[Entity]):
    """
    Parse dependencies to understand relationships between entities
    """
    # This is a simplified approach
    # In practice, you'd use a dependency parser like spaCy

    dependencies = {}

    # Look for prepositional relationships
    for entity in entities:
        # Find prepositions near entities
        text_lower = text.lower()
        entity_start = entity.start_pos
        entity_end = entity.end_pos

        # Look for prepositions like "in", "on", "under", "to" near the entity
        preposition_patterns = r"\b(in|on|under|to|from|with|at|by)\b"
        for prep_match in re.finditer(preposition_patterns, text_lower):
            prep_start = prep_match.start()
            prep_end = prep_match.end()

            # If preposition is near this entity
            if abs(prep_start - entity_end) < 10 or abs(entity_start - prep_end) < 10:
                dependencies[f"{entity.text}_prep_{prep_match.group()}"] = prep_match.group()

    return dependencies
```

## Structured Intent Output

### Intent Representation
Create a structured representation that can be processed by the robot's action planning system:

```python
from dataclasses import dataclass
from typing import List, Dict, Any, Optional

@dataclass
class RobotIntent:
    action_type: ActionType
    primary_object: Optional[str] = None
    target_location: Optional[str] = None
    secondary_objects: List[str] = None
    parameters: Dict[str, Any] = None
    confidence: float = 0.0
    raw_command: str = ""

    def __post_init__(self):
        if self.secondary_objects is None:
            self.secondary_objects = []
        if self.parameters is None:
            self.parameters = {}

def extract_intent(text: str) -> RobotIntent:
    """
    Extract structured intent from text
    """
    action_type = classify_command(text)
    entities = extract_entities(text)
    dependencies = parse_dependencies(text, entities)

    # Initialize intent
    intent = RobotIntent(
        action_type=action_type,
        raw_command=text,
        confidence=0.8  # Placeholder confidence
    )

    # Assign entities to appropriate slots
    for entity in entities:
        if entity.entity_type == "OBJECT":
            if intent.primary_object is None:
                intent.primary_object = entity.text
            else:
                intent.secondary_objects.append(entity.text)
        elif entity.entity_type == "LOCATION":
            intent.target_location = entity.text
        elif entity.entity_type in ["COLOR", "QUANTITY"]:
            intent.parameters[entity.entity_type.lower()] = entity.text

    return intent
```

## Context Integration

### Using Environmental Context
Integrate with the robot's environmental understanding:

```python
class ContextAwareIntentExtractor:
    def __init__(self, knowledge_base):
        self.knowledge_base = knowledge_base

    def extract_intent_with_context(self, text: str, environment_context: Dict):
        """
        Extract intent considering environmental context
        """
        basic_intent = extract_intent(text)

        # Use environmental context to disambiguate
        if basic_intent.primary_object:
            # Check if object is visible/known in environment
            known_objects = environment_context.get("visible_objects", [])
            if basic_intent.primary_object not in known_objects:
                # Object might be ambiguous, use context to resolve
                resolved_object = self.resolve_ambiguous_object(
                    basic_intent.primary_object,
                    environment_context
                )
                basic_intent.primary_object = resolved_object

        return basic_intent

    def resolve_ambiguous_object(self, obj_desc: str, env_context: Dict):
        """
        Resolve ambiguous object descriptions using environmental context
        """
        # Use color, size, location context to identify the correct object
        # Implementation would depend on the specific perception system
        return obj_desc  # Simplified for example
```

## Validation and Confidence Scoring

### Intent Validation
Validate the extracted intent for plausibility:

```python
def validate_intent(intent: RobotIntent) -> bool:
    """
    Validate if the extracted intent is plausible
    """
    # Check if required fields are present for action type
    if intent.action_type == ActionType.MANIPULATE:
        if not intent.primary_object:
            return False

    if intent.action_type == ActionType.NAVIGATE:
        if not intent.target_location:
            return False

    # Check for semantic consistency
    if intent.action_type == ActionType.MANIPULATE and intent.target_location:
        # If manipulating, ensure we have a location to manipulate to
        pass

    return True

def calculate_intent_confidence(intent: RobotIntent, text: str) -> float:
    """
    Calculate confidence in the extracted intent
    """
    # Start with base confidence
    confidence = intent.confidence

    # Increase confidence for specific patterns
    if intent.primary_object:
        confidence += 0.1
    if intent.target_location:
        confidence += 0.1

    # Decrease confidence for ambiguous patterns
    if "or" in text.lower():
        confidence -= 0.1
    if "?" in text:
        confidence -= 0.1

    return max(0.0, min(1.0, confidence))
```

## Integration with ROS 2

### Message Structure
Define ROS 2 messages for intent communication:

```python
# In vla_interfaces/msg/RobotIntent.msg
"""
string action_type
string primary_object
string target_location
string[] secondary_objects
dictionary parameters  # key-value pairs
float32 confidence
string raw_command
time timestamp
"""

def create_ros_intent_msg(intent: RobotIntent):
    """
    Create ROS 2 message from RobotIntent
    """
    from vla_interfaces.msg import RobotIntent as RobotIntentMsg

    msg = RobotIntentMsg()
    msg.action_type = intent.action_type.value
    msg.primary_object = intent.primary_object or ""
    msg.target_location = intent.target_location or ""
    msg.secondary_objects = intent.secondary_objects
    msg.confidence = intent.confidence
    msg.raw_command = intent.raw_command
    msg.timestamp = Clock().now().to_msg()

    # Convert parameters dictionary to ROS message format
    # Implementation would depend on the specific message structure

    return msg
```

## Error Handling and Clarification

### Handling Ambiguous Commands
When intent is unclear, implement clarification strategies:

```python
def handle_ambiguous_intent(intent: RobotIntent, original_text: str):
    """
    Handle cases where intent is ambiguous
    """
    if not validate_intent(intent):
        # Generate clarification request
        clarification = generate_clarification_request(intent, original_text)
        return clarification

    return None

def generate_clarification_request(intent: RobotIntent, original_text: str) -> str:
    """
    Generate a clarification request for ambiguous commands
    """
    missing_parts = []

    if intent.action_type == ActionType.NAVIGATE and not intent.target_location:
        missing_parts.append("destination")

    if intent.action_type == ActionType.MANIPULATE and not intent.primary_object:
        missing_parts.append("object to manipulate")

    if missing_parts:
        return f"I heard '{original_text}' but I'm not sure about the {' and '.join(missing_parts)}. Could you clarify?"

    return f"I heard '{original_text}' but I'm not sure what you mean. Could you rephrase that?"
```

## Performance Considerations

### Real-time Processing
Optimize for real-time robotic applications:

- **Efficient Parsing**: Use fast NLP models optimized for robotics
- **Caching**: Cache frequently recognized patterns
- **Parallel Processing**: Process multiple aspects of intent extraction simultaneously

This intent extraction process transforms natural language voice commands into structured robot instructions that can be processed by the action planning system, enabling natural human-robot interaction in the VLA framework.