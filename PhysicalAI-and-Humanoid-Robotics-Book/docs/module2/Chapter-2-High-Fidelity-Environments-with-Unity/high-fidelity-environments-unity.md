# High-Fidelity Environments with Unity

## Introduction

Creating high-fidelity environments is essential for training AI systems that will operate in real-world scenarios. Unity provides powerful tools for creating visually realistic digital twins that enable believable human-robot interaction and effective AI testing.

High-fidelity environments bridge the sim-to-real gap by providing visual cues and interaction patterns that closely match real-world conditions. This chapter covers how to leverage Unity for creating immersive simulation environments for humanoid robotics.

## Unity-Based Digital Twins in Physical AI

### What are Unity Digital Twins?

Unity-based digital twins are virtual representations of physical systems that combine:
- **Visual Realism**: Photorealistic rendering that matches real-world appearance
- **Physical Accuracy**: Physics simulations integrated with visual environments
- **Interactivity**: Real-time interaction capabilities for testing human-robot scenarios
- **Scalability**: Ability to simulate multiple scenarios quickly

### Role in Physical AI

Unity environments enable:
- **Safe Testing**: Experiment with dangerous or expensive scenarios virtually
- **Rapid Prototyping**: Quickly modify environments and test new approaches
- **Data Collection**: Generate training data for AI systems
- **User Interaction Studies**: Test how humans interact with robots in controlled settings

## Achieving Visual Realism

### Lighting and Shadows

Realistic lighting transforms flat scenes into believable environments:

**Lighting Types:**
- **Directional lights**: Simulate sunlight with parallel rays
- **Point lights**: Omni-directional light sources like lamps
- **Spot lights**: Focused beams for highlighting specific areas
- **Area lights**: Large, diffuse light sources for soft shadows

**Shadows:**
- Enable shadow casting for all major light sources
- Adjust shadow resolution based on importance and performance
- Use soft shadows for diffuse lighting
- Consider time-of-day variations to test different lighting conditions

### Materials and Textures

**PBR (Physically-Based Rendering) Materials:**
- **Albedo**: Base color without lighting effects
- **Metallic**: How metal-like a surface appears
- **Smoothness/Roughness**: Surface microdetail affecting reflections
- **Normal maps**: Add surface details without geometry

**Texture Considerations:**
- Use high-resolution textures for close-up objects
- Implement texture atlasing for performance
- Apply appropriate UV mapping for realistic appearance
- Consider texture compression for real-time performance

### Post-Processing Effects

Enhance visual realism with:
- **Ambient Occlusion**: Darkens areas where light is blocked
- **Bloom**: Adds glow to bright areas
- **Color Grading**: Adjusts mood and tone
- **Depth of Field**: Blurs distant objects (use sparingly)

## Human-Robot Interaction Modeling

### Interaction Points

Identify where humans and robots will interact:
- **Door handles**: Graspable objects at appropriate heights
- **Buttons and switches**: Interactive controls
- **Work surfaces**: Tables, desks, counters
- **Pathways**: Corridors and walkways

### Accessibility Considerations

Ensure environments are:
- **Reachable**: Objects within robot's workspace
- **Visible**: Clear sight lines for cameras
- **Navigable**: Adequate space for robot movement
- **Contextual**: Environments that make sense for intended tasks

### Scenario Complexity

Design environments with varying complexity:
- **Simple scenarios**: Single object manipulation
- **Moderate scenarios**: Multi-step tasks like setting a table
- **Complex scenarios**: Dynamic environments with moving obstacles

## Unity Scene Setup for Realistic Robotics Simulation

### Scene Structure

Organize scenes logically:
```
Scene Root
├── Lighting (Directional light, ambient settings)
├── Environment (Walls, floors, static objects)
├── Interactive Objects (Doors, buttons, movable items)
├── Robot Spawn Points
└── Waypoints for navigation
```

### Camera Configuration

**Camera Placement:**
- Position cameras at typical viewing heights
- Consider multiple camera angles for comprehensive coverage
- Avoid extreme fisheye or telephoto effects
- Ensure adequate field of view for navigation

**Camera Parameters:**
- Match resolution and aspect ratio to real robot cameras
- Adjust exposure and white balance to match sensors
- Consider depth camera characteristics (range, resolution)
- Implement realistic sensor noise if testing robustness

### Physics Integration

Unity's physics engine works with visual environments:
- **Collider types**: Choose appropriate collider complexity
- **Physics materials**: Define realistic friction and bounciness
- **Mass and inertia**: Match values to real robot components
- **Solver iterations**: Balance accuracy with performance

## Bridging Simulation Outputs for AI Testing

### Data Export

Extract meaningful data from simulations:
- **Visual data**: RGB images, depth maps, segmentation masks
- **Sensor data**: IMU readings, joint torques, contact forces
- **Metadata**: Task completion times, collision counts, path efficiency

### Format Standardization

Ensure data is in AI-friendly formats:
- **Images**: PNG, JPEG, or custom formats for efficiency
- **Point clouds**: PLY, PCD, or binary representations
- **Labels**: JSON, CSV, or dataset-specific formats
- **Videos**: MP4 or frame sequences for temporal analysis

### Automated Testing Pipelines

Integrate Unity simulations into AI development workflows:
- **CI/CD integration**: Run simulations automatically with code changes
- **Dataset generation**: Generate thousands of training examples
- **Performance metrics**: Track success rates, task completion times
- **Regression testing**: Ensure new changes don't break existing capabilities

### Sim-to-Real Transfer

Minimize differences between simulation and reality:
- **Domain randomization**: Vary lighting, textures, and physics parameters
- **Sensor noise modeling**: Add realistic noise to sensor outputs
- **Edge case testing**: Include rare but important scenarios
- **Gradual complexity**: Start simple, increase difficulty progressively

## High-Fidelity Environment Examples

### Home Environment

Simulate typical household settings:
- Living rooms with furniture and obstacles
- Kitchens with appliances and utensils
- Bedrooms and bathrooms for accessibility testing
- Stairs, doors, and narrow passages for navigation challenges

### Workplace Scenarios

Create professional environments:
- Office spaces with desks, chairs, and equipment
- Warehouse settings with shelves and inventory
- Laboratory environments with specialized equipment
- Healthcare facilities for assistive robotics

### Public Spaces

Test robots in shared environments:
- Shopping malls with crowds and wayfinding
- Parks with varied terrain and obstacles
- Public transportation scenarios
- Emergency response situations

## Best Practices for Unity Digital Twins

### Performance Optimization

- **Level of Detail (LOD)**: Use simpler models for distant objects
- **Occlusion culling**: Don't render objects hidden from view
- **Baked lighting**: Pre-compute static lighting for better performance
- **Texture atlasing**: Combine multiple textures to reduce draw calls

### Maintenance and Updates

- **Version control**: Track scene changes with proper versioning
- **Modular design**: Design reusable environment components
- **Documentation**: Document scene structure and interaction points
- **Testing**: Regularly validate that environments still work correctly

### Collaboration

- **Asset pipelines**: Establish workflows for adding new objects
- **Review processes**: Review environmental changes before deployment
- **Stakeholder feedback**: Include domain experts in environment design
- **User studies**: Test with real users to validate environmental realism

## Unity Robotics Setup and Integration

### Installing Unity Robotics Package
```bash
# Install Unity Hub and create a new 3D project
# Add the following packages via Window -> Package Manager:
# - Unity Robotics Hub
# - ROS-TCP-Connector
# - Universal Render Pipeline (URP) or High Definition Render Pipeline (HDRP)
```

### Basic Unity Scene Setup for Robotics
```csharp
using UnityEngine;
using Unity.Robotics.ROSTCPConnector;

public class RobotController : MonoBehaviour
{
    [SerializeField] private string rosIPAddress = "127.0.0.1";
    [SerializeField] private int rosPort = 10000;

    private RosConnection ros;

    void Start()
    {
        // Connect to ROS
        ros = RosConnection.GetOrCreateInstance();
        ros.Initialize(rosIPAddress, rosPort);

        // Subscribe to robot commands
        ros.Subscribe<geometry_msgs.Twist>("/cmd_vel", HandleVelocityCommand);
    }

    void HandleVelocityCommand(geometry_msgs.Twist cmd)
    {
        // Apply velocity to robot
        Vector3 linearVelocity = new Vector3((float)cmd.linear.x,
                                           (float)cmd.linear.y,
                                           (float)cmd.linear.z);
        transform.Translate(linearVelocity * Time.deltaTime);

        Vector3 angularVelocity = new Vector3((float)cmd.angular.x,
                                            (float)cmd.angular.y,
                                            (float)cmd.angular.z);
        transform.Rotate(angularVelocity * Time.deltaTime);
    }

    void OnDestroy()
    {
        ros?.Disconnect();
    }
}
```

### Camera and Sensor Simulation
```csharp
using UnityEngine;
using Unity.Robotics.ROSTCPConnector.ROSGeometry;
using UnityEngine.Rendering.HighDefinition;

public class CameraSensor : MonoBehaviour
{
    [SerializeField] private string cameraTopic = "/camera/color/image_raw";
    [SerializeField] private int width = 640;
    [SerializeField] private int height = 480;

    private RenderTexture renderTexture;
    private Texture2D texture2D;
    private RosConnection ros;

    void Start()
    {
        ros = RosConnection.GetOrCreateInstance();

        // Create render texture for camera
        renderTexture = new RenderTexture(width, height, 24);
        GetComponent<Camera>().targetTexture = renderTexture;

        // Start coroutine to publish images
        StartCoroutine(PublishCameraImages());
    }

    IEnumerator PublishCameraImages()
    {
        WaitForEndOfFrame waitForEndOfFrame = new WaitForEndOfFrame();

        while (true)
        {
            yield return waitForEndOfFrame;

            // Copy render texture to regular texture
            if (texture2D == null)
            {
                texture2D = new Texture2D(width, height, TextureFormat.RGB24, false);
            }

            RenderTexture.active = renderTexture;
            texture2D.ReadPixels(new Rect(0, 0, width, height), 0, 0);
            texture2D.Apply();

            // Convert to ROS image and publish
            var imageMsg = new sensor_msgs.Image();
            imageMsg.header = new std_msgs.Header { stamp = new TimeStamp(ros.Clock.Now) };
            imageMsg.height = (uint)height;
            imageMsg.width = (uint)width;
            imageMsg.encoding = "rgb8";
            imageMsg.is_bigendian = 0;
            imageMsg.step = (uint)(width * 3);
            imageMsg.data = texture2D.EncodeToPNG();

            ros.Publish(cameraTopic, imageMsg);
        }
    }
}
```

## Environment Design Patterns

### Modular Environment Architecture
```csharp
using UnityEngine;

[CreateAssetMenu(fileName = "EnvironmentTemplate", menuName = "Robotics/Environment Template")]
public class EnvironmentTemplate : ScriptableObject
{
    public string environmentName;
    public GameObject[] staticObjects;
    public GameObject[] interactiveObjects;
    public Light[] lightingSetup;
    public Material[] surfaceMaterials;
    public Bounds navigationBounds;

    [System.Serializable]
    public class SpawnPoint
    {
        public string spawnType; // "robot", "human", "object"
        public Vector3 position;
        public Quaternion rotation;
        public bool isDefault;
    }

    public SpawnPoint[] spawnPoints;
}

// Environment manager to instantiate modular environments
public class EnvironmentManager : MonoBehaviour
{
    [SerializeField] private EnvironmentTemplate template;
    [SerializeField] private Transform environmentRoot;

    public void LoadEnvironment()
    {
        ClearEnvironment();

        // Instantiate static objects
        foreach (var obj in template.staticObjects)
        {
            Instantiate(obj, environmentRoot);
        }

        // Place spawn points
        foreach (var spawn in template.spawnPoints)
        {
            var spawnObj = new GameObject($"Spawn_{spawn.spawnType}");
            spawnObj.transform.SetParent(environmentRoot);
            spawnObj.transform.position = spawn.position;
            spawnObj.transform.rotation = spawn.rotation;
        }
    }

    private void ClearEnvironment()
    {
        foreach (Transform child in environmentRoot)
        {
            DestroyImmediate(child.gameObject);
        }
    }
}
```

### Procedural Environment Generation
```csharp
using UnityEngine;

public class ProceduralEnvironmentGenerator : MonoBehaviour
{
    [Header("Room Parameters")]
    [SerializeField] private int minRooms = 3;
    [SerializeField] private int maxRooms = 8;
    [SerializeField] private float roomSizeMin = 3f;
    [SerializeField] private float roomSizeMax = 8f;
    [SerializeField] private float corridorWidth = 1.5f;

    [Header("Object Placement")]
    [SerializeField] private GameObject[] furniturePrefabs;
    [SerializeField] [Range(0, 1)] private float objectDensity = 0.3f;

    private Room[] rooms;
    private Corridor[] corridors;

    [System.Serializable]
    public class Room
    {
        public Vector2 position;
        public Vector2 size;
        public int id;
        public Bounds bounds;
    }

    [System.Serializable]
    public class Corridor
    {
        public Vector2 start;
        public Vector2 end;
        public float width;
    }

    public void GenerateEnvironment()
    {
        GenerateRooms();
        GenerateCorridors();
        PlaceFurniture();
        AddLighting();
    }

    private void GenerateRooms()
    {
        int numRooms = Random.Range(minRooms, maxRooms + 1);
        rooms = new Room[numRooms];

        for (int i = 0; i < numRooms; i++)
        {
            Room room = new Room();
            room.id = i;
            room.size = new Vector2(
                Random.Range(roomSizeMin, roomSizeMax),
                Random.Range(roomSizeMin, roomSizeMax)
            );

            // Position rooms with some overlap checking
            if (i == 0)
            {
                room.position = Vector2.zero; // Start at origin
            }
            else
            {
                // Find a suitable position near existing rooms
                room.position = FindSuitablePosition(i, room.size);
            }

            room.bounds = new Bounds(new Vector3(room.position.x, 0, room.position.y),
                                   new Vector3(room.size.x, 1, room.size.y));
            rooms[i] = room;
        }
    }

    private Vector2 FindSuitablePosition(int roomId, Vector2 size)
    {
        // Simple algorithm to find non-overlapping position
        Vector2 candidate;
        int attempts = 0;
        const int maxAttempts = 100;

        do
        {
            candidate = rooms[Random.Range(0, roomId)].position +
                       Random.insideUnitCircle * 10f;
            attempts++;
        }
        while (IsOverlapping(candidate, size) && attempts < maxAttempts);

        return candidate;
    }

    private bool IsOverlapping(Vector2 position, Vector2 size)
    {
        Bounds newBounds = new Bounds(new Vector3(position.x, 0, position.y),
                                    new Vector3(size.x, 1, size.y));

        foreach (var room in rooms)
        {
            if (room != null && room.bounds.Intersects(newBounds))
                return true;
        }

        return false;
    }

    private void PlaceFurniture()
    {
        foreach (var room in rooms)
        {
            int furnCount = Mathf.RoundToInt(objectDensity * room.size.x * room.size.y);

            for (int i = 0; i < furnCount; i++)
            {
                if (furniturePrefabs.Length == 0) continue;

                GameObject furnPrefab = furniturePrefabs[Random.Range(0, furniturePrefabs.Length)];
                Vector2 furnPos = new Vector2(
                    Random.Range(room.position.x - room.size.x/2 + 0.5f,
                               room.position.x + room.size.x/2 - 0.5f),
                    Random.Range(room.position.y - room.size.y/2 + 0.5f,
                               room.position.y + room.size.y/2 - 0.5f)
                );

                GameObject furn = Instantiate(furnPrefab,
                                            new Vector3(furnPos.x, 0, furnPos.y),
                                            Quaternion.Euler(0, Random.Range(0, 360), 0));
            }
        }
    }

    private void AddLighting()
    {
        // Add ambient lighting
        RenderSettings.ambientLight = new Color(0.4f, 0.4f, 0.4f, 1);

        // Add point lights in each room
        foreach (var room in rooms)
        {
            GameObject lightObj = new GameObject($"RoomLight_{room.id}");
            Light light = lightObj.AddComponent<Light>();
            light.type = LightType.Point;
            light.intensity = 1.5f;
            light.range = Mathf.Max(room.size.x, room.size.y);
            light.color = Color.white;

            lightObj.transform.position = new Vector3(room.position.x, 3f, room.position.y);
        }
    }
}
```

## Advanced Rendering Techniques

### Physically-Based Rendering Setup
```csharp
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.HighDefinition;

public class PBRTuning : MonoBehaviour
{
    [Header("Material Properties")]
    [SerializeField] private Material[] materialsToTune;
    [SerializeField] private float globalRoughnessMultiplier = 1.0f;
    [SerializeField] private float globalMetallicMultiplier = 1.0f;

    [Header("Lighting Conditions")]
    [SerializeField] private float timeOfDay = 12.0f; // 0-24 hours
    [SerializeField] private float weatherCondition = 0.0f; // 0=sunny, 1=cloudy
    [SerializeField] private float exposureCompensation = 0.0f;

    private HDAdditionalLightData sunLight;
    private RenderPipelineManager.PipelineLoadedCallback pipelineCallback;

    void Start()
    {
        SetupHDRP();
        UpdateEnvironmentConditions();
    }

    private void SetupHDRP()
    {
        // Configure HDRP settings for realistic rendering
        var hdRenderPipelineAsset = GraphicsSettings.renderPipelineAsset as HDRenderPipelineAsset;
        if (hdRenderPipelineAsset != null)
        {
            // Enable advanced lighting features
            hdRenderPipelineAsset.supportedLitShaderMode = LitShaderMode.BuiltInPbr;
            hdRenderPipelineAsset.enableSRPBatcher = true;
        }

        // Find directional light for sun
        foreach (Light light in FindObjectsOfType<Light>())
        {
            if (light.type == LightType.Directional)
            {
                sunLight = light.gameObject.GetComponent<HDAdditionalLightData>();
                if (sunLight == null)
                    sunLight = light.gameObject.AddComponent<HDAdditionalLightData>();
                break;
            }
        }
    }

    public void UpdateEnvironmentConditions()
    {
        if (sunLight != null)
        {
            // Adjust sun position based on time of day
            float sunAngle = (timeOfDay - 6) * 15; // 15 degrees per hour after 6AM
            sunLight.transform.rotation = Quaternion.Euler(sunAngle, 0, 0);

            // Adjust intensity based on time and weather
            float baseIntensity = 3.14f; // Physically accurate sun intensity
            float timeFactor = Mathf.Clamp01(Mathf.Cos((timeOfDay - 12) * Mathf.PI / 12));
            float weatherFactor = Mathf.Lerp(1.0f, 0.3f, weatherCondition);

            sunLight.SetIntensity(baseIntensity * timeFactor * weatherFactor, LightUnit.Lux);
        }

        // Update material properties
        foreach (var mat in materialsToTune)
        {
            if (mat.HasProperty("_Smoothness"))
            {
                float roughness = 1.0f - mat.GetFloat("_Smoothness");
                roughness *= globalRoughnessMultiplier;
                mat.SetFloat("_Smoothness", 1.0f - Mathf.Clamp01(roughness));
            }

            if (mat.HasProperty("_Metallic"))
            {
                float metallic = mat.GetFloat("_Metallic");
                metallic *= globalMetallicMultiplier;
                mat.SetFloat("_Metallic", Mathf.Clamp01(metallic));
            }
        }

        // Adjust camera exposure
        var cameraData = GetComponent<HDAdditionalCameraData>();
        if (cameraData != null)
        {
            cameraData.SetCustomExposure(exposureCompensation);
        }
    }
}
```

### Post-Processing for Enhanced Realism
```csharp
using UnityEngine;
using UnityEngine.Rendering.HighDefinition;

public class AdvancedPostProcessing : MonoBehaviour
{
    [Header("Chromatic Aberration")]
    [SerializeField] private float chromaticAberration = 0.1f;

    [Header("Vignette")]
    [SerializeField] private float vignetteIntensity = 0.3f;
    [SerializeField] private float vignetteSmoothness = 0.2f;

    [Header("Bloom")]
    [SerializeField] private float bloomIntensity = 0.5f;
    [SerializeField] private float bloomThreshold = 1.0f;

    [Header("Motion Blur")]
    [SerializeField] private float motionBlurStrength = 0.5f;

    private Volume volume;
    private ChromaticAberration chromaticAberrationEffect;
    private Vignette vignetteEffect;
    private Bloom bloomEffect;
    private MotionBlur motionBlurEffect;

    void Start()
    {
        SetupPostProcessing();
    }

    private void SetupPostProcessing()
    {
        volume = GetComponent<Volume>();
        if (volume == null)
        {
            volume = gameObject.AddComponent<Volume>();
            volume.sharedProfile = new VolumeProfile();
        }

        // Add effects to profile
        volume.sharedProfile.TryGet(out chromaticAberrationEffect);
        if (chromaticAberrationEffect == null)
            chromaticAberrationEffect = volume.sharedProfile.Add<ChromaticAberration>(true);

        volume.sharedProfile.TryGet(out vignetteEffect);
        if (vignetteEffect == null)
            vignetteEffect = volume.sharedProfile.Add<Vignette>(true);

        volume.sharedProfile.TryGet(out bloomEffect);
        if (bloomEffect == null)
            bloomEffect = volume.sharedProfile.Add<Bloom>(true);

        volume.sharedProfile.TryGet(out motionBlurEffect);
        if (motionBlurEffect == null)
            motionBlurEffect = volume.sharedProfile.Add<MotionBlur>(true);

        UpdatePostProcessingSettings();
    }

    public void UpdatePostProcessingSettings()
    {
        if (chromaticAberrationEffect != null)
        {
            chromaticAberrationEffect.intensity.Override(chromaticAberration);
        }

        if (vignetteEffect != null)
        {
            vignetteEffect.intensity.Override(vignetteIntensity);
            vignetteEffect.smoothness.Override(vignetteSmoothness);
        }

        if (bloomEffect != null)
        {
            bloomEffect.intensity.Override(bloomIntensity);
            bloomEffect.threshold.Override(bloomThreshold);
        }

        if (motionBlurEffect != null)
        {
            motionBlurEffect.intensity.Override(motionBlurStrength);
        }
    }
}
```

## AI Training Data Generation

### Synthetic Dataset Generator
```csharp
using UnityEngine;
using System.Collections.Generic;
using System.IO;
using Newtonsoft.Json;

public class SyntheticDatasetGenerator : MonoBehaviour
{
    [Header("Dataset Configuration")]
    [SerializeField] private string datasetPath = "Assets/Datasets/";
    [SerializeField] private int numSamples = 1000;
    [SerializeField] private int imageWidth = 640;
    [SerializeField] private int imageHeight = 480;

    [Header("Object Categories")]
    [SerializeField] private GameObject[] objectPrefabs;
    [SerializeField] private string[] categoryNames;

    [Header("Camera Settings")]
    [SerializeField] private Camera captureCamera;
    [SerializeField] private Transform[] cameraPositions;

    private List<DatasetSample> samples;
    private RenderTexture tempRT;

    [System.Serializable]
    public class DatasetSample
    {
        public string imagePath;
        public string annotationPath;
        public ObjectAnnotation[] objects;
        public float timestamp;
        public Vector3 cameraPosition;
        public Quaternion cameraRotation;
    }

    [System.Serializable]
    public class ObjectAnnotation
    {
        public string categoryName;
        public int categoryId;
        public Bounds boundingBox; // In screen space (0-1)
        public Vector3[] vertices; // 3D bounding box corners
        public float confidence;
    }

    void Start()
    {
        samples = new List<DatasetSample>();
        tempRT = new RenderTexture(imageWidth, imageHeight, 24);

        if (!Directory.Exists(datasetPath))
            Directory.CreateDirectory(datasetPath);
    }

    [ContextMenu("Generate Dataset")]
    public void GenerateDataset()
    {
        string datasetDir = Path.Combine(datasetPath, $"dataset_{System.DateTime.Now:yyyyMMdd_HHmmss}");
        Directory.CreateDirectory(datasetDir);

        for (int i = 0; i < numSamples; i++)
        {
            // Randomize environment
            RandomizeEnvironment();

            // Capture from different camera positions
            foreach (var camPos in cameraPositions)
            {
                DatasetSample sample = CaptureSample(camPos, datasetDir, i);
                samples.Add(sample);
            }

            if (i % 100 == 0)
                Debug.Log($"Generated {i}/{numSamples} samples...");
        }

        // Save dataset manifest
        SaveDatasetManifest(datasetDir);
        Debug.Log($"Dataset generation complete! Generated {samples.Count} samples.");
    }

    private void RandomizeEnvironment()
    {
        // Clear existing objects
        GameObject[] existingObjs = GameObject.FindGameObjectsWithTag("RandomObject");
        foreach (var obj in existingObjs)
        {
            DestroyImmediate(obj);
        }

        // Place random objects
        int numObjects = Random.Range(1, 5);
        for (int i = 0; i < numObjects; i++)
        {
            GameObject prefab = objectPrefabs[Random.Range(0, objectPrefabs.Length)];
            Vector3 pos = new Vector3(
                Random.Range(-5f, 5f),
                0,
                Random.Range(-5f, 5f)
            );

            GameObject obj = Instantiate(prefab, pos, Quaternion.Euler(0, Random.Range(0, 360), 0));
            obj.tag = "RandomObject";
        }
    }

    private DatasetSample CaptureSample(Transform cameraPos, string datasetDir, int sampleIndex)
    {
        // Position camera
        captureCamera.transform.position = cameraPos.position;
        captureCamera.transform.rotation = cameraPos.rotation;

        // Create render texture
        RenderTexture prevRT = captureCamera.targetTexture;
        captureCamera.targetTexture = tempRT;
        captureCamera.Render();

        // Read pixels
        RenderTexture.active = tempRT;
        Texture2D tex = new Texture2D(imageWidth, imageHeight, TextureFormat.RGB24, false);
        tex.ReadPixels(new Rect(0, 0, imageWidth, imageHeight), 0, 0);
        tex.Apply();

        // Save image
        string imgPath = Path.Combine(datasetDir, $"image_{sampleIndex}_{cameraPos.name}.png");
        File.WriteAllBytes(imgPath, tex.EncodeToPNG());

        // Generate annotations
        string annotPath = Path.Combine(datasetDir, $"annot_{sampleIndex}_{cameraPos.name}.json");
        ObjectAnnotation[] annotations = GenerateAnnotations();

        // Create sample object
        DatasetSample sample = new DatasetSample
        {
            imagePath = imgPath,
            annotationPath = annotPath,
            objects = annotations,
            timestamp = Time.time,
            cameraPosition = cameraPos.position,
            cameraRotation = cameraPos.rotation
        };

        // Save annotation
        string json = JsonUtility.ToJson(sample, true);
        File.WriteAllText(annotPath, json);

        // Cleanup
        captureCamera.targetTexture = prevRT;
        DestroyImmediate(tex);

        return sample;
    }

    private ObjectAnnotation[] GenerateAnnotations()
    {
        List<ObjectAnnotation> annotations = new List<ObjectAnnotation>();

        GameObject[] visibleObjects = GameObject.FindGameObjectsWithTag("RandomObject");
        foreach (var obj in visibleObjects)
        {
            Renderer renderer = obj.GetComponent<Renderer>();
            if (renderer != null && renderer.isVisible)
            {
                // Calculate screen-space bounding box
                Bounds screenBounds = CalculateScreenBounds(renderer.bounds);

                ObjectAnnotation annot = new ObjectAnnotation
                {
                    categoryName = obj.name.Split('(')[0], // Remove (Clone) suffix
                    categoryId = System.Array.IndexOf(categoryNames, obj.name.Split('(')[0]),
                    boundingBox = screenBounds,
                    confidence = 0.9f + Random.value * 0.1f // 0.9-1.0 confidence
                };

                annotations.Add(annot);
            }
        }

        return annotations.ToArray();
    }

    private Bounds CalculateScreenBounds(Bounds worldBounds)
    {
        // Convert world bounds to screen space (0-1 range)
        Vector3[] corners = GetWorldCorners(worldBounds);

        Vector2 minScreen = new Vector2(float.MaxValue, float.MaxValue);
        Vector2 maxScreen = new Vector2(float.MinValue, float.MinValue);

        foreach (Vector3 corner in corners)
        {
            Vector3 screenPos = captureCamera.WorldToViewportPoint(corner);
            minScreen = Vector2.Min(minScreen, new Vector2(screenPos.x, screenPos.y));
            maxScreen = Vector2.Max(maxScreen, new Vector2(screenPos.x, screenPos.y));
        }

        // Clamp to screen bounds
        minScreen = new Vector2(Mathf.Clamp01(minScreen.x), Mathf.Clamp01(minScreen.y));
        maxScreen = new Vector2(Mathf.Clamp01(maxScreen.x), Mathf.Clamp01(maxScreen.y));

        return new Bounds(
            (minScreen + maxScreen) * 0.5f,
            maxScreen - minScreen
        );
    }

    private Vector3[] GetWorldCorners(Bounds bounds)
    {
        Vector3 center = bounds.center;
        Vector3 extents = bounds.extents;

        return new Vector3[]
        {
            center + new Vector3(extents.x, extents.y, extents.z),
            center + new Vector3(extents.x, extents.y, -extents.z),
            center + new Vector3(extents.x, -extents.y, extents.z),
            center + new Vector3(extents.x, -extents.y, -extents.z),
            center + new Vector3(-extents.x, extents.y, extents.z),
            center + new Vector3(-extents.x, extents.y, -extents.z),
            center + new Vector3(-extents.x, -extents.y, extents.z),
            center + new Vector3(-extents.x, -extents.y, -extents.z)
        };
    }

    private void SaveDatasetManifest(string datasetDir)
    {
        var manifest = new
        {
            name = "Synthetic Unity Dataset",
            description = "High-fidelity synthetic dataset for robot perception",
            total_samples = samples.Count,
            image_size = new { width = imageWidth, height = imageHeight },
            categories = categoryNames,
            generation_date = System.DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss"),
            unity_version = Application.unityVersion,
            samples = samples.Count
        };

        string manifestPath = Path.Combine(datasetDir, "manifest.json");
        File.WriteAllText(manifestPath, JsonConvert.SerializeObject(manifest, Formatting.Indented));
    }
}
```

## Performance Optimization

### Level of Detail (LOD) System
```csharp
using UnityEngine;

public class DynamicLODSystem : MonoBehaviour
{
    [System.Serializable]
    public class LODLevel
    {
        public GameObject lodPrefab;
        public float distanceThreshold; // Distance at which to switch to this LOD
        public float renderScale = 1.0f; // Scale factor for this LOD
        public bool useLODMesh = false;
        public Mesh lodMesh;
    }

    [SerializeField] private LODLevel[] lodLevels;
    [SerializeField] private Transform playerReference; // Reference to player/camera
    [SerializeField] private float updateInterval = 0.1f;
    [SerializeField] private bool enableFrustumCulling = true;

    private GameObject currentActiveLOD;
    private int currentLODIndex = 0;
    private float lastUpdateTime = 0f;

    void Start()
    {
        if (playerReference == null)
        {
            // Try to find main camera
            playerReference = Camera.main != null ? Camera.main.transform : transform;
        }

        SwitchToLOD(0); // Start with highest detail
    }

    void Update()
    {
        if (Time.time - lastUpdateTime > updateInterval)
        {
            UpdateLOD();
            lastUpdateTime = Time.time;
        }
    }

    private void UpdateLOD()
    {
        if (playerReference == null) return;

        float distance = Vector3.Distance(transform.position, playerReference.position);

        // Find appropriate LOD level
        int newLODIndex = 0;
        for (int i = lodLevels.Length - 1; i >= 0; i--)
        {
            if (distance >= lodLevels[i].distanceThreshold)
            {
                newLODIndex = i;
                break;
            }
        }

        if (newLODIndex != currentLODIndex)
        {
            SwitchToLOD(newLODIndex);
        }
    }

    private void SwitchToLOD(int lodIndex)
    {
        if (currentActiveLOD != null)
        {
            DestroyImmediate(currentActiveLOD);
        }

        if (lodLevels.Length > lodIndex && lodLevels[lodIndex].lodPrefab != null)
        {
            currentActiveLOD = Instantiate(lodLevels[lodIndex].lodPrefab, transform.position, transform.rotation, transform);

            // Apply scale if specified
            if (lodLevels[lodIndex].renderScale != 1.0f)
            {
                currentActiveLOD.transform.localScale = Vector3.one * lodLevels[lodIndex].renderScale;
            }
        }

        currentLODIndex = lodIndex;
    }

    // Method to batch multiple LOD-enabled objects
    public static void BatchUpdateLODs(DynamicLODSystem[] systems, Transform viewer)
    {
        foreach (var system in systems)
        {
            system.playerReference = viewer;
            system.UpdateLOD();
        }
    }
}
```

### Occlusion Culling Manager
```csharp
using UnityEngine;
using System.Collections.Generic;

public class OcclusionCullingManager : MonoBehaviour
{
    [System.Serializable]
    public class CullableObject
    {
        public GameObject target;
        public Renderer[] renderers;
        public bool isStatic = true;
        public float cullDistance = 100f;
        public bool useBoundsCheck = true;
    }

    [SerializeField] private CullableObject[] cullableObjects;
    [SerializeField] private LayerMask occlusionMask = -1;
    [SerializeField] private float updateInterval = 0.05f; // 20 FPS culling updates
    [SerializeField] private bool usePhysicsBasedCulling = true;

    private Dictionary<GameObject, Renderer[]> objectRenderers;
    private float lastUpdate = 0f;
    private Plane[] frustumPlanes = new Plane[6];

    void Start()
    {
        InitializeCullingSystem();
    }

    void Update()
    {
        if (Time.time - lastUpdate > updateInterval)
        {
            PerformCulling();
            lastUpdate = Time.time;
        }
    }

    private void InitializeCullingSystem()
    {
        objectRenderers = new Dictionary<GameObject, Renderer[]>();

        foreach (var cullable in cullableObjects)
        {
            if (cullable.target != null)
            {
                if (cullable.renderers.Length == 0)
                {
                    // Auto-find renderers if not specified
                    cullable.renderers = cullable.target.GetComponentsInChildren<Renderer>();
                }

                objectRenderers[cullable.target] = cullable.renderers;
            }
        }
    }

    private void PerformCulling()
    {
        Camera mainCam = Camera.main;
        if (mainCam == null) return;

        // Get camera frustum planes
        GeometryUtility.CalculateFrustumPlanes(mainCam.projectionMatrix * mainCam.worldToCameraMatrix, frustumPlanes);

        foreach (var cullable in cullableObjects)
        {
            if (cullable.target == null) continue;

            bool isVisible = true;

            // Frustum culling
            if (cullable.useBoundsCheck && cullable.renderers.Length > 0)
            {
                Bounds combinedBounds = new Bounds();
                bool first = true;

                foreach (var renderer in cullable.renderers)
                {
                    if (first)
                    {
                        combinedBounds = renderer.bounds;
                        first = false;
                    }
                    else
                    {
                        combinedBounds.Encapsulate(renderer.bounds);
                    }
                }

                isVisible = GeometryUtility.TestPlanesAABB(frustumPlanes, combinedBounds);
            }

            // Distance culling
            if (isVisible)
            {
                float distance = Vector3.Distance(mainCam.transform.position, cullable.target.transform.position);
                isVisible = distance <= cullable.cullDistance;
            }

            // Occlusion culling (optional)
            if (isVisible && usePhysicsBasedCulling)
            {
                isVisible = !IsOccluded(cullable.target.transform.position, mainCam.transform.position);
            }

            // Apply visibility
            foreach (var renderer in cullable.renderers)
            {
                if (renderer != null)
                {
                    renderer.enabled = isVisible;
                }
            }
        }
    }

    private bool IsOccluded(Vector3 targetPos, Vector3 cameraPos)
    {
        Vector3 direction = targetPos - cameraPos;
        float distance = direction.magnitude;
        direction.Normalize();

        // Raycast to check for occlusion
        if (Physics.Raycast(cameraPos, direction, out RaycastHit hit, distance, occlusionMask))
        {
            // Check if the hit object is not our target
            Transform hitTransform = hit.transform;
            Transform targetTransform = GetRootTransform(targetPos);

            return hitTransform != targetTransform && !IsChildOf(hitTransform, targetTransform);
        }

        return false;
    }

    private Transform GetRootTransform(Vector3 position)
    {
        // Find the transform at the given position (simplified)
        Collider[] colliders = Physics.OverlapSphere(position, 0.1f);
        if (colliders.Length > 0)
        {
            return colliders[0].transform.root;
        }
        return null;
    }

    private bool IsChildOf(Transform child, Transform parent)
    {
        Transform current = child;
        while (current != null)
        {
            if (current == parent) return true;
            current = current.parent;
        }
        return false;
    }
}
```

## Practical Exercises

### Exercise 1: Indoor Navigation Environment
Create a realistic indoor environment for robot navigation:
- Design a multi-room apartment layout
- Add furniture, obstacles, and interactive objects
- Implement proper lighting with natural and artificial sources
- Add navigation waypoints for path planning
- Test with a simple navigation algorithm

### Exercise 2: Warehouse Simulation
Build a warehouse environment:
- Create aisles with shelving units
- Add dynamic obstacles (people, forklifts)
- Implement realistic materials for metal, plastic, and cardboard
- Add safety zones and restricted areas
- Test with object recognition and path planning

### Exercise 3: Outdoor Urban Environment
Design an outdoor city scene:
- Create streets, sidewalks, and buildings
- Add dynamic weather and time-of-day effects
- Include traffic signs and pedestrian crossings
- Implement realistic sky and atmospheric effects
- Test with outdoor navigation and obstacle avoidance

### Exercise 4: Healthcare Facility
Build a hospital environment:
- Design patient rooms, corridors, and nurse stations
- Add medical equipment and supplies
- Include accessibility features (ramps, wider doorways)
- Implement privacy zones and restricted areas
- Test with assistive robotics scenarios

## Integration with AI Training Pipelines

### Unity ML-Agents Integration
```csharp
using Unity.MLAgents;
using Unity.MLAgents.Sensors;
using Unity.MLAgents.Actuators;
using UnityEngine;

public class HumanoidRobotAgent : Agent
{
    [Header("Robot Configuration")]
    [SerializeField] private Transform target;
    [SerializeField] private float moveSpeed = 5f;
    [SerializeField] private float rotationSpeed = 100f;

    [Header("Reward Settings")]
    [SerializeField] private float reachTargetReward = 10f;
    [SerializeField] private float distancePenalty = -0.1f;
    [SerializeField] private float timePenalty = -0.01f;

    private Rigidbody rb;
    private Vector3 initialPosition;

    public override void Initialize()
    {
        rb = GetComponent<Rigidbody>();
        initialPosition = transform.position;
    }

    public override void OnEpisodeBegin()
    {
        // Reset robot position
        transform.position = initialPosition;
        rb.velocity = Vector3.zero;
        rb.angularVelocity = Vector3.zero;

        // Randomize target position
        if (target != null)
        {
            target.position = new Vector3(
                Random.Range(-8f, 8f),
                0.5f,
                Random.Range(-8f, 8f)
            );
        }
    }

    public override void CollectObservations(VectorSensor sensor)
    {
        // Agent position and velocity
        sensor.AddObservation(transform.position);
        sensor.AddObservation(rb.velocity);

        // Target position relative to agent
        if (target != null)
        {
            sensor.AddObservation(target.position - transform.position);
        }

        // Rotation and angular velocity
        sensor.AddObservation(transform.rotation.eulerAngles);
        sensor.AddObservation(rb.angularVelocity);

        // Environmental observations
        sensor.AddObservation(GetEnvironmentalHazards());
    }

    private float[] GetEnvironmentalHazards()
    {
        // Raycast in multiple directions to detect obstacles
        float[] hazards = new float[8]; // 8 directions

        for (int i = 0; i < 8; i++)
        {
            float angle = i * 45f * Mathf.Deg2Rad;
            Vector3 direction = new Vector3(Mathf.Cos(angle), 0, Mathf.Sin(angle));

            if (Physics.Raycast(transform.position, direction, out RaycastHit hit, 3f))
            {
                hazards[i] = hit.distance / 3f; // Normalize to 0-1
            }
            else
            {
                hazards[i] = 1f; // No obstacle detected
            }
        }

        return hazards;
    }

    public override void OnActionReceived(ActionBuffers actions)
    {
        // Actions: [0] Forward/Backward, [1] Left/Right, [2] Rotate Left/Right
        float forward = actions.ContinuousActions[0];
        float strafe = actions.ContinuousActions[1];
        float rotate = actions.ContinuousActions[2];

        // Apply movement
        Vector3 movement = new Vector3(strafe, 0, forward) * moveSpeed * Time.deltaTime;
        rb.MovePosition(rb.position + transform.TransformDirection(movement));

        // Apply rotation
        transform.Rotate(Vector3.up, rotate * rotationSpeed * Time.deltaTime);

        // Calculate rewards
        float distanceToTarget = Vector3.Distance(transform.position, target.position);

        // Distance penalty
        SetReward(distancePenalty * distanceToTarget);

        // Time penalty
        SetReward(timePenalty);

        // Reach target bonus
        if (distanceToTarget < 1.0f)
        {
            SetReward(reachTargetReward);
            EndEpisode();
        }

        // End episode if too far from start
        if (Vector3.Distance(transform.position, initialPosition) > 20f)
        {
            EndEpisode();
        }
    }

    public override void Heuristic(in ActionBuffers actionsOut)
    {
        // Manual control for testing
        var continuousActionsOut = actionsOut.ContinuousActions;
        continuousActionsOut[0] = Input.GetAxis("Vertical"); // Forward/backward
        continuousActionsOut[1] = Input.GetAxis("Horizontal"); // Strafe
        continuousActionsOut[2] = Input.GetKey(KeyCode.Q) ? -1f : Input.GetKey(KeyCode.E) ? 1f : 0f; // Rotate
    }
}
```

## Validation and Quality Assurance

### Environment Quality Metrics
```csharp
using UnityEngine;
using System.Collections.Generic;

public class EnvironmentQualityAssessment : MonoBehaviour
{
    [Header("Performance Metrics")]
    [SerializeField] private int targetFrameRate = 60;
    [SerializeField] private float maxRenderTimeMS = 16.6f; // 1 frame at 60fps

    [Header("Visual Quality Checks")]
    [SerializeField] private float minLightmapResolution = 20f;
    [SerializeField] private float maxDrawCallCount = 2000f;
    [SerializeField] private float maxTriangleCount = 500000f;

    [Header("Physical Accuracy")]
    [SerializeField] private float gravityTolerance = 0.1f;
    [SerializeField] private float frictionTolerance = 0.05f;

    [System.Serializable]
    public class QualityReport
    {
        public string testName;
        public bool passed;
        public string details;
        public float score;
        public System.DateTime timestamp;
    }

    private List<QualityReport> reports = new List<QualityReport>();

    [ContextMenu("Run Quality Assessment")]
    public void RunQualityAssessment()
    {
        reports.Clear();

        // Run all quality tests
        TestPerformanceMetrics();
        TestVisualQuality();
        TestPhysicalAccuracy();
        TestAccessibilityFeatures();
        TestInteractionPoints();

        GenerateQualityReport();
    }

    private void TestPerformanceMetrics()
    {
        QualityReport report = new QualityReport
        {
            testName = "Performance Metrics",
            timestamp = System.DateTime.Now
        };

        int drawCalls = UnityEngine.Rendering.Profiling.Profiler.GetStatValue(
            UnityEngine.Rendering.Profiling.CustomSampler.Create("Draw Calls"));

        float triangleCount = UnityEngine.Rendering.Profiling.Profiler.GetStatValue(
            UnityEngine.Rendering.Profiling.CustomSampler.Create("Tris Count"));

        bool passes = drawCalls <= maxDrawCallCount && triangleCount <= maxTriangleCount;

        report.passed = passes;
        report.score = passes ? 1.0f : Mathf.InverseLerp(maxDrawCallCount, 0, drawCalls);
        report.details = $"Draw calls: {drawCalls}/{maxDrawCallCount}, Triangles: {triangleCount:N0}";

        reports.Add(report);
    }

    private void TestVisualQuality()
    {
        QualityReport report = new QualityReport
        {
            testName = "Visual Quality",
            timestamp = System.DateTime.Now
        };

        // Check lighting setup
        Light[] lights = FindObjectsOfType<Light>();
        int importantLights = 0;

        foreach (var light in lights)
        {
            if (light.type == LightType.Directional || light.type == LightType.Spot)
                importantLights++;
        }

        // Check texture resolution
        Renderer[] renderers = FindObjectsOfType<Renderer>();
        int lowResTextures = 0;

        foreach (var renderer in renderers)
        {
            if (renderer.sharedMaterials.Length > 0)
            {
                foreach (var material in renderer.sharedMaterials)
                {
                    if (material.mainTexture != null)
                    {
                        Texture2D tex = material.mainTexture as Texture2D;
                        if (tex != null && (tex.width < 512 || tex.height < 512))
                            lowResTextures++;
                    }
                }
            }
        }

        bool passes = importantLights > 0 && lowResTextures == 0;
        report.passed = passes;
        report.score = passes ? 1.0f : Mathf.InverseLerp(10, 0, lowResTextures);
        report.details = $"Lights: {lights.Length}, Low-res textures: {lowResTextures}";

        reports.Add(report);
    }

    private void TestPhysicalAccuracy()
    {
        QualityReport report = new QualityReport
        {
            testName = "Physical Accuracy",
            timestamp = System.DateTime.Now
        };

        // Test gravity consistency
        PhysicsScene scene = GetComponent<PhysicsScene>();
        float gravity = Physics.gravity.y;
        bool gravityCorrect = Mathf.Abs(gravity - (-9.81f)) <= gravityTolerance;

        // Test friction ranges
        PhysicMaterial[] materials = FindObjectsOfType<PhysicMaterial>();
        bool frictionValid = true;

        foreach (var material in materials)
        {
            if (material.staticFriction < 0 || material.dynamicFriction < 0 ||
                material.staticFriction > 10 || material.dynamicFriction > 10)
            {
                frictionValid = false;
                break;
            }
        }

        bool passes = gravityCorrect && frictionValid;
        report.passed = passes;
        report.score = passes ? 1.0f : (gravityCorrect ? 0.5f : 0f);
        report.details = $"Gravity: {gravity:F2}, Valid friction: {frictionValid}";

        reports.Add(report);
    }

    private void GenerateQualityReport()
    {
        float averageScore = reports.Count > 0 ?
            reports.ConvertAll(r => r.score).ToArray().Average() : 0f;

        Debug.Log($"=== Environment Quality Report ===");
        Debug.Log($"Overall Score: {(averageScore * 100):F1}%");
        Debug.Log($"Tests Run: {reports.Count}");

        foreach (var report in reports)
        {
            string status = report.passed ? "PASS" : "FAIL";
            Debug.Log($"{report.testName}: {status} ({(report.score * 100):F1}%) - {report.details}");
        }

        Debug.Log($"===============================");
    }
}
```

## Checkpoint Assessment

**To proceed to Chapter 3, you should be able to:**
✅ Set up Unity with robotics packages and ROS integration
✅ Create high-fidelity environments with realistic lighting and materials
✅ Implement camera and sensor simulation for AI training
✅ Generate synthetic datasets for machine learning
✅ Optimize environments for performance using LOD and culling
✅ Validate environment quality and physical accuracy

**Portfolio Project:** Create a complete Unity environment that includes:
- Realistic indoor/outdoor scene with proper lighting
- Robot integration with ROS communication
- Camera sensor simulation with realistic noise
- Synthetic dataset generation pipeline
- Performance optimization techniques
- Quality validation system

## Summary

High-fidelity Unity environments enable realistic AI training and testing by providing:

1. **Visual Realism**: PBR materials, advanced lighting, and post-processing
2. **Physical Accuracy**: Realistic physics simulation and environmental properties
3. **Interactive Elements**: Dynamic objects and meaningful robot interactions
4. **Data Generation**: Synthetic datasets for training perception systems
5. **Performance**: Optimized rendering for real-time simulation

The key to effective Unity digital twins is balancing visual fidelity with computational performance while ensuring the environment accurately represents the real-world conditions your robot will encounter.

**Next**: In Chapter 3, you'll learn how to simulate realistic sensors (LiDAR, cameras, IMUs) to generate AI-ready training data for perception systems.
