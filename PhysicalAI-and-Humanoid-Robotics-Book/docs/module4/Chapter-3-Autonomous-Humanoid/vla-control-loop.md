# The VLA Control Loop

## Continuous Vision-Language-Action Integration

This document details the Vision-Language-Action (VLA) control loop, which represents the core operational cycle of the autonomous humanoid system. The VLA control loop enables continuous interaction between vision, language, and action, creating a responsive and adaptive robotic system.

## Overview of the Control Loop

The VLA control loop operates as a continuous cycle that integrates perception, cognition, and action:

```
[Perception] → [Cognition] → [Action] → [Effect] → [Perception] → ...
```

In the VLA system, this manifests as:

```
[Visual Perception] → [Language Processing] → [Action Planning] → [Physical Action] → [Sensory Feedback] → [Visual Perception] → ...
```

## Control Loop Components

### 1. Perception Component

The perception component continuously monitors the environment:

```python
import asyncio
import time
from dataclasses import dataclass
from typing import Dict, Any, List
from enum import Enum

class SensorType(Enum):
    CAMERA = "camera"
    MICROPHONE = "microphone"
    LIDAR = "lidar"
    IMU = "imu"
    FORCE_TORQUE = "force_torque"

@dataclass
class SensorData:
    sensor_type: SensorType
    timestamp: float
    data: Any
    confidence: float = 1.0

class PerceptionComponent:
    def __init__(self):
        self.sensors = {}
        self.perception_buffer = []
        self.perception_history = []

    async def start_perception_loop(self):
        """
        Start the continuous perception loop
        """
        while True:
            try:
                # Collect data from all sensors
                sensor_data = await self.collect_sensor_data()

                # Process the sensor data
                processed_data = self.process_sensor_data(sensor_data)

                # Store in perception buffer
                self.perception_buffer.append(processed_data)

                # Update perception history
                self.update_history(processed_data)

                # Yield control to other tasks
                await asyncio.sleep(0.01)  # 10ms sampling rate

            except Exception as e:
                print(f"Perception error: {e}")
                await asyncio.sleep(0.1)  # Longer sleep on error

    async def collect_sensor_data(self) -> Dict[SensorType, SensorData]:
        """
        Collect data from all active sensors
        """
        sensor_data = {}

        # Collect camera data (simplified)
        if "camera" in self.sensors:
            image = self.sensors["camera"].capture()
            sensor_data[SensorType.CAMERA] = SensorData(
                sensor_type=SensorType.CAMERA,
                timestamp=time.time(),
                data=image,
                confidence=0.95
            )

        # Collect audio data
        if "microphone" in self.sensors:
            audio = self.sensors["microphone"].read_audio()
            sensor_data[SensorType.MICROPHONE] = SensorData(
                sensor_type=SensorType.MICROPHONE,
                timestamp=time.time(),
                data=audio,
                confidence=0.90
            )

        # Collect LIDAR data
        if "lidar" in self.sensors:
            scan = self.sensors["lidar"].scan()
            sensor_data[SensorType.LIDAR] = SensorData(
                sensor_type=SensorType.LIDAR,
                timestamp=time.time(),
                data=scan,
                confidence=0.98
            )

        # Collect IMU data
        if "imu" in self.sensors:
            imu_data = self.sensors["imu"].read_imu()
            sensor_data[SensorType.IMU] = SensorData(
                sensor_type=SensorType.IMU,
                timestamp=time.time(),
                data=imu_data,
                confidence=0.99
            )

        return sensor_data

    def process_sensor_data(self, raw_data: Dict[SensorType, SensorData]) -> Dict[str, Any]:
        """
        Process raw sensor data into meaningful information
        """
        processed = {}

        # Process camera data for object detection
        if SensorType.CAMERA in raw_data:
            camera_data = raw_data[SensorType.CAMERA]
            objects = self.detect_objects(camera_data.data)
            processed["objects"] = objects
            processed["scene"] = self.understand_scene(camera_data.data)

        # Process audio data for speech detection
        if SensorType.MICROPHONE in raw_data:
            audio_data = raw_data[SensorType.MICROPHONE]
            voice_activity = self.detect_voice_activity(audio_data.data)
            processed["voice_activity"] = voice_activity
            processed["audio_context"] = self.analyze_audio_context(audio_data.data)

        # Process LIDAR data for obstacle detection
        if SensorType.LIDAR in raw_data:
            lidar_data = raw_data[SensorType.LIDAR]
            obstacles = self.detect_obstacles(lidar_data.data)
            processed["obstacles"] = obstacles
            processed["free_space"] = self.map_free_space(lidar_data.data)

        # Process IMU data for robot state
        if SensorType.IMU in raw_data:
            imu_data = raw_data[SensorType.IMU]
            processed["robot_state"] = self.estimate_robot_state(imu_data.data)

        return processed

    def detect_objects(self, image):
        """
        Detect objects in the image (placeholder implementation)
        """
        # This would use a computer vision model
        return [{"name": "object", "bbox": [0, 0, 100, 100], "confidence": 0.9}]

    def understand_scene(self, image):
        """
        Understand the scene context (placeholder implementation)
        """
        return {"context": "indoor", "layout": "structured"}

    def detect_voice_activity(self, audio):
        """
        Detect if voice activity is present (placeholder implementation)
        """
        return {"voice_detected": True, "confidence": 0.8}

    def analyze_audio_context(self, audio):
        """
        Analyze audio context (placeholder implementation)
        """
        return {"ambient_noise": "low", "speakers": 1}

    def detect_obstacles(self, scan_data):
        """
        Detect obstacles from LIDAR data (placeholder implementation)
        """
        return [{"distance": 1.5, "angle": 45, "size": 0.3}]

    def map_free_space(self, scan_data):
        """
        Map free navigable space (placeholder implementation)
        """
        return {"center_corridor": True, "obstacles_left": False, "obstacles_right": False}

    def estimate_robot_state(self, imu_data):
        """
        Estimate robot state from IMU data (placeholder implementation)
        """
        return {"orientation": [0, 0, 0, 1], "linear_velocity": [0, 0, 0], "angular_velocity": [0, 0, 0]}
```

### 2. Cognition Component

The cognition component processes language and makes decisions:

```python
class CognitionComponent:
    def __init__(self, llm_client, nlp_pipeline):
        self.llm_client = llm_client
        self.nlp_pipeline = nlp_pipeline
        self.memory_system = MemorySystem()
        self.decision_engine = DecisionEngine()

    async def process_language_input(self, text: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process language input and generate cognitive response
        """
        # Step 1: Natural Language Understanding
        intent = self.nlp_pipeline.extract_intent(text)
        entities = self.nlp_pipeline.extract_entities(text)

        # Step 2: Context Integration
        enriched_context = self.enrich_context_with_memory(context, text)

        # Step 3: LLM Reasoning
        reasoning_result = await self.llm_client.reason_about_command(text, enriched_context)

        # Step 4: Decision Making
        decision = self.decision_engine.make_decision(
            intent, entities, reasoning_result, enriched_context
        )

        # Step 5: Plan Generation
        plan = self.generate_action_plan(decision, enriched_context)

        return {
            "intent": intent,
            "entities": entities,
            "reasoning": reasoning_result,
            "decision": decision,
            "plan": plan,
            "confidence": decision.get("confidence", 0.0)
        }

    def enrich_context_with_memory(self, context: Dict[str, Any], text: str) -> Dict[str, Any]:
        """
        Enrich current context with relevant memory
        """
        # Retrieve relevant past interactions
        recent_interactions = self.memory_system.get_recent_interactions(hours=1)

        # Retrieve learned preferences
        user_preferences = self.memory_system.get_user_preferences(text)

        # Retrieve environmental memory
        environment_memory = self.memory_system.get_environment_state()

        # Combine all context
        enriched = context.copy()
        enriched["recent_interactions"] = recent_interactions
        enriched["user_preferences"] = user_preferences
        enriched["environment_memory"] = environment_memory

        return enriched

    def generate_action_plan(self, decision: Dict[str, Any], context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Generate action plan based on decision
        """
        # This would use the planning system from Chapter 2
        plan = []

        if decision["action_type"] == "navigation":
            plan.append({
                "action": "navigate_to_pose",
                "target": decision["target_location"],
                "parameters": {"speed": "normal"},
                "context": context
            })
        elif decision["action_type"] == "manipulation":
            plan.append({
                "action": "manipulate_object",
                "target": decision["target_object"],
                "parameters": {"operation": decision["operation"]},
                "context": context
            })
        # Add more action types as needed

        return plan

    async def continuous_cognition_loop(self, perception_component: PerceptionComponent):
        """
        Continuous cognition loop that processes perception data and generates actions
        """
        while True:
            try:
                # Get latest perception data
                if perception_component.perception_buffer:
                    latest_data = perception_component.perception_buffer[-1]

                    # Check for voice activity
                    if "voice_activity" in latest_data and latest_data["voice_activity"]["voice_detected"]:
                        # Process audio for commands
                        audio_context = latest_data.get("audio_context", {})

                        # This would connect to the voice processing from Chapter 1
                        voice_command = await self.process_voice_command(audio_context)

                        if voice_command and voice_command["confidence"] > 0.7:
                            # Generate plan for the command
                            plan = await self.process_language_input(
                                voice_command["text"],
                                latest_data
                            )

                            yield plan

                # Process other perception data for reactive behaviors
                reactive_behaviors = self.process_reactive_behaviors(latest_data)
                if reactive_behaviors:
                    yield reactive_behaviors

                # Yield control to other tasks
                await asyncio.sleep(0.05)  # 50ms processing rate

            except Exception as e:
                print(f"Cognition error: {e}")
                await asyncio.sleep(0.1)  # Longer sleep on error

    async def process_voice_command(self, audio_context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process voice command from audio context (simplified)
        """
        # In a real system, this would interface with the voice processing pipeline
        # from Chapter 1
        return {
            "text": "Sample voice command",
            "confidence": 0.8,
            "timestamp": time.time()
        }

    def process_reactive_behaviors(self, perception_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Process reactive behaviors based on perception data
        """
        reactive_actions = []

        # Example: Avoid obstacles if detected
        if "obstacles" in perception_data:
            obstacles = perception_data["obstacles"]
            for obstacle in obstacles:
                if obstacle["distance"] < 0.5:  # Less than 50cm away
                    reactive_actions.append({
                        "action": "avoid_obstacle",
                        "parameters": {"obstacle_info": obstacle},
                        "urgency": "high"
                    })

        # Example: React to humans
        if "objects" in perception_data:
            objects = perception_data["objects"]
            for obj in objects:
                if obj["name"] == "person" and obj["confidence"] > 0.8:
                    reactive_actions.append({
                        "action": "acknowledge_human",
                        "parameters": {"person_location": obj["bbox"]},
                        "urgency": "medium"
                    })

        return reactive_actions
```

### 3. Action Component

The action component executes plans and controls the robot:

```python
class ActionComponent:
    def __init__(self, ros2_interface):
        self.ros2_interface = ros2_interface
        self.action_queue = []
        self.active_action = None
        self.action_history = []

    async def execute_action_plan(self, plan: List[Dict[str, Any]], context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Execute a plan of actions
        """
        results = []

        for action in plan:
            result = await self.execute_single_action(action, context)
            results.append(result)

            # Check for failures
            if not result["success"]:
                return {
                    "status": "partial_success",
                    "results": results,
                    "failure_point": len(results) - 1
                }

        return {
            "status": "completed",
            "results": results,
            "execution_time": sum(r.get("execution_time", 0) for r in results)
        }

    async def execute_single_action(self, action: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Execute a single action
        """
        start_time = time.time()

        try:
            # Determine action type and execute
            if action["action"] == "navigate_to_pose":
                result = await self.execute_navigation(action, context)
            elif action["action"] == "manipulate_object":
                result = await self.execute_manipulation(action, context)
            elif action["action"] == "avoid_obstacle":
                result = await self.execute_obstacle_avoidance(action, context)
            elif action["action"] == "acknowledge_human":
                result = await self.execute_acknowledge_human(action, context)
            else:
                result = await self.execute_generic_action(action, context)

            execution_time = time.time() - start_time

            action_result = {
                "action": action,
                "success": result.get("success", False),
                "execution_time": execution_time,
                "details": result,
                "timestamp": time.time()
            }

            self.action_history.append(action_result)
            return action_result

        except Exception as e:
            execution_time = time.time() - start_time

            error_result = {
                "action": action,
                "success": False,
                "execution_time": execution_time,
                "error": str(e),
                "timestamp": time.time()
            }

            self.action_history.append(error_result)
            return error_result

    async def execute_navigation(self, action: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Execute navigation action
        """
        target_pose = action["target"]
        parameters = action.get("parameters", {})

        # In a real system, this would interface with Navigation2
        nav_result = await self.ros2_interface.navigate_to_pose(target_pose, parameters)

        return {
            "success": nav_result.get("status") == "succeeded",
            "path_executed": nav_result.get("path"),
            "distance_traveled": nav_result.get("distance", 0.0),
            "time_taken": nav_result.get("duration", 0.0)
        }

    async def execute_manipulation(self, action: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Execute manipulation action
        """
        target_object = action["target"]
        operation = action["parameters"].get("operation", "grasp")

        # In a real system, this would interface with MoveIt!/manipulation stack
        manip_result = await self.ros2_interface.manipulate_object(target_object, operation)

        return {
            "success": manip_result.get("status") == "succeeded",
            "object_manipulated": target_object,
            "operation": operation,
            "grasp_success": manip_result.get("grasp_success", False)
        }

    async def execute_obstacle_avoidance(self, action: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Execute obstacle avoidance action
        """
        obstacle_info = action["parameters"]["obstacle_info"]

        # In a real system, this would trigger emergency stop or avoidance maneuver
        avoidance_result = await self.ros2_interface.avoid_obstacle(obstacle_info)

        return {
            "success": avoidance_result.get("status") == "succeeded",
            "avoidance_strategy": avoidance_result.get("strategy", "unknown"),
            "safety_margin": avoidance_result.get("safety_margin", 0.0)
        }

    async def execute_acknowledge_human(self, action: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Execute human acknowledgment action
        """
        person_location = action["parameters"]["person_location"]

        # In a real system, this might trigger head turn, gesture, or speech
        ack_result = await self.ros2_interface.acknowledge_person(person_location)

        return {
            "success": ack_result.get("status") == "succeeded",
            "acknowledgment_method": ack_result.get("method", "unknown"),
            "person_responded": ack_result.get("person_response", False)
        }

    async def execute_generic_action(self, action: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Execute generic action
        """
        # Placeholder for other action types
        return {
            "success": True,
            "action_type": action["action"],
            "parameters": action.get("parameters", {})
        }

    async def continuous_action_loop(self, cognition_component: CognitionComponent):
        """
        Continuous action execution loop
        """
        async for plan in cognition_component.continuous_cognition_loop():
            if plan:
                result = await self.execute_action_plan(
                    plan["plan"],
                    {"plan_context": plan}
                )

                # Provide feedback to other components
                yield result
```

## Control Loop Integration

### Main Control Loop

The main control loop integrates all components:

```python
class VLACoreController:
    def __init__(self):
        self.perception = PerceptionComponent()
        self.cognition = CognitionComponent(None, None)  # Will be initialized with actual clients
        self.action = ActionComponent(None)  # Will be initialized with ROS2 interface
        self.safety_monitor = SafetyMonitor()
        self.state = "idle"

    async def start_control_loop(self):
        """
        Start the complete VLA control loop
        """
        print("Starting VLA Control Loop...")
        self.state = "running"

        # Start perception component
        perception_task = asyncio.create_task(self.perception.start_perception_loop())

        # Start the main control loop
        try:
            async for action_result in self.action.continuous_action_loop(self.cognition):
                # Process action results
                await self.handle_action_result(action_result)

                # Check safety
                safety_status = self.safety_monitor.check_system_safety()
                if not safety_status["is_safe"]:
                    await self.emergency_stop(safety_status["violations"])
                    break

                # Yield control
                await asyncio.sleep(0.01)

        except KeyboardInterrupt:
            print("Control loop interrupted by user")
        except Exception as e:
            print(f"Control loop error: {e}")
        finally:
            self.state = "stopped"
            perception_task.cancel()

    async def handle_action_result(self, result: Dict[str, Any]):
        """
        Handle results from action execution
        """
        # Update memory with action outcomes
        self.cognition.memory_system.store_action_result(result)

        # Update environment model
        if result.get("success"):
            self.update_environment_model(result)

        # Log for analysis
        self.log_action_result(result)

    def update_environment_model(self, action_result: Dict[str, Any]):
        """
        Update environment model based on action results
        """
        # This would update the robot's understanding of the environment
        # based on the effects of its actions
        pass

    def log_action_result(self, result: Dict[str, Any]):
        """
        Log action results for analysis and learning
        """
        import json
        from datetime import datetime

        log_entry = {
            "timestamp": datetime.now().isoformat(),
            "result": result,
            "state": self.state
        }

        # Append to log file
        with open("vla_control_log.json", "a") as f:
            f.write(json.dumps(log_entry) + "\n")

    async def emergency_stop(self, violations: List[Dict[str, Any]]):
        """
        Execute emergency stop procedure
        """
        print(f"EMERGENCY STOP triggered due to: {violations}")

        # Stop all robot motion
        await self.action.ros2_interface.emergency_stop()

        # Log the incident
        self.log_safety_violation(violations)

        # Switch to safe state
        self.state = "emergency_stopped"

        # Wait for manual reset or automatic recovery
        await self.await_reset_signal()

    def log_safety_violation(self, violations: List[Dict[str, Any]]):
        """
        Log safety violations
        """
        import json
        from datetime import datetime

        log_entry = {
            "timestamp": datetime.now().isoformat(),
            "violations": violations,
            "system_state": self.state,
            "action_history": self.action.action_history[-10:]  # Last 10 actions
        }

        with open("safety_violations.json", "a") as f:
            f.write(json.dumps(log_entry) + "\n")

    async def await_reset_signal(self):
        """
        Wait for system reset signal
        """
        # In a real system, this might wait for manual reset button
        # or automatic recovery conditions
        await asyncio.sleep(5)  # Wait 5 seconds before attempting reset
```

## Real-Time Performance Considerations

### Timing and Synchronization

Ensure the control loop operates in real-time:

```python
import time
from collections import deque

class RealTimeController:
    def __init__(self, control_frequency: float = 100.0):  # 100 Hz
        self.control_frequency = control_frequency
        self.control_period = 1.0 / control_frequency
        self.timing_history = deque(maxlen=100)  # Keep last 100 timing samples

    def wait_for_next_cycle(self, start_time: float):
        """
        Wait for the next control cycle, accounting for processing time
        """
        elapsed = time.time() - start_time
        sleep_time = self.control_period - elapsed

        if sleep_time > 0:
            time.sleep(sleep_time)
        else:
            # Missed deadline - log for analysis
            self.timing_history.append({
                "cycle_time": elapsed,
                "deadline_missed": True,
                "overrun": -sleep_time
            })

    def get_timing_stats(self) -> Dict[str, float]:
        """
        Get timing statistics
        """
        if not self.timing_history:
            return {"avg_cycle_time": 0.0, "max_cycle_time": 0.0, "deadline_misses": 0}

        cycle_times = [entry["cycle_time"] for entry in self.timing_history]
        deadline_misses = sum(1 for entry in self.timing_history if entry.get("deadline_missed", False))

        return {
            "avg_cycle_time": sum(cycle_times) / len(cycle_times),
            "max_cycle_time": max(cycle_times),
            "deadline_misses": deadline_misses,
            "miss_rate": deadline_misses / len(self.timing_history)
        }
```

## Safety and Monitoring

### Continuous Safety Monitoring

Monitor the system for safety violations:

```python
class SafetyMonitor:
    def __init__(self):
        self.safety_constraints = {
            "max_velocity": 1.0,  # m/s
            "max_acceleration": 2.0,  # m/s^2
            "min_human_distance": 0.5,  # meters
            "max_force": 50.0,  # Newtons
            "max_temperature": 60.0,  # Celsius
        }
        self.last_check_time = time.time()

    def check_system_safety(self) -> Dict[str, Any]:
        """
        Check if the system is operating safely
        """
        current_time = time.time()
        time_diff = current_time - self.last_check_time

        if time_diff < 0.1:  # Check every 100ms
            return {"is_safe": True, "violations": [], "last_check": self.last_check_time}

        violations = []

        # Check robot state safety
        robot_state = self.get_current_robot_state()
        violations.extend(self.check_robot_state_safety(robot_state))

        # Check environmental safety
        environment_state = self.get_current_environment_state()
        violations.extend(self.check_environmental_safety(environment_state))

        # Check action safety
        active_actions = self.get_active_actions()
        violations.extend(self.check_action_safety(active_actions))

        self.last_check_time = current_time

        return {
            "is_safe": len(violations) == 0,
            "violations": violations,
            "last_check": self.last_check_time,
            "check_interval": time_diff
        }

    def check_robot_state_safety(self, state: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Check if robot state is safe
        """
        violations = []

        # Check velocity limits
        velocity = state.get("velocity", 0.0)
        if abs(velocity) > self.safety_constraints["max_velocity"]:
            violations.append({
                "type": "velocity_exceeded",
                "current_value": velocity,
                "limit": self.safety_constraints["max_velocity"],
                "severity": "high"
            })

        # Check acceleration limits
        acceleration = state.get("acceleration", 0.0)
        if abs(acceleration) > self.safety_constraints["max_acceleration"]:
            violations.append({
                "type": "acceleration_exceeded",
                "current_value": acceleration,
                "limit": self.safety_constraints["max_acceleration"],
                "severity": "high"
            })

        # Check temperature limits
        temperature = state.get("temperature", 25.0)
        if temperature > self.safety_constraints["max_temperature"]:
            violations.append({
                "type": "temperature_exceeded",
                "current_value": temperature,
                "limit": self.safety_constraints["max_temperature"],
                "severity": "medium"
            })

        return violations

    def check_environmental_safety(self, env_state: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Check if environment is safe for operation
        """
        violations = []

        # Check human proximity
        humans = env_state.get("humans", [])
        for human in humans:
            distance = human.get("distance", float('inf'))
            if distance < self.safety_constraints["min_human_distance"]:
                violations.append({
                    "type": "human_proximity_violation",
                    "distance": distance,
                    "limit": self.safety_constraints["min_human_distance"],
                    "severity": "critical"
                })

        # Check for obstacles
        obstacles = env_state.get("obstacles", [])
        for obstacle in obstacles:
            distance = obstacle.get("distance", float('inf'))
            if distance < 0.3:  # Critical obstacle distance
                violations.append({
                    "type": "obstacle_too_close",
                    "distance": distance,
                    "severity": "critical"
                })

        return violations

    def check_action_safety(self, active_actions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Check if active actions are safe
        """
        violations = []

        for action in active_actions:
            # Check force limits for manipulation actions
            if action.get("action_type") == "manipulation":
                force_applied = action.get("parameters", {}).get("force", 0.0)
                if force_applied > self.safety_constraints["max_force"]:
                    violations.append({
                        "type": "force_limit_exceeded",
                        "current_value": force_applied,
                        "limit": self.safety_constraints["max_force"],
                        "severity": "high"
                    })

        return violations

    def get_current_robot_state(self) -> Dict[str, Any]:
        """
        Get current robot state (placeholder)
        """
        # In a real system, this would interface with robot state publisher
        return {
            "velocity": 0.5,
            "acceleration": 1.0,
            "temperature": 35.0
        }

    def get_current_environment_state(self) -> Dict[str, Any]:
        """
        Get current environment state (placeholder)
        """
        # In a real system, this would interface with perception system
        return {
            "humans": [{"distance": 1.0}],
            "obstacles": []
        }

    def get_active_actions(self) -> List[Dict[str, Any]]:
        """
        Get currently active actions (placeholder)
        """
        # In a real system, this would interface with action executor
        return []
```

This VLA control loop provides the foundation for continuous autonomous operation, integrating perception, cognition, and action in a real-time system that responds to both voice commands and environmental stimuli while maintaining safety and performance.