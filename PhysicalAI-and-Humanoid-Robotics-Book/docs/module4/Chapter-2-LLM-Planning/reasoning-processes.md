# Reasoning Processes

## Cognitive Reasoning for Robotic Decision Making

This document outlines the reasoning processes that enable the Vision-Language-Action (VLA) system to make intelligent decisions when interpreting and executing natural language commands. These reasoning processes bridge the gap between human communication and robotic action.

## Overview of Reasoning in VLA Systems

Reasoning in the VLA system encompasses several cognitive processes:

1. **Logical Reasoning**: Applying logical rules to derive conclusions
2. **Spatial Reasoning**: Understanding and navigating physical space
3. **Temporal Reasoning**: Managing time-dependent actions and sequences
4. **Probabilistic Reasoning**: Handling uncertainty and making decisions under uncertainty
5. **Causal Reasoning**: Understanding cause-effect relationships
6. **Commonsense Reasoning**: Applying general world knowledge

## Logical Reasoning

### Propositional and Predicate Logic

Apply formal logic to interpret and validate commands:

```python
from typing import Dict, List, Tuple, Union
from dataclasses import dataclass

@dataclass
class LogicalStatement:
    predicate: str
    arguments: List[str]
    truth_value: float  # 0.0 to 1.0 for probabilistic logic

@dataclass
class Rule:
    premises: List[LogicalStatement]
    conclusion: LogicalStatement
    confidence: float

class LogicalReasoner:
    def __init__(self):
        self.rules = []
        self.facts = []

    def add_rule(self, rule: Rule):
        """Add a logical rule to the knowledge base"""
        self.rules.append(rule)

    def add_fact(self, fact: LogicalStatement):
        """Add a fact to the knowledge base"""
        self.facts.append(fact)

    def forward_chain(self) -> List[LogicalStatement]:
        """
        Apply forward chaining to derive new facts
        """
        new_facts = []
        changed = True

        while changed:
            changed = False
            for rule in self.rules:
                # Check if all premises are satisfied
                if self.all_premises_satisfied(rule.premises):
                    # Derive conclusion if not already known
                    if not self.statement_exists(rule.conclusion):
                        derived_fact = LogicalStatement(
                            predicate=rule.conclusion.predicate,
                            arguments=rule.conclusion.arguments,
                            truth_value=min([f.truth_value for f in self.match_facts(rule.premises)]) * rule.confidence
                        )
                        new_facts.append(derived_fact)
                        self.facts.append(derived_fact)
                        changed = True

        return new_facts

    def all_premises_satisfied(self, premises: List[LogicalStatement]) -> bool:
        """Check if all premises are satisfied in the knowledge base"""
        for premise in premises:
            if not self.statement_exists(premise):
                return False
        return True

    def statement_exists(self, statement: LogicalStatement) -> bool:
        """Check if a statement exists in the knowledge base"""
        for fact in self.facts:
            if (fact.predicate == statement.predicate and
                fact.arguments == statement.arguments):
                return fact.truth_value > 0.5  # Consider true if confidence > 0.5
        return False

    def match_facts(self, statements: List[LogicalStatement]) -> List[LogicalStatement]:
        """Find matching facts in the knowledge base"""
        matches = []
        for stmt in statements:
            for fact in self.facts:
                if (fact.predicate == stmt.predicate and
                    fact.arguments == stmt.arguments):
                    matches.append(fact)
        return matches
```

### Rule-Based Reasoning

Implement rules for common robotic tasks:

```python
def create_robotics_rules() -> List[Rule]:
    """
    Create common robotics reasoning rules
    """
    rules = []

    # If robot is holding an object, it cannot grasp another
    rules.append(Rule(
        premises=[
            LogicalStatement("holding", ["robot", "?object"], 1.0),
            LogicalStatement("grasp", ["robot", "?other_object"], 1.0)
        ],
        conclusion=LogicalStatement("conflict", ["grasp_while_holding", "?object", "?other_object"], 1.0),
        confidence=1.0
    ))

    # If object is fragile, use careful manipulation
    rules.append(Rule(
        premises=[
            LogicalStatement("fragile", ["?object"], 1.0),
            LogicalStatement("manipulate", ["robot", "?object"], 1.0)
        ],
        conclusion=LogicalStatement("use_careful_manipulation", ["?object"], 1.0),
        confidence=0.9
    ))

    # If human is nearby, maintain safe distance
    rules.append(Rule(
        premises=[
            LogicalStatement("human_nearby", ["?location"], 1.0),
            LogicalStatement("navigate_to", ["robot", "?location"], 1.0)
        ],
        conclusion=LogicalStatement("maintain_safe_distance", ["robot", "?human"], 1.0),
        confidence=1.0
    ))

    return rules
```

## Spatial Reasoning

### Understanding Spatial Relationships

Process spatial information from natural language commands:

```python
from enum import Enum
import math

class SpatialRelation(Enum):
    NEAR = "near"
    FAR = "far"
    LEFT_OF = "left_of"
    RIGHT_OF = "right_of"
    BEHIND = "behind"
    IN_FRONT_OF = "in_front_of"
    INSIDE = "inside"
    ON_TOP_OF = "on_top_of"
    NEXT_TO = "next_to"
    BETWEEN = "between"

@dataclass
class SpatialObject:
    name: str
    position: Tuple[float, float, float]
    orientation: Tuple[float, float, float, float]  # Quaternion
    size: Tuple[float, float, float]  # Width, height, depth

class SpatialReasoner:
    def __init__(self):
        self.objects = {}
        self.spatial_relations = {}

    def add_object(self, obj: SpatialObject):
        """Add an object to the spatial knowledge base"""
        self.objects[obj.name] = obj

    def infer_spatial_relation(self, obj1: str, obj2: str) -> SpatialRelation:
        """
        Infer spatial relationship between two objects
        """
        if obj1 not in self.objects or obj2 not in self.objects:
            return None

        pos1 = self.objects[obj1].position
        pos2 = self.objects[obj2].position

        # Calculate vector from obj1 to obj2
        dx = pos2[0] - pos1[0]
        dy = pos2[1] - pos1[1]
        dz = pos2[2] - pos1[2]

        distance = math.sqrt(dx*dx + dy*dy + dz*dz)

        # Determine spatial relationship based on position and distance
        if distance < 0.5:  # Less than 50cm apart
            return SpatialRelation.NEXT_TO
        elif distance < 2.0:  # Less than 2m apart
            return SpatialRelation.NEAR
        else:
            return SpatialRelation.FAR

    def resolve_relative_position(self, reference_obj: str, relation: SpatialRelation, target_obj: str = None) -> Tuple[float, float, float]:
        """
        Resolve a relative position to absolute coordinates
        """
        if reference_obj not in self.objects:
            return None

        ref_pos = self.objects[reference_obj].position

        if relation == SpatialRelation.LEFT_OF:
            # Move to the left of the reference object
            return (ref_pos[0] - 0.5, ref_pos[1], ref_pos[2])
        elif relation == SpatialRelation.RIGHT_OF:
            return (ref_pos[0] + 0.5, ref_pos[1], ref_pos[2])
        elif relation == SpatialRelation.BEHIND:
            return (ref_pos[0], ref_pos[1] - 0.5, ref_pos[2])
        elif relation == SpatialRelation.IN_FRONT_OF:
            return (ref_pos[0], ref_pos[1] + 0.5, ref_pos[2])
        elif relation == SpatialRelation.NEAR:
            # Return a position close to the reference
            return (ref_pos[0] + 0.3, ref_pos[1], ref_pos[2])
        else:
            # Default: return reference position
            return ref_pos

    def check_spatial_feasibility(self, action: str, obj1: str, obj2: str = None) -> bool:
        """
        Check if a spatial action is feasible
        """
        if action == "navigate_to" and obj2:
            # Check if path to object is clear
            return self.path_clear(obj1, obj2)
        elif action == "grasp" and obj2:
            # Check if object is reachable
            return self.within_reach(obj1, obj2)
        return True

    def path_clear(self, start_obj: str, end_obj: str) -> bool:
        """Check if path between two objects is clear of obstacles"""
        # Implementation would check occupancy grid or collision map
        return True  # Simplified

    def within_reach(self, robot_obj: str, target_obj: str) -> bool:
        """Check if target object is within robot's reach"""
        if robot_obj not in self.objects or target_obj not in self.objects:
            return False

        robot_pos = self.objects[robot_obj].position
        target_pos = self.objects[target_obj].position

        distance = math.sqrt(
            (target_pos[0] - robot_pos[0])**2 +
            (target_pos[1] - robot_pos[1])**2 +
            (target_pos[2] - robot_pos[2])**2
        )

        # Assume robot reach is 1 meter
        return distance <= 1.0
```

## Temporal Reasoning

### Managing Time-Dependent Actions

Handle temporal aspects of task execution:

```python
from datetime import datetime, timedelta
from typing import Optional

@dataclass
class TemporalConstraint:
    action: str
    earliest_start: Optional[datetime] = None
    latest_start: Optional[datetime] = None
    duration: Optional[timedelta] = None
    deadline: Optional[datetime] = None

@dataclass
class TemporalEvent:
    action: str
    start_time: datetime
    end_time: datetime
    dependencies: List[str]  # Other events that must complete first

class TemporalReasoner:
    def __init__(self):
        self.constraints = []
        self.events = []
        self.current_time = datetime.now()

    def add_temporal_constraint(self, constraint: TemporalConstraint):
        """Add a temporal constraint to the system"""
        self.constraints.append(constraint)

    def schedule_event(self, action: str, duration: timedelta, dependencies: List[str] = None) -> TemporalEvent:
        """
        Schedule an event with temporal constraints
        """
        # Find earliest possible start time based on dependencies
        earliest_start = self.current_time
        if dependencies:
            for dep in dependencies:
                dep_event = next((e for e in self.events if e.action == dep), None)
                if dep_event:
                    earliest_start = max(earliest_start, dep_event.end_time)

        # Apply temporal constraints
        constraint = next((c for c in self.constraints if c.action == action), None)
        if constraint:
            if constraint.earliest_start:
                earliest_start = max(earliest_start, constraint.earliest_start)
            if constraint.latest_start and earliest_start > constraint.latest_start:
                raise ValueError(f"Cannot schedule {action} - past latest start time")

        # Calculate end time
        end_time = earliest_start + duration

        # Check deadline constraints
        if constraint and constraint.deadline and end_time > constraint.deadline:
            raise ValueError(f"Cannot schedule {action} - exceeds deadline")

        event = TemporalEvent(
            action=action,
            start_time=earliest_start,
            end_time=end_time,
            dependencies=dependencies or []
        )

        self.events.append(event)
        return event

    def predict_future_state(self, time_horizon: timedelta) -> Dict[str, str]:
        """
        Predict system state at a future time
        """
        future_time = self.current_time + time_horizon
        state = {}

        for event in self.events:
            if event.start_time <= future_time <= event.end_time:
                state[event.action] = "in_progress"
            elif future_time < event.start_time:
                state[event.action] = "pending"
            else:
                state[event.action] = "completed"

        return state

    def detect_temporal_conflicts(self) -> List[Tuple[str, str, str]]:
        """
        Detect temporal conflicts between scheduled events
        """
        conflicts = []

        for i, event1 in enumerate(self.events):
            for j, event2 in enumerate(self.events[i+1:], i+1):
                # Check for overlapping times
                if (event1.start_time < event2.end_time and
                    event2.start_time < event1.end_time):
                    conflicts.append((
                        event1.action,
                        event2.action,
                        f"Time overlap: {event1.start_time}-{event1.end_time} vs {event2.start_time}-{event2.end_time}"
                    ))

        return conflicts
```

## Probabilistic Reasoning

### Handling Uncertainty in Perception and Action

Manage uncertainty in the VLA system:

```python
import numpy as np
from scipy.stats import norm

@dataclass
class BeliefState:
    beliefs: Dict[str, float]  # Entity -> belief strength (0.0 to 1.0)
    uncertainty: Dict[str, float]  # Entity -> uncertainty (0.0 to 1.0)

class ProbabilisticReasoner:
    def __init__(self):
        self.beliefs = BeliefState({}, {})
        self.sensor_models = {}
        self.action_effects = {}

    def update_belief(self, observation: Dict[str, float], confidence: float = 0.8):
        """
        Update beliefs based on observation using Bayesian updating
        """
        for entity, observed_value in observation.items():
            current_belief = self.beliefs.beliefs.get(entity, 0.5)
            current_uncertainty = self.beliefs.uncertainty.get(entity, 0.3)

            # Bayesian update
            new_belief = (current_belief * (1 - confidence) + observed_value * confidence) / (1)
            new_uncertainty = current_uncertainty * (1 - confidence)

            self.beliefs.beliefs[entity] = new_belief
            self.beliefs.uncertainty[entity] = new_uncertainty

    def predict_action_outcome(self, action: str, preconditions: Dict[str, float]) -> Dict[str, float]:
        """
        Predict the outcome of an action based on preconditions
        """
        outcome = {}

        # Get action model (simplified)
        action_model = self.action_effects.get(action, {})

        for condition, value in preconditions.items():
            # Apply action effects with uncertainty
            effect_strength = action_model.get(condition, 0.7)  # Default 70% effect
            outcome[condition] = value * effect_strength

        return outcome

    def assess_risk(self, action: str, context: Dict[str, float]) -> float:
        """
        Assess the risk of taking an action given the current context
        """
        # Risk factors based on uncertainty and context
        risk = 0.0

        # Higher risk with higher uncertainty
        for entity, uncertainty in self.beliefs.uncertainty.items():
            if uncertainty > 0.5:  # High uncertainty
                risk += uncertainty * 0.2

        # Risk based on context
        if context.get("fragile_object", 0) > 0.7:
            risk += 0.3
        if context.get("human_nearby", 0) > 0.8:
            risk += 0.4
        if context.get("unstable_object", 0) > 0.6:
            risk += 0.2

        # Cap risk at 1.0
        return min(1.0, risk)

    def make_decision_under_uncertainty(self, candidate_actions: List[str], context: Dict[str, float]) -> str:
        """
        Select the best action considering uncertainty and risk
        """
        best_action = None
        best_expected_utility = float('-inf')

        for action in candidate_actions:
            # Calculate expected utility
            predicted_outcome = self.predict_action_outcome(action, context)
            risk = self.assess_risk(action, context)

            # Expected utility = (benefit * (1 - risk)) - (cost * risk)
            benefit = sum(predicted_outcome.values()) / len(predicted_outcome) if predicted_outcome else 0.5
            cost = risk  # Simplified cost model
            expected_utility = (benefit * (1 - risk)) - (cost * risk)

            if expected_utility > best_expected_utility:
                best_expected_utility = expected_utility
                best_action = action

        return best_action
```

## Commonsense Reasoning

### Applying General World Knowledge

Incorporate general knowledge into decision making:

```python
@dataclass
class CommonsenseFact:
    subject: str
    relation: str
    object: str
    confidence: float
    source: str

class CommonsenseReasoner:
    def __init__(self):
        self.facts = []
        self.common_knowledge = self.initialize_common_knowledge()

    def initialize_common_knowledge(self) -> Dict[str, List[CommonsenseFact]]:
        """
        Initialize common knowledge base
        """
        knowledge = {
            "containers": [
                CommonsenseFact("box", "can_contain", "small_objects", 0.9, "common_sense"),
                CommonsenseFact("cup", "can_contain", "liquids", 0.95, "common_sense"),
                CommonsenseFact("refrigerator", "can_contain", "food_items", 0.9, "common_sense")
            ],
            "affordances": [
                CommonsenseFact("cup", "can_be_grasped", "with_hand", 0.9, "common_sense"),
                CommonsenseFact("ball", "can_be_grasped", "with_hand", 0.8, "common_sense"),
                CommonsenseFact("table", "can_support", "objects", 0.95, "common_sense")
            ],
            "safety": [
                CommonsenseFact("fire", "is_dangerous", "for_humans", 0.99, "common_sense"),
                CommonsenseFact("sharp_object", "requires_careful_handling", "with_gripper", 0.9, "common_sense"),
                CommonsenseFact("hot_surface", "is_dangerous", "for_robot", 0.85, "common_sense")
            ]
        }
        return knowledge

    def infer_properties(self, entity: str) -> Dict[str, List[str]]:
        """
        Infer properties of an entity based on common knowledge
        """
        properties = {
            "can_contain": [],
            "can_be_used_for": [],
            "safety_requirements": [],
            "interaction_methods": []
        }

        # Look for facts about this entity
        for category, facts in self.common_knowledge.items():
            for fact in facts:
                if fact.subject == entity:
                    if fact.relation == "can_contain":
                        properties["can_contain"].append(fact.object)
                    elif fact.relation == "can_be_grasped":
                        properties["interaction_methods"].append(fact.object)
                    elif fact.relation == "is_dangerous":
                        properties["safety_requirements"].append(fact.object)

        return properties

    def validate_command_safety(self, command: str, context: Dict[str, str]) -> Tuple[bool, List[str]]:
        """
        Validate that a command is safe based on commonsense knowledge
        """
        safety_issues = []

        # Extract objects and actions from command
        command_lower = command.lower()

        # Check for potentially dangerous actions
        if "near fire" in command_lower or "close to heat" in command_lower:
            safety_issues.append("Command involves proximity to dangerous heat source")

        if "fragile" in command_lower or "breakable" in command_lower:
            safety_issues.append("Command involves fragile objects requiring careful handling")

        # Check object properties
        for obj_name, obj_type in context.items():
            obj_properties = self.infer_properties(obj_name)
            if "is_dangerous" in obj_properties.get("safety_requirements", []):
                safety_issues.append(f"Object '{obj_name}' is potentially dangerous")

        return len(safety_issues) == 0, safety_issues

    def suggest_alternatives(self, problematic_command: str, context: Dict[str, str]) -> List[str]:
        """
        Suggest safer alternatives to problematic commands
        """
        alternatives = []

        if "jump" in problematic_command.lower():
            alternatives.append("Walk instead of jumping to avoid falls")
        elif "grab quickly" in problematic_command.lower():
            alternatives.append("Grab slowly and carefully to avoid dropping")
        elif "move fast" in problematic_command.lower():
            alternatives.append("Move at normal speed for better control")

        return alternatives
```

## Integration with LLMs

### LLM-Enhanced Reasoning

Combine symbolic reasoning with LLM capabilities:

```python
class HybridReasoner:
    def __init__(self, llm_client):
        self.llm_client = llm_client
        self.logical_reasoner = LogicalReasoner()
        self.spatial_reasoner = SpatialReasoner()
        self.temporal_reasoner = TemporalReasoner()
        self.probabilistic_reasoner = ProbabilisticReasoner()
        self.commonsense_reasoner = CommonsenseReasoner()

    def reason_about_command(self, command: str, context: Dict[str, str]) -> Dict[str, any]:
        """
        Use hybrid reasoning to understand and plan for a command
        """
        # Step 1: Parse command with LLM
        parsed_command = self.parse_command_with_llm(command)

        # Step 2: Apply logical reasoning
        logical_analysis = self.apply_logical_reasoning(parsed_command)

        # Step 3: Apply spatial reasoning
        spatial_analysis = self.apply_spatial_reasoning(parsed_command, context)

        # Step 4: Apply temporal reasoning
        temporal_analysis = self.apply_temporal_reasoning(parsed_command)

        # Step 5: Apply probabilistic reasoning
        probabilistic_analysis = self.apply_probabilistic_reasoning(parsed_command, context)

        # Step 6: Apply commonsense reasoning
        commonsense_analysis = self.apply_commonsense_reasoning(command, context)

        # Step 7: Synthesize all analyses
        result = {
            "parsed_command": parsed_command,
            "logical_analysis": logical_analysis,
            "spatial_analysis": spatial_analysis,
            "temporal_analysis": temporal_analysis,
            "probabilistic_analysis": probabilistic_analysis,
            "commonsense_analysis": commonsense_analysis,
            "safety_check_passed": commonsense_analysis["is_safe"],
            "feasibility_score": self.calculate_feasibility_score(
                logical_analysis, spatial_analysis, temporal_analysis, probabilistic_analysis
            )
        }

        return result

    def parse_command_with_llm(self, command: str) -> Dict[str, any]:
        """
        Use LLM to parse complex command
        """
        prompt = f"""
        Parse the following command and extract:
        1. Main action
        2. Target objects
        3. Spatial relationships
        4. Temporal constraints
        5. Safety considerations

        Command: "{command}"

        Format as JSON:
        {{
            "main_action": "...",
            "target_objects": [...],
            "spatial_relationships": [...],
            "temporal_constraints": [...],
            "safety_considerations": [...]
        }}
        """

        response = self.llm_client.generate(prompt)
        try:
            return json.loads(response)
        except json.JSONDecodeError:
            # Fallback to simple parsing
            return {
                "main_action": "unknown",
                "target_objects": [],
                "spatial_relationships": [],
                "temporal_constraints": [],
                "safety_considerations": []
            }

    def calculate_feasibility_score(self, logical, spatial, temporal, probabilistic) -> float:
        """
        Calculate overall feasibility score based on all reasoning types
        """
        scores = []

        # Logical feasibility
        if logical.get("conflicts", []):
            scores.append(0.3)  # Low if conflicts exist
        else:
            scores.append(0.9)  # High if no conflicts

        # Spatial feasibility
        if spatial.get("obstacles", []):
            scores.append(0.5)  # Medium if obstacles exist
        else:
            scores.append(0.9)  # High if path is clear

        # Temporal feasibility
        if temporal.get("conflicts", []):
            scores.append(0.4)  # Low if temporal conflicts exist
        else:
            scores.append(0.8)  # High if no conflicts

        # Probabilistic feasibility
        risk = probabilistic.get("risk_level", 0.5)
        scores.append(1.0 - risk)  # Lower risk = higher feasibility

        # Average the scores
        return sum(scores) / len(scores) if scores else 0.5

    def apply_logical_reasoning(self, parsed_command: Dict) -> Dict[str, any]:
        """
        Apply logical reasoning to the parsed command
        """
        # Add facts about the current command
        action_fact = LogicalStatement("requested_action", [parsed_command["main_action"]], 1.0)
        self.logical_reasoner.add_fact(action_fact)

        # Apply rules to check for conflicts
        new_facts = self.logical_reasoner.forward_chain()

        conflicts = [fact for fact in new_facts if "conflict" in fact.predicate]

        return {
            "new_facts_derived": [f.predicate for f in new_facts],
            "conflicts_detected": [c.arguments for c in conflicts],
            "logical_consistency": len(conflicts) == 0
        }

    def apply_spatial_reasoning(self, parsed_command: Dict, context: Dict[str, str]) -> Dict[str, any]:
        """
        Apply spatial reasoning to the parsed command
        """
        # Check spatial feasibility
        obstacles = []
        feasibility_checks = []

        for obj in parsed_command.get("target_objects", []):
            if obj in context:
                # Check if object is reachable
                is_reachable = self.spatial_reasoner.within_reach("robot", obj)
                feasibility_checks.append((obj, is_reachable))

                if not is_reachable:
                    obstacles.append(f"Object {obj} is not reachable")

        return {
            "spatial_feasibility_checks": feasibility_checks,
            "obstacles": obstacles,
            "spatial_relations": parsed_command.get("spatial_relationships", [])
        }

    def apply_temporal_reasoning(self, parsed_command: Dict) -> Dict[str, any]:
        """
        Apply temporal reasoning to the parsed command
        """
        # Check temporal constraints
        conflicts = []
        constraints = []

        for temp_const in parsed_command.get("temporal_constraints", []):
            constraints.append(temp_const)
            # In a real system, this would check against existing schedules

        return {
            "temporal_constraints": constraints,
            "conflicts": conflicts,
            "schedule_feasible": len(conflicts) == 0
        }

    def apply_probabilistic_reasoning(self, parsed_command: Dict, context: Dict[str, str]) -> Dict[str, any]:
        """
        Apply probabilistic reasoning to the parsed command
        """
        # Assess risk based on context
        risk_context = {}
        for key, value in context.items():
            if isinstance(value, (int, float)):
                risk_context[key] = value
            else:
                risk_context[key] = 0.5  # Default medium certainty

        risk_level = self.probabilistic_reasoner.assess_risk(
            parsed_command["main_action"],
            risk_context
        )

        return {
            "risk_level": risk_level,
            "uncertainty_factors": list(context.keys()),
            "recommended_action": "proceed" if risk_level < 0.5 else "request_confirmation"
        }

    def apply_commonsense_reasoning(self, command: str, context: Dict[str, str]) -> Dict[str, any]:
        """
        Apply commonsense reasoning to the command
        """
        is_safe, safety_issues = self.commonsense_reasoner.validate_command_safety(command, context)
        alternatives = self.commonsense_reasoner.suggest_alternatives(command, context)

        return {
            "is_safe": is_safe,
            "safety_issues": safety_issues,
            "suggested_alternatives": alternatives,
            "commonsense_inferences": [self.commonsense_reasoner.infer_properties(obj) for obj in context.keys()]
        }
```

This comprehensive reasoning system enables the VLA system to make intelligent decisions by combining multiple reasoning modalities, ensuring that robotic actions are logical, safe, and appropriate for the given context and commands.