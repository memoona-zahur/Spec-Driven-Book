# OpenAI Whisper Integration

## Integrating Whisper for Voice Command Recognition

OpenAI's Whisper model provides state-of-the-art speech recognition capabilities that can be integrated into the VLA system to process voice commands from users. This document covers the integration patterns and best practices for using Whisper in robotic applications.

## Whisper Model Overview

Whisper is a general-purpose speech recognition model developed by OpenAI. Its key characteristics include:

- **Multilingual Support**: Capable of recognizing speech in multiple languages
- **Robust Performance**: Performs well across various accents and audio conditions
- **Open Source**: Available under MIT license for research and commercial use
- **Real-time Capabilities**: Can be optimized for real-time processing

## Integration Approaches

### 1. Cloud-Based API Integration
Using OpenAI's hosted API for Whisper processing:

**Advantages:**
- No need to manage computational resources
- Automatic updates and improvements
- Scalable processing capacity

**Considerations:**
- Network dependency for real-time processing
- Potential latency concerns
- Cost implications for frequent use

**Implementation Example:**
```python
import openai
import asyncio

class WhisperAPIClient:
    def __init__(self, api_key):
        openai.api_key = api_key

    async def transcribe_audio(self, audio_file_path):
        with open(audio_file_path, "rb") as audio_file:
            transcript = await openai.Audio.atranscribe(
                "whisper-1",
                audio_file,
                response_format="verbose_json",
                timestamp_granularities=["word"]
            )
        return transcript
```

### 2. Self-Hosted Model Integration
Running Whisper locally on the robot or nearby compute:

**Advantages:**
- No network dependency
- Lower latency for real-time processing
- Better privacy control
- Cost-effective for high-volume usage

**Considerations:**
- Requires significant computational resources
- Need to manage model updates
- May require optimization for embedded systems

**Implementation Example:**
```python
import whisper
import torch
import numpy as np

class LocalWhisperProcessor:
    def __init__(self, model_size="small"):
        # Load model onto GPU if available
        device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model = whisper.load_model(model_size).to(device)

    def transcribe_audio(self, audio_np_array):
        # Process audio through Whisper
        result = self.model.transcribe(audio_np_array, fp16=False)
        return {
            "text": result["text"],
            "segments": result["segments"],
            "language": result["language"]
        }
```

## Real-Time Processing Patterns

### 1. Streaming Recognition
For continuous listening applications:

```python
import pyaudio
import threading
import queue

class StreamingWhisperProcessor:
    def __init__(self, processor):
        self.processor = processor
        self.audio_queue = queue.Queue()
        self.transcript_buffer = ""

    def start_listening(self):
        # Start audio capture thread
        audio_thread = threading.Thread(target=self._capture_audio)
        audio_thread.start()

        # Process audio chunks as they arrive
        while True:
            if not self.audio_queue.empty():
                chunk = self.audio_queue.get()
                if self._should_process_chunk(chunk):
                    transcript = self.processor.transcribe_audio(chunk)
                    self._handle_transcript(transcript)

    def _should_process_chunk(self, chunk):
        # Determine if chunk contains speech
        # Implementation depends on VAD (Voice Activity Detection)
        return True  # Simplified for example
```

### 2. Trigger Word Detection
Using lightweight models to detect trigger words before processing with Whisper:

```python
class TriggerWordDetector:
    def __init__(self, trigger_words=["robot", "hey robot", "listen"]):
        self.trigger_words = trigger_words
        # Load lightweight keyword spotting model
        self.kws_model = self._load_kws_model()

    def detect_trigger(self, audio_chunk):
        # Use lightweight model to detect trigger words
        result = self.kws_model.predict(audio_chunk)
        return result in self.trigger_words
```

## Confidence Scoring and Validation

Whisper provides confidence scores that should be used to validate transcriptions:

```python
def validate_transcription(transcript_result):
    """
    Validate transcription quality using confidence metrics
    """
    segments = transcript_result.get("segments", [])

    # Calculate average confidence across segments
    if segments:
        avg_confidence = sum(seg.get("avg_logprob", 0) for seg in segments) / len(segments)

        # Check for potential hallucinations
        no_speech_prob = transcript_result.get("no_speech_prob", 0)

        return {
            "valid": avg_confidence > -0.5 and no_speech_prob < 0.8,  # Thresholds to be tuned
            "confidence": avg_confidence,
            "no_speech_probability": no_speech_prob,
            "text": transcript_result["text"]
        }

    return {"valid": False, "confidence": float('-inf'), "text": ""}
```

## Integration with ROS 2

Connecting Whisper processing to the ROS 2 ecosystem:

```python
import rclpy
from std_msgs.msg import String
from sensor_msgs.msg import AudioData
from vla_interfaces.msg import VoiceCommand

class WhisperROSBridge:
    def __init__(self):
        self.node = rclpy.create_node('whisper_ros_bridge')

        # Publishers
        self.command_pub = self.node.create_publisher(VoiceCommand, 'voice_commands', 10)
        self.transcript_pub = self.node.create_publisher(String, 'transcripts', 10)

        # Subscribers
        self.audio_sub = self.node.create_subscription(
            AudioData, 'audio_input', self.audio_callback, 10
        )

        # Whisper processor
        self.whisper_processor = LocalWhisperProcessor()

    def audio_callback(self, audio_msg):
        # Convert ROS audio message to format suitable for Whisper
        audio_np = self._convert_audio_msg(audio_msg)

        # Process with Whisper
        result = self.whisper_processor.transcribe_audio(audio_np)

        # Validate and publish if confidence is sufficient
        validation = validate_transcription(result)
        if validation["valid"]:
            self.publish_voice_command(validation["text"])

    def publish_voice_command(self, text):
        cmd_msg = VoiceCommand()
        cmd_msg.text = text
        cmd_msg.confidence = validation["confidence"]
        cmd_msg.timestamp = self.node.get_clock().now().to_msg()

        self.command_pub.publish(cmd_msg)
```

## Optimization for Robotic Applications

### 1. Model Quantization
Reduce model size for embedded deployment:

```python
import torch

def quantize_whisper_model(model):
    """
    Quantize Whisper model for reduced memory and computation requirements
    """
    quantized_model = torch.quantization.quantize_dynamic(
        model, {torch.nn.Linear}, dtype=torch.qint8
    )
    return quantized_model
```

### 2. Context Biasing
Guide Whisper toward domain-specific vocabulary:

```python
def transcribe_with_bias(model, audio, bias_words=None):
    """
    Use prompt engineering to bias Whisper toward specific vocabulary
    """
    if bias_words:
        initial_prompt = f"The following words may appear: {', '.join(bias_words)}"
        return model.transcribe(audio, initial_prompt=initial_prompt)
    else:
        return model.transcribe(audio)
```

## Performance Considerations

- **Latency**: Aim for < 2 second turnaround for real-time interaction
- **Accuracy**: Target > 90% accuracy in quiet conditions
- **Robustness**: Maintain performance across various acoustic conditions
- **Power**: Optimize for power consumption in mobile robots

This integration pattern enables robots to reliably process voice commands using state-of-the-art speech recognition technology while maintaining compatibility with the ROS 2 architecture established in Module 1.