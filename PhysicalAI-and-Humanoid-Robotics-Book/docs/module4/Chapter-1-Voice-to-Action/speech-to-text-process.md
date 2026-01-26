# Speech-to-Text Processing in VLA Systems

## Converting Voice Commands to Structured Text

This document details the speech-to-text processing pipeline in the Vision-Language-Action (VLA) system, which converts voice commands into structured text that can be processed by the natural language understanding system.

## Overview of Speech-to-Text Processing

The speech-to-text processing component of the VLA system is responsible for converting human voice commands into text format. This is the first step in the VLA pipeline that enables the system to understand and process natural language commands.

### Key Components

1. **Audio Preprocessing**: Clean and prepare audio for recognition
2. **Speech Recognition**: Convert audio to text using OpenAI Whisper
3. **Post-processing**: Clean and structure the recognized text
4. **Confidence Scoring**: Assess the reliability of the recognition

## Audio Preprocessing

### Audio Capture and Conditioning

The system begins by capturing audio from the robot's microphone array:

```python
import pyaudio
import numpy as np
import webrtcvad
from scipy import signal

class AudioPreprocessor:
    def __init__(self, sample_rate=16000, frame_duration_ms=30):
        self.sample_rate = sample_rate
        self.frame_duration_ms = frame_duration_ms
        self.frame_size = int(sample_rate * frame_duration_ms / 1000)

        # Initialize voice activity detector
        self.vad = webrtcvad.Vad()
        self.vad.set_mode(1)  # Aggressive mode for better voice detection

    def capture_audio(self, duration=5.0):
        """
        Capture audio for specified duration
        """
        p = pyaudio.PyAudio()

        stream = p.open(
            format=pyaudio.paInt16,
            channels=1,
            rate=self.sample_rate,
            input=True,
            frames_per_buffer=self.frame_size
        )

        frames = []
        for _ in range(0, int(self.sample_rate / self.frame_size * duration)):
            data = stream.read(self.frame_size)
            frames.append(data)

        stream.stop_stream()
        stream.close()
        p.terminate()

        return b''.join(frames)

    def preprocess_audio(self, audio_data):
        """
        Preprocess audio data to improve recognition quality
        """
        # Convert bytes to numpy array
        audio_array = np.frombuffer(audio_data, dtype=np.int16).astype(np.float32)

        # Normalize audio
        audio_array = audio_array / np.max(np.abs(audio_array))

        # Apply pre-emphasis filter
        audio_array = signal.lfilter([1, -0.97], [1], audio_array)

        # Apply noise reduction
        audio_array = self.apply_noise_reduction(audio_array)

        return audio_array

    def apply_noise_reduction(self, audio_array):
        """
        Apply basic noise reduction
        """
        # Simple spectral subtraction approach
        # In practice, you might use more sophisticated approaches like:
        # - Librosa's spectral gating
        # - RNNoise
        # - Deep learning-based denoising

        # For now, apply a simple approach
        threshold = np.std(audio_array) * 0.5
        audio_array[np.abs(audio_array) < threshold] = 0

        return audio_array

    def detect_voice_activity(self, audio_data):
        """
        Detect voice activity in audio frames
        """
        frames = self.frame_audio(audio_data)
        voice_frames = []

        for frame in frames:
            if self.vad.is_speech(frame, self.sample_rate):
                voice_frames.append(frame)

        return b''.join(voice_frames)

    def frame_audio(self, audio_data):
        """
        Frame audio data for VAD processing
        """
        frames = []
        for i in range(0, len(audio_data), self.frame_size * 2):  # 2 bytes per sample (int16)
            frame = audio_data[i:i + self.frame_size * 2]
            if len(frame) == self.frame_size * 2:
                frames.append(frame)

        return frames
```

## Speech Recognition with OpenAI Whisper

### Whisper Integration

The system uses OpenAI Whisper for robust speech recognition:

```python
import whisper
import torch
import torchaudio
from typing import Dict, Any, Optional

class WhisperRecognizer:
    def __init__(self, model_size="small"):
        """
        Initialize Whisper model
        """
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model = whisper.load_model(model_size).to(self.device)

    def transcribe_audio(self, audio_data: np.ndarray, language: str = "en") -> Dict[str, Any]:
        """
        Transcribe audio using Whisper
        """
        # Convert numpy array to tensor
        audio_tensor = torch.from_numpy(audio_data).to(self.device)

        # Pad/trim audio to fit model requirements
        if audio_tensor.shape[0] < whisper.audio.N_SAMPLES:
            audio_tensor = whisper.audio.pad_or_trim(audio_tensor)
        else:
            audio_tensor = audio_tensor[:whisper.audio.N_SAMPLES]

        # Convert to mel spectrogram
        mel = whisper.audio.log_mel_spectrogram(audio_tensor)

        # Decode audio
        options = whisper.DecodingOptions(
            language=language,
            without_timestamps=True,
            fp16=self.device == "cuda"
        )

        result = whisper.decode(self.model, mel.unsqueeze(0), options)

        return {
            "text": result.text,
            "segments": result.tokens,
            "language": result.language,
            "avg_logprob": getattr(result, 'avg_logprob', 0),
            "no_speech_prob": getattr(result, 'no_speech_prob', 0)
        }

    def transcribe_with_options(self, audio_data: np.ndarray, **kwargs) -> Dict[str, Any]:
        """
        Transcribe audio with custom options
        """
        # Prepare audio
        audio_tensor = torch.from_numpy(audio_data).to(self.device)

        if audio_tensor.shape[0] < whisper.audio.N_SAMPLES:
            audio_tensor = whisper.audio.pad_or_trim(audio_tensor)
        else:
            audio_tensor = audio_tensor[:whisper.audio.N_SAMPLES]

        mel = whisper.audio.log_mel_spectrogram(audio_tensor)

        # Create decoding options with custom parameters
        options = whisper.DecodingOptions(**kwargs)
        result = whisper.decode(self.model, mel.unsqueeze(0), options)

        return {
            "text": result.text,
            "confidence": self.calculate_confidence(result),
            "language": result.language
        }

    def calculate_confidence(self, result) -> float:
        """
        Calculate confidence score for transcription
        """
        # Use average log probability as confidence indicator
        avg_logprob = getattr(result, 'avg_logprob', -10)

        # Normalize to 0-1 scale (typical range is around -2 to -8)
        normalized_confidence = max(0, min(1, (avg_logprob + 10) / 10))

        return normalized_confidence
```

## Post-Processing and Text Structuring

### Text Cleaning and Structuring

After recognition, the text undergoes post-processing to improve quality:

```python
import re
from typing import List, Dict

class TextPostProcessor:
    def __init__(self):
        self.correction_dict = {
            "wanna": "want to",
            "gonna": "going to",
            "gotta": "got to",
            "lemme": "let me",
            "gimme": "give me",
            "ain't": "is not",  # Context-dependent
            "robotics": "robotics",  # Ensure correct spelling
            "ROS": "ROS",  # Keep acronym capitalized
            "humanoid": "humanoid",  # Ensure correct spelling
        }

    def post_process_text(self, text: str) -> Dict[str, Any]:
        """
        Post-process recognized text to improve quality
        """
        original_text = text

        # Clean up common speech recognition artifacts
        text = self.clean_artifacts(text)

        # Correct common misspellings
        text = self.correct_spelling(text)

        # Normalize capitalization
        text = self.normalize_capitalization(text)

        # Extract potential command elements
        command_elements = self.extract_command_elements(text)

        return {
            "original": original_text,
            "processed": text,
            "command_elements": command_elements,
            "quality_score": self.assess_quality(text, original_text)
        }

    def clean_artifacts(self, text: str) -> str:
        """
        Clean common speech recognition artifacts
        """
        # Remove extra spaces
        text = re.sub(r'\s+', ' ', text).strip()

        # Remove trailing punctuation that might be artifacts
        text = re.sub(r'[.!?]+\s*$', '', text)

        # Handle common misrecognitions
        text = re.sub(r'\bmumble\w*\b', '', text, flags=re.IGNORECASE)  # Remove mumbling artifacts
        text = re.sub(r'\buh\b|\bum\b|\buhm\b', '', text, flags=re.IGNORECASE)  # Remove filler words

        return text.strip()

    def correct_spelling(self, text: str) -> str:
        """
        Correct common misspellings using dictionary
        """
        words = text.split()
        corrected_words = []

        for word in words:
            # Check if the word (lowercase) exists in correction dict
            lower_word = word.lower()
            if lower_word in self.correction_dict:
                corrected_words.append(self.correction_dict[lower_word])
            else:
                corrected_words.append(word)

        return ' '.join(corrected_words)

    def normalize_capitalization(self, text: str) -> str:
        """
        Normalize capitalization for better NLU processing
        """
        # Capitalize first letter of sentence
        if text:
            text = text[0].upper() + text[1:] if len(text) > 1 else text.upper()

        # Preserve acronyms (like ROS, AI, etc.)
        text = re.sub(r'\b(ROS|AI|LLM|VLA|NLP|SLAM|URDF|SDF|Gazebo|Unity|Isaac|NVIDIA)\b',
                     lambda m: m.group(1).upper(), text)

        return text

    def extract_command_elements(self, text: str) -> Dict[str, List[str]]:
        """
        Extract potential command elements from text
        """
        elements = {
            "actions": [],
            "objects": [],
            "locations": [],
            "quantities": [],
            "qualifiers": []
        }

        # Action verbs
        action_patterns = [
            r'\b(go|move|navigate|walk|drive|travel|proceed|advance|step)\b',
            r'\b(pick|grasp|take|grab|hold|catch|seize|lift|get)\b',
            r'\b(place|put|set|position|deposit|leave|drop|arrange)\b',
            r'\b(find|locate|search|seek|discover|identify|spot)\b',
            r'\b(tell|say|speak|communicate|report|inform)\b',
            r'\b(open|close|turn|switch|flip|toggle|press)\b'
        ]

        for pattern in action_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            elements["actions"].extend(matches)

        # Common objects
        object_patterns = [
            r'\b(cup|glass|bottle|book|phone|keys|ball|box|toy|food|water|drink|snack)\b',
            r'\b(table|chair|couch|desk|bed|door|window|wall|floor|ceiling|light|lamp)\b',
            r'\b(robot|humanoid|machine|device|system|computer|screen|monitor|keyboard|mouse)\b'
        ]

        for pattern in object_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            elements["objects"].extend(matches)

        # Locations
        location_patterns = [
            r'\b(kitchen|living room|bedroom|office|hallway|bathroom|garage|garden|outside|inside)\b',
            r'\b(room|area|space|zone|section|part|corner|center|middle|front|back|side)\b',
            r'\b(north|south|east|west|left|right|up|down|forward|backward|ahead|behind)\b'
        ]

        for pattern in location_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            elements["locations"].extend(matches)

        # Quantities
        quantity_patterns = [
            r'\b(one|two|three|four|five|six|seven|eight|nine|ten)\b',
            r'\b(1|2|3|4|5|6|7|8|9|10)\b',
            r'\b(first|second|third|next|last|previous|another|more|few|several)\b'
        ]

        for pattern in quantity_patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            elements["quantities"].extend(matches)

        return elements

    def assess_quality(self, processed_text: str, original_text: str) -> float:
        """
        Assess the quality of the processed text
        """
        score = 1.0

        # Penalty for very short texts (likely incomplete)
        if len(processed_text.strip()) < 5:
            score *= 0.5

        # Penalty for excessive cleaning (too much removed)
        if len(processed_text) < len(original_text) * 0.3:
            score *= 0.7

        # Bonus for containing likely command elements
        command_indicators = ['go', 'move', 'navigate', 'pick', 'grasp', 'take', 'place', 'put', 'find', 'locate']
        if any(indicator in processed_text.lower() for indicator in command_indicators):
            score *= 1.2

        return min(1.0, score)
```

## Integration with VLA Pipeline

### Complete Processing Pipeline

The speech-to-text system integrates into the broader VLA pipeline:

```python
class SpeechToTextPipeline:
    def __init__(self, model_size="small"):
        self.audio_preprocessor = AudioPreprocessor()
        self.whisper_recognizer = WhisperRecognizer(model_size)
        self.text_postprocessor = TextPostProcessor()

    def process_voice_command(self, audio_data: bytes) -> Dict[str, Any]:
        """
        Complete pipeline: audio → text → structured command
        """
        try:
            # Step 1: Preprocess audio
            audio_array = self.audio_preprocessor.preprocess_audio(audio_data)

            # Step 2: Transcribe audio
            transcription_result = self.whisper_recognizer.transcribe_audio(audio_array)

            # Step 3: Post-process text
            post_processed = self.text_postprocessor.post_process_text(transcription_result["text"])

            # Step 4: Calculate overall confidence
            overall_confidence = self.calculate_overall_confidence(
                transcription_result["avg_logprob"],
                post_processed["quality_score"]
            )

            return {
                "success": True,
                "text": post_processed["processed"],
                "original_text": post_processed["original"],
                "confidence": overall_confidence,
                "command_elements": post_processed["command_elements"],
                "language": transcription_result["language"],
                "processing_time": 0.0  # Would be calculated in real implementation
            }

        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "text": "",
                "confidence": 0.0
            }

    def calculate_overall_confidence(self, asr_confidence: float, text_quality: float) -> float:
        """
        Calculate overall confidence combining ASR and text quality
        """
        # Weighted combination of ASR confidence and text quality
        weighted_confidence = (0.7 * asr_confidence + 0.3 * text_quality)

        # Ensure confidence is in [0, 1] range
        return max(0.0, min(1.0, weighted_confidence))

    def process_microphone_input(self) -> Dict[str, Any]:
        """
        Process live microphone input
        """
        # Capture audio from microphone
        audio_data = self.audio_preprocessor.capture_audio(duration=5.0)

        # Process the captured audio
        return self.process_voice_command(audio_data)

    def validate_command_structure(self, processed_text: str) -> Dict[str, Any]:
        """
        Validate if the processed text has command-like structure
        """
        validation_result = {
            "is_command_like": False,
            "has_action": False,
            "has_object": False,
            "has_location": False,
            "validation_score": 0.0
        }

        elements = self.text_postprocessor.extract_command_elements(processed_text)

        # Check for essential command components
        validation_result["has_action"] = len(elements["actions"]) > 0
        validation_result["has_object"] = len(elements["objects"]) > 0
        validation_result["has_location"] = len(elements["locations"]) > 0

        # Calculate validation score
        score = 0.0
        if validation_result["has_action"]:
            score += 0.4
        if validation_result["has_object"] or validation_result["has_location"]:
            score += 0.3
        if len(processed_text.split()) >= 3:  # At least 3 words
            score += 0.3

        validation_result["validation_score"] = score
        validation_result["is_command_like"] = score >= 0.6

        return validation_result
```

## Performance Optimization

### Real-Time Processing Considerations

For real-time robotic applications, performance is critical:

```python
import asyncio
import threading
from queue import Queue
from dataclasses import dataclass
from typing import Callable, Any

@dataclass
class AudioFrame:
    data: bytes
    timestamp: float
    confidence: float = 0.0

class RealTimeSTTProcessor:
    def __init__(self, model_size="small"):
        self.stt_pipeline = SpeechToTextPipeline(model_size)
        self.audio_queue = Queue()
        self.result_queue = Queue()
        self.is_running = False
        self.processing_thread = None

    def start_real_time_processing(self):
        """
        Start real-time audio processing
        """
        self.is_running = True
        self.processing_thread = threading.Thread(target=self._processing_loop)
        self.processing_thread.daemon = True
        self.processing_thread.start()

    def stop_real_time_processing(self):
        """
        Stop real-time processing
        """
        self.is_running = False
        if self.processing_thread:
            self.processing_thread.join()

    def _processing_loop(self):
        """
        Internal processing loop
        """
        while self.is_running:
            try:
                if not self.audio_queue.empty():
                    audio_frame = self.audio_queue.get(timeout=0.1)

                    # Process the audio frame
                    result = self.stt_pipeline.process_voice_command(audio_frame.data)

                    # Add result to result queue
                    result["timestamp"] = audio_frame.timestamp
                    self.result_queue.put(result)

                else:
                    # Small sleep to prevent busy waiting
                    import time
                    time.sleep(0.01)

            except Exception as e:
                print(f"Error in real-time processing: {e}")
                import time
                time.sleep(0.1)  # Longer sleep on error

    def submit_audio_frame(self, audio_data: bytes, timestamp: float = None):
        """
        Submit an audio frame for processing
        """
        if timestamp is None:
            import time
            timestamp = time.time()

        frame = AudioFrame(data=audio_data, timestamp=timestamp)
        self.audio_queue.put(frame)

    def get_latest_result(self) -> Dict[str, Any]:
        """
        Get the latest processing result
        """
        if not self.result_queue.empty():
            # Get the latest result (discard older ones)
            latest_result = None
            while not self.result_queue.empty():
                latest_result = self.result_queue.get()
            return latest_result
        return None
```

## Quality Assurance and Validation

### Confidence-Based Validation

The system implements confidence-based validation to ensure reliable operation:

```python
class STTQualityValidator:
    def __init__(self):
        self.min_confidence_threshold = 0.7
        self.min_length_threshold = 5  # Minimum number of characters
        self.max_length_threshold = 200  # Maximum number of characters

    def validate_result(self, stt_result: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate STT result based on multiple criteria
        """
        validation = {
            "is_valid": True,
            "issues": [],
            "confidence_level": "low" if stt_result.get("confidence", 0) < 0.5 else
                             "medium" if stt_result.get("confidence", 0) < 0.8 else "high",
            "recommendation": "accept" if stt_result.get("confidence", 0) >= self.min_confidence_threshold else "reject"
        }

        # Check confidence
        if stt_result.get("confidence", 0) < self.min_confidence_threshold:
            validation["is_valid"] = False
            validation["issues"].append(f"Confidence too low: {stt_result.get('confidence', 0):.2f} < {self.min_confidence_threshold}")

        # Check text length
        text_length = len(stt_result.get("text", ""))
        if text_length < self.min_length_threshold:
            validation["is_valid"] = False
            validation["issues"].append(f"Text too short: {text_length} < {self.min_length_threshold}")

        if text_length > self.max_length_threshold:
            validation["is_valid"] = False
            validation["issues"].append(f"Text too long: {text_length} > {self.max_length_threshold}")

        # Check for common issues
        text = stt_result.get("text", "")
        if text.startswith("Thank you for watching") or text.startswith("Thanks for watching"):
            validation["is_valid"] = False
            validation["issues"].append("Likely YouTube caption artifact detected")

        if text.count("?") > len(text) / 10:  # More than 10% are question marks
            validation["is_valid"] = False
            validation["issues"].append("Excessive question marks suggest poor recognition")

        return validation

    def suggest_improvement(self, stt_result: Dict[str, Any], validation: Dict[str, Any]) -> List[str]:
        """
        Suggest improvements based on validation results
        """
        suggestions = []

        if not validation["is_valid"]:
            if "confidence too low" in " ".join(validation["issues"]).lower():
                suggestions.append("Speak louder and clearer")
                suggestions.append("Reduce background noise")
                suggestions.append("Repeat the command")

            if "text too short" in " ".join(validation["issues"]).lower():
                suggestions.append("Use more complete sentences")
                suggestions.append("Be more specific in your command")

            if "text too long" in " ".join(validation["issues"]).lower():
                suggestions.append("Break complex commands into simpler ones")

        return suggestions
```

This comprehensive speech-to-text processing system provides the foundation for the VLA system's voice command processing, with proper audio preprocessing, Whisper integration, text post-processing, and quality validation to ensure reliable operation in real-world robotic applications.