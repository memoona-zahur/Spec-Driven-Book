# Sensor Simulation for Perception

## Introduction

Sensor simulation is a critical component of digital twin technology, enabling the development and testing of perception systems without requiring expensive physical hardware. By accurately simulating sensors like LiDAR, depth cameras, and IMUs, we can generate vast amounts of training data for AI systems and validate perception algorithms in controlled virtual environments.

Digital twins rely on sensor simulation to provide realistic perception data that mirrors what real robots would experience, making it possible to develop and test complex AI systems safely and efficiently.

## LiDAR Simulation

### How LiDAR Works

LiDAR (Light Detection and Ranging) sensors measure distance by emitting laser pulses and measuring their return time:

- **Time-of-Flight**: Calculate distance based on laser pulse travel time
- **Point Clouds**: Millions of distance measurements forming 3D point clouds
- **Scanning Patterns**: Rotating or solid-state mechanisms for coverage
- **Range and Resolution**: Maximum distance and angular precision

### Simulating LiDAR in Digital Twins

**Ray Casting:**
- Cast rays from sensor origin in various directions
- Detect intersections with virtual environment geometry
- Calculate distances to intersection points
- Generate point cloud data matching real sensor output

**Key Parameters:**
- **Field of View**: Horizontal and vertical scanning range
- **Resolution**: Angular step between measurements
- **Range Limits**: Minimum and maximum detection distances
- **Update Rate**: How frequently new scans are generated

### Point Cloud Generation

**Characteristics of Simulated Point Clouds:**
- **Density**: Points per square meter or angular resolution
- **Noise**: Add realistic measurement uncertainty
- **Missing Points**: Simulate occlusions and reflective surfaces
- **Intensity Values**: Simulate surface reflectivity

**Processing Simulated LiDAR Data:**
- **Ground segmentation**: Separate floor from obstacles
- **Object clustering**: Group points by proximity
- **Feature extraction**: Identify planes, corners, and edges
- **SLAM integration**: Use LiDAR data for localization and mapping

## Depth Camera Simulation

### Depth Camera Technology

Depth cameras capture per-pixel distance information:

**Structured Light:**
- Project known light patterns
- Measure pattern distortion
- Calculate depth from distortion

**Time-of-Flight (ToF):**
- Emit modulated light
- Measure phase shift
- Calculate distance from phase difference

**Active Stereo:**
- Use two cameras and projected texture
- Analyze disparity between images
- Triangulate depth information

### Virtual Depth Map Generation

**Depth Map Characteristics:**
- **Image Resolution**: Pixel dimensions of depth image
- **Depth Resolution**: Minimum distinguishable depth difference
- **Range**: Working distance of depth sensor
- **Frame Rate**: Images per second

**Simulation Approach:**
- Render scene from depth camera viewpoint
- Extract depth buffer information
- Convert to distance measurements
- Apply sensor-specific characteristics

### Depth Data Processing

**Common Processing Steps:**
- **Noise reduction**: Filter out measurement outliers
- **Hole filling**: Interpolate missing depth values
- **Edge preservation**: Maintain sharp boundaries
- **Temporal filtering**: Smooth depth over time

**Applications:**
- **Object detection**: Identify objects by depth discontinuities
- **Surface reconstruction**: Build 3D models from depth maps
- **Navigation**: Use depth for obstacle avoidance
- **Grasping**: Determine appropriate gripper configurations

## IMU (Inertial Measurement Unit) Simulation

### IMU Components

IMUs combine multiple sensors:

**Accelerometers:**
- Measure linear acceleration in three axes
- Detect gravity direction and changes
- Respond to movement and vibrations

**Gyroscopes:**
- Measure angular velocity
- Track orientation changes
- Detect rotational motion

**Magnetometers (optional):**
- Measure magnetic field strength
- Provide compass direction
- Aid in orientation estimation

### Simulating Inertial Data

**Physics-Based Generation:**
- Track simulated robot's linear and angular acceleration
- Apply real physics calculations
- Add realistic sensor noise
- Account for sensor biases and drift

**Data Characteristics:**
- **Sampling Rate**: Typically 100-1000 Hz
- **Resolution**: Minimum detectable change
- **Noise Floor**: Baseline measurement uncertainty
- **Temperature Effects**: Sensor behavior changes with temperature

### Orientation Estimation

**Sensor Fusion:**
- Combine accelerometer (gravity reference)
- Integrate gyroscope (angular velocity → orientation)
- Use magnetometer (magnetic north reference)
- Apply Kalman filters or complementary filters

**Common Algorithms:**
- **Madgwick Filter**: Efficient orientation estimation
- **Mahony Filter**: Complementary filter variant
- **Extended Kalman Filter**: Optimal state estimation

## Using Simulated Sensors for AI Tasks

### Data Generation for Training

**Large-Scale Dataset Creation:**
- Generate thousands of labeled examples
- Cover edge cases and rare scenarios
- Vary environmental conditions
- Create balanced datasets

**Data Augmentation:**
- **Sensor noise**: Vary noise levels
- **Environmental conditions**: Different lighting, weather
- **Sensor placement**: Multiple sensor positions
- **Temporal variations**: Different times of day

### Training AI Systems

**Supervised Learning:**
- Object detection from sensor data
- Semantic segmentation of scenes
- Classification of objects or actions
- Regression tasks (distance estimation, etc.)

**Reinforcement Learning:**
- Reward functions based on sensor feedback
- Policy learning from sensor inputs
- Safe exploration in simulation
- Transfer to real-world deployment

### Validation and Testing

**Algorithm Testing:**
- Compare algorithm performance across conditions
- Test robustness to sensor failures
- Evaluate computational requirements
- Measure accuracy and precision

**System Integration:**
- Test complete perception pipelines
- Validate multi-sensor fusion
- Verify real-time performance
- Ensure safety and reliability

## Downstream AI Task Examples

### Navigation

**Simulated Sensor Use:**
- Process LiDAR point clouds for obstacle detection
- Use depth cameras for local navigation
- Combine IMU data for localization
- Generate occupancy maps from sensor fusion

### Object Manipulation

**Grasp Planning:**
- Depth cameras provide object geometry
- Calculate stable grasp configurations
- Simulate gripper-object interaction
- Validate grasp success in simulation

### Human-Robot Interaction

**People Detection:**
- Use depth cameras for person segmentation
- Track human movement patterns
- Predict human intentions from movement
- Maintain safe distances using sensor data

### Semantic Understanding

**Scene Classification:**
- Process sensor data to identify environments
- Recognize objects and their properties
- Understand spatial relationships
- Build world models from sensor streams

## Sensor Simulation Best Practices

### Model Accuracy

- **Match real specifications**: Use actual sensor parameters
- **Calibrate against reality**: Compare simulated to real sensor data
- **Include imperfections**: Model sensor noise, blind spots, limitations
- **Update physics models**: Keep simulation current with hardware changes

### Performance Optimization

- **Efficient ray casting**: Use spatial data structures for ray queries
- **Selective simulation**: Only simulate sensors that are "active"
- **Level of detail**: Use simpler models for distant sensors
- **Caching**: Cache static environmental data

### Validation Methodology

- **Ground truth comparison**: Use simulated ideal sensors for reference
- **Real-robot validation**: Compare simulated predictions to real performance
- **Parameter sensitivity**: Test how changes affect simulation accuracy
- **Cross-sensor consistency**: Ensure different sensors agree

### Edge Case Coverage

**Commonly Missed Scenarios:**
- Extremely close objects (within minimum range)
- Very distant objects (at maximum range)
- Reflective or transparent surfaces
- Dynamic objects moving at different speeds
- Sensor occlusions by the robot itself
- Multiple reflections and multipath effects

## Practical Sensor Simulation Implementation

### LiDAR Sensor Simulation in Unity
```csharp
using UnityEngine;
using System.Collections.Generic;
using Unity.Robotics.ROSTCPConnector;
using System.Linq;

public class LidarSimulation : MonoBehaviour
{
    [Header("LiDAR Configuration")]
    [SerializeField] private int horizontalRays = 360;
    [SerializeField] private int verticalRays = 16;
    [SerializeField] private float minRange = 0.1f;
    [SerializeField] private float maxRange = 30.0f;
    [SerializeField] private float fovHorizontal = 360.0f;
    [SerializeField] private float fovVertical = 20.0f;
    [SerializeField] private float updateRate = 10.0f; // Hz
    [SerializeField] private LayerMask detectionLayers = -1;

    [Header("Noise Parameters")]
    [SerializeField] private float noiseStdDev = 0.01f;
    [SerializeField] private float intensityVariation = 0.1f;

    private float updateInterval;
    private float lastUpdateTime;
    private RosConnection ros;
    private string lidarTopic = "/laser_scan";

    private List<float> ranges;
    private List<float> intensities;

    void Start()
    {
        ros = RosConnection.GetOrCreateInstance();
        updateInterval = 1.0f / updateRate;

        int totalRays = horizontalRays * verticalRays;
        ranges = new List<float>(new float[totalRays]);
        intensities = new List<float>(new float[totalRays]);
    }

    void Update()
    {
        if (Time.time - lastUpdateTime >= updateInterval)
        {
            SimulateLidarScan();
            lastUpdateTime = Time.time;
        }
    }

    private void SimulateLidarScan()
    {
        float angleIncrementH = fovHorizontal * Mathf.Deg2Rad / horizontalRays;
        float angleIncrementV = fovVertical * Mathf.Deg2Rad / verticalRays;

        int rayIndex = 0;

        for (int v = 0; v < verticalRays; v++)
        {
            float verticalAngle = (v - verticalRays / 2) * angleIncrementV;

            for (int h = 0; h < horizontalRays; h++)
            {
                float horizontalAngle = h * angleIncrementH;

                // Calculate ray direction
                Vector3 rayDirection = new Vector3(
                    Mathf.Cos(verticalAngle) * Mathf.Cos(horizontalAngle),
                    Mathf.Sin(horizontalAngle),
                    Mathf.Sin(verticalAngle) * Mathf.Cos(horizontalAngle)
                );

                rayDirection = transform.TransformDirection(rayDirection);

                // Perform raycast
                if (Physics.Raycast(transform.position, rayDirection, out RaycastHit hit, maxRange, detectionLayers))
                {
                    float distance = hit.distance;

                    // Add noise to measurement
                    float noisyDistance = distance + RandomGaussian(noiseStdDev);

                    // Clamp to valid range
                    noisyDistance = Mathf.Clamp(noisyDistance, minRange, maxRange);

                    ranges[rayIndex] = noisyDistance;

                    // Calculate intensity based on surface properties
                    float intensity = CalculateIntensity(hit);
                    intensities[rayIndex] = intensity;
                }
                else
                {
                    ranges[rayIndex] = float.PositiveInfinity; // Out of range
                    intensities[rayIndex] = 0.0f;
                }

                rayIndex++;
            }
        }

        // Publish scan to ROS
        PublishLidarScan();
    }

    private float CalculateIntensity(RaycastHit hit)
    {
        // Simple intensity calculation based on surface normal and material
        float baseIntensity = 1.0f;

        // Add variation based on surface properties
        float materialFactor = GetMaterialIntensity(hit.collider.material);
        float normalFactor = Mathf.Abs(Vector3.Dot(hit.normal, -hit.point.normalized));

        float intensity = baseIntensity * materialFactor * normalFactor;
        intensity += Random.Range(-intensityVariation, intensityVariation);

        return Mathf.Clamp01(intensity);
    }

    private float GetMaterialIntensity(PhysicMaterial material)
    {
        // Return different intensity values based on material properties
        if (material == null) return 0.5f;

        // This could be extended to use actual material properties
        return 0.5f + material.friction * 0.3f;
    }

    private float RandomGaussian(float stdDev)
    {
        // Box-Muller transform for Gaussian noise
        float u1 = 1.0f - Random.value; // uniform(0,1] random doubles
        float u2 = 1.0f - Random.value;
        float randStdNormal = Mathf.Sqrt(-2.0f * Mathf.Log(u1)) *
                           Mathf.Sin(2.0f * Mathf.PI * u2); // random normal(0,1)
        return stdDev * randStdNormal; // random normal(mean,stdDev^2)
    }

    private void PublishLidarScan()
    {
        // Create and populate LaserScan message
        var scanMsg = new sensor_msgs.LaserScan();

        scanMsg.header = new std_msgs.Header { stamp = new TimeStamp(ros.Clock.Now) };
        scanMsg.angle_min = -(fovHorizontal / 2) * Mathf.Deg2Rad;
        scanMsg.angle_max = (fovHorizontal / 2) * Mathf.Deg2Rad;
        scanMsg.angle_increment = (fovHorizontal * Mathf.Deg2Rad) / horizontalRays;
        scanMsg.time_increment = 0; // No time increment between rays
        scanMsg.scan_time = updateInterval;
        scanMsg.range_min = minRange;
        scanMsg.range_max = maxRange;

        // Convert ranges to ROS format
        scanMsg.ranges = ranges.Select(r => (float)r).ToArray();
        scanMsg.intensities = intensities.Select(i => (float)i).ToArray();

        ros.Publish(lidarTopic, scanMsg);
    }
}
```

### Depth Camera Simulation
```csharp
using UnityEngine;
using Unity.Robotics.ROSTCPConnector;
using System.Collections;

public class DepthCameraSimulation : MonoBehaviour
{
    [Header("Camera Configuration")]
    [SerializeField] private Camera depthCamera;
    [SerializeField] private int imageWidth = 640;
    [SerializeField] private int imageHeight = 480;
    [SerializeField] private float updateRate = 30.0f; // Hz
    [SerializeField] private string depthTopic = "/camera/depth/image_raw";

    [Header("Depth Parameters")]
    [SerializeField] private float minDepth = 0.1f;
    [SerializeField] private float maxDepth = 10.0f;
    [SerializeField] private float noiseStdDev = 0.02f;

    private RenderTexture depthTexture;
    private Texture2D depthTexture2D;
    private RosConnection ros;
    private float updateInterval;
    private float lastUpdateTime;

    void Start()
    {
        ros = RosConnection.GetOrCreateInstance();
        updateInterval = 1.0f / updateRate;

        // Create render texture for depth
        depthTexture = new RenderTexture(imageWidth, imageHeight, 24, RenderTextureFormat.Depth);
        depthCamera.targetTexture = depthTexture;

        depthTexture2D = new Texture2D(imageWidth, imageHeight, TextureFormat.RFloat, false);
    }

    void Update()
    {
        if (Time.time - lastUpdateTime >= updateInterval)
        {
            SimulateDepthImage();
            lastUpdateTime = Time.time;
        }
    }

    private void SimulateDepthImage()
    {
        // Render the depth camera
        depthCamera.Render();

        // Read depth buffer
        RenderTexture.active = depthTexture;

        // Create temporary texture to read depth data
        Texture2D tempDepth = new Texture2D(imageWidth, imageHeight, TextureFormat.RGB24, false);
        tempDepth.ReadPixels(new Rect(0, 0, imageWidth, imageHeight), 0, 0);
        tempDepth.Apply();

        // Process depth data
        Color[] pixels = tempDepth.GetPixels();
        byte[] depthData = new byte[imageWidth * imageHeight * sizeof(float)];

        for (int i = 0; i < pixels.Length; i++)
        {
            // Extract depth from color (this is a simplified approach)
            // In a real implementation, you'd use a custom shader to output linear depth
            float rawDepth = pixels[i].r; // Assuming red channel contains depth

            // Convert to linear depth
            float linearDepth = ConvertRawDepthToLinear(rawDepth);

            // Add noise
            linearDepth += RandomGaussian(noiseStdDev);

            // Clamp to valid range
            linearDepth = Mathf.Clamp(linearDepth, minDepth, maxDepth);

            // Convert to bytes
            byte[] floatBytes = System.BitConverter.GetBytes(linearDepth);
            System.Buffer.BlockCopy(floatBytes, 0, depthData, i * sizeof(float), sizeof(float));
        }

        // Create and publish ROS message
        var depthMsg = new sensor_msgs.Image();
        depthMsg.header = new std_msgs.Header { stamp = new TimeStamp(ros.Clock.Now) };
        depthMsg.height = (uint)imageHeight;
        depthMsg.width = (uint)imageWidth;
        depthMsg.encoding = "32FC1"; // 32-bit float, single channel
        depthMsg.is_bigendian = 0;
        depthMsg.step = (uint)(imageWidth * sizeof(float));
        depthMsg.data = depthData;

        ros.Publish(depthTopic, depthMsg);

        // Clean up temporary texture
        DestroyImmediate(tempDepth);
    }

    private float ConvertRawDepthToLinear(float rawDepth)
    {
        // Convert from non-linear depth buffer to linear depth
        // This formula depends on your camera's projection matrix
        float near = depthCamera.nearClipPlane;
        float far = depthCamera.farClipPlane;

        // For perspective projection
        float linearDepth = (2.0f * near) / (far + near - rawDepth * (far - near));

        return linearDepth;
    }

    private float RandomGaussian(float stdDev)
    {
        float u1 = 1.0f - Random.value;
        float u2 = 1.0f - Random.value;
        float randStdNormal = Mathf.Sqrt(-2.0f * Mathf.Log(u1)) *
                           Mathf.Sin(2.0f * Mathf.PI * u2);
        return stdDev * randStdNormal;
    }
}
```

### IMU Simulation
```csharp
using UnityEngine;
using Unity.Robotics.ROSTCPConnector;

public class IMUSimulation : MonoBehaviour
{
    [Header("IMU Configuration")]
    [SerializeField] private float updateRate = 100.0f; // Hz
    [SerializeField] private string imuTopic = "/imu/data";

    [Header("Noise Parameters")]
    [SerializeField] private float accelNoise = 0.01f;
    [SerializeField] private float gyroNoise = 0.01f;
    [SerializeField] private float magNoise = 0.01f;

    [Header("Bias Parameters")]
    [SerializeField] private float accelBias = 0.001f;
    [SerializeField] private float gyroBias = 0.001f;

    private RosConnection ros;
    private float updateInterval;
    private float lastUpdateTime;
    private Rigidbody attachedRigidbody;

    // IMU state variables
    private Vector3 lastAngularVelocity;
    private Vector3 lastLinearAcceleration;

    void Start()
    {
        ros = RosConnection.GetOrCreateInstance();
        updateInterval = 1.0f / updateRate;

        // Try to get attached rigidbody for physics-based simulation
        attachedRigidbody = GetComponent<Rigidbody>();
    }

    void Update()
    {
        if (Time.time - lastUpdateTime >= updateInterval)
        {
            SimulateIMU();
            lastUpdateTime = Time.time;
        }
    }

    private void SimulateIMU()
    {
        // Get current state from physics
        Vector3 currentAngularVelocity = Vector3.zero;
        Vector3 currentLinearAcceleration = Vector3.zero;

        if (attachedRigidbody != null)
        {
            currentAngularVelocity = attachedRigidbody.angularVelocity;

            // Calculate linear acceleration from change in velocity
            Vector3 currentVelocity = attachedRigidbody.velocity;
            currentLinearAcceleration = (currentVelocity - lastLinearAcceleration) / Time.fixedDeltaTime;
            lastLinearAcceleration = currentVelocity;
        }
        else
        {
            // Fallback: use transform-based estimation
            currentAngularVelocity = EstimateAngularVelocity();
            currentLinearAcceleration = EstimateLinearAcceleration();
        }

        // Apply noise and bias
        Vector3 noisyAccel = AddNoiseAndBias(currentLinearAcceleration, accelNoise, accelBias);
        Vector3 noisyGyro = AddNoiseAndBias(currentAngularVelocity, gyroNoise, gyroBias);

        // Magnetic field (approximate Earth's magnetic field)
        Vector3 magneticField = new Vector3(0.22f, 0.0f, 0.45f); // Approximate values in Tesla
        magneticField = AddNoiseAndBias(magneticField, magNoise, 0f);

        // Create IMU message
        var imuMsg = new sensor_msgs.Imu();
        imuMsg.header = new std_msgs.Header { stamp = new TimeStamp(ros.Clock.Now) };

        // Convert to ROS coordinate system (Unity to ROS)
        imuMsg.angular_velocity.x = noisyGyro.x;
        imuMsg.angular_velocity.y = -noisyGyro.z; // Swap Y and Z, negate Z
        imuMsg.angular_velocity.z = noisyGyro.y;

        imuMsg.linear_acceleration.x = noisyAccel.x;
        imuMsg.linear_acceleration.y = -noisyAccel.z; // Swap Y and Z, negate Z
        imuMsg.linear_acceleration.z = noisyAccel.y;

        // Set orientation (integrated from gyroscope)
        // In a real implementation, you'd integrate gyroscope readings
        // Here we'll just use the transform rotation
        Quaternion unityRot = transform.rotation;
        Quaternion rosRot = ConvertUnityToROS(unityRot);

        imuMsg.orientation.x = rosRot.x;
        imuMsg.orientation.y = rosRot.y;
        imuMsg.orientation.z = rosRot.z;
        imuMsg.orientation.w = rosRot.w;

        // Set covariance matrices (diagonal - no correlation assumed)
        for (int i = 0; i < 9; i++)
        {
            imuMsg.angular_velocity_covariance[i] = i % 4 == 0 ? gyroNoise * gyroNoise : 0.0f;
            imuMsg.linear_acceleration_covariance[i] = i % 4 == 0 ? accelNoise * accelNoise : 0.0f;
            imuMsg.orientation_covariance[i] = i % 4 == 0 ? 0.01f : 0.0f; // Unknown orientation initially
        }

        ros.Publish(imuTopic, imuMsg);
    }

    private Vector3 AddNoiseAndBias(Vector3 original, float noiseStdDev, float bias)
    {
        Vector3 noise = new Vector3(
            RandomGaussian(noiseStdDev),
            RandomGaussian(noiseStdDev),
            RandomGaussian(noiseStdDev)
        );

        Vector3 biasVec = original.normalized * bias;

        return original + noise + biasVec;
    }

    private Vector3 EstimateAngularVelocity()
    {
        // Estimate angular velocity from rotation change
        static Quaternion lastRotation = Quaternion.identity;
        static float lastTime = 0f;

        if (lastTime == 0f)
        {
            lastRotation = transform.rotation;
            lastTime = Time.time;
            return Vector3.zero;
        }

        float deltaTime = Time.time - lastTime;
        if (deltaTime <= 0) return Vector3.zero;

        Quaternion deltaRotation = transform.rotation * Quaternion.Inverse(lastRotation);
        Vector3 angularVelocity = (2.0f * new Vector3(deltaRotation.x, deltaRotation.y, deltaRotation.z)) / deltaTime;

        lastRotation = transform.rotation;
        lastTime = Time.time;

        return angularVelocity;
    }

    private Vector3 EstimateLinearAcceleration()
    {
        // Estimate linear acceleration from velocity change
        static Vector3 lastVelocity = Vector3.zero;
        static float lastTime = 0f;

        if (lastTime == 0f)
        {
            lastVelocity = transform.position;
            lastTime = Time.time;
            return Vector3.zero;
        }

        float deltaTime = Time.time - lastTime;
        if (deltaTime <= 0) return Vector3.zero;

        Vector3 currentVelocity = (transform.position - lastVelocity) / deltaTime;
        Vector3 acceleration = (currentVelocity - lastLinearAcceleration) / deltaTime;

        lastVelocity = transform.position;
        lastTime = Time.time;

        return acceleration;
    }

    private float RandomGaussian(float stdDev)
    {
        float u1 = 1.0f - Random.value;
        float u2 = 1.0f - Random.value;
        float randStdNormal = Mathf.Sqrt(-2.0f * Mathf.Log(u1)) *
                           Mathf.Sin(2.0f * Mathf.PI * u2);
        return stdDev * randStdNormal;
    }

    private Quaternion ConvertUnityToROS(Quaternion unityQuat)
    {
        // Unity uses left-handed coordinate system, ROS uses right-handed
        // Convert: x->x, y->-z, z->y, w->w
        return new Quaternion(
            unityQuat.x,
            -unityQuat.z,
            unityQuat.y,
            unityQuat.w
        );
    }
}
```

## Multi-Sensor Fusion and Perception Pipeline

### Sensor Fusion Component
```csharp
using UnityEngine;
using System.Collections.Generic;
using Unity.Robotics.ROSTCPConnector;
using System.Threading.Tasks;

public class SensorFusion : MonoBehaviour
{
    [Header("Sensor Topics")]
    [SerializeField] private string lidarTopic = "/laser_scan";
    [SerializeField] private string depthTopic = "/camera/depth/image_raw";
    [SerializeField] private string imuTopic = "/imu/data";

    [Header("Fusion Parameters")]
    [SerializeField] private float fusionUpdateRate = 30.0f;
    [SerializeField] private string fusedTopic = "/sensor_fusion/output";

    private RosConnection ros;
    private float updateInterval;
    private float lastUpdateTime;

    // Sensor data storage
    private sensor_msgs.LaserScan latestLidarData;
    private sensor_msgs.Image latestDepthData;
    private sensor_msgs.Imu latestImuData;

    // Fusion results
    private Vector3 estimatedPosition;
    private Quaternion estimatedOrientation;
    private Vector3 estimatedVelocity;

    private bool lidarUpdated = false;
    private bool depthUpdated = false;
    private bool imuUpdated = false;

    void Start()
    {
        ros = RosConnection.GetOrCreateInstance();
        updateInterval = 1.0f / fusionUpdateRate;

        // Subscribe to sensor topics
        ros.Subscribe<sensor_msgs.LaserScan>(lidarTopic, OnLidarReceived);
        ros.Subscribe<sensor_msgs.Image>(depthTopic, OnDepthReceived);
        ros.Subscribe<sensor_msgs.Imu>(imuTopic, OnImuReceived);
    }

    void Update()
    {
        if (Time.time - lastUpdateTime >= updateInterval)
        {
            if (lidarUpdated || depthUpdated || imuUpdated)
            {
                PerformSensorFusion();
                PublishFusedData();

                // Reset update flags
                lidarUpdated = false;
                depthUpdated = false;
                imuUpdated = false;
            }

            lastUpdateTime = Time.time;
        }
    }

    private void OnLidarReceived(sensor_msgs.LaserScan msg)
    {
        latestLidarData = msg;
        lidarUpdated = true;
    }

    private void OnDepthReceived(sensor_msgs.Image msg)
    {
        latestDepthData = msg;
        depthUpdated = true;
    }

    private void OnImuReceived(sensor_msgs.Imu msg)
    {
        latestImuData = msg;
        imuUpdated = true;
    }

    private void PerformSensorFusion()
    {
        // Simple sensor fusion algorithm
        // In practice, you'd use more sophisticated methods like Kalman filters

        if (latestImuData != null)
        {
            // Update orientation from IMU
            estimatedOrientation = new Quaternion(
                (float)latestImuData.orientation.x,
                (float)latestImuData.orientation.y,
                (float)latestImuData.orientation.z,
                (float)latestImuData.orientation.w
            );

            // Integrate angular velocity to get position change
            Vector3 angularVel = new Vector3(
                (float)latestImuData.angular_velocity.x,
                (float)latestImuData.angular_velocity.y,
                (float)latestImuData.angular_velocity.z
            );

            // Update position based on IMU data (simplified)
            Vector3 imuDisplacement = angularVel * updateInterval;
            estimatedPosition += imuDisplacement;

            // Integrate linear acceleration to get velocity
            Vector3 linearAccel = new Vector3(
                (float)latestImuData.linear_acceleration.x,
                (float)latestImuData.linear_acceleration.y,
                (float)latestImuData.linear_acceleration.z
            );

            estimatedVelocity += linearAccel * updateInterval;
        }

        // Incorporate LiDAR data for obstacle detection
        if (latestLidarData != null)
        {
            ProcessLidarObstacles();
        }

        // Incorporate depth data for 3D understanding
        if (latestDepthData != null)
        {
            ProcessDepthData();
        }
    }

    private void ProcessLidarObstacles()
    {
        // Simple obstacle detection from LiDAR data
        List<Vector3> obstaclePositions = new List<Vector3>();

        for (int i = 0; i < latestLidarData.ranges.Length; i++)
        {
            float range = (float)latestLidarData.ranges[i];
            if (!float.IsPositiveInfinity(range) && range < 2.0f) // Within 2m
            {
                float angle = latestLidarData.angle_min + i * latestLidarData.angle_increment;

                Vector3 obstaclePos = new Vector3(
                    range * Mathf.Cos(angle),
                    0,
                    range * Mathf.Sin(angle)
                );

                obstaclePositions.Add(obstaclePos);
            }
        }

        // Store obstacle information for navigation
        // In a real system, this would be used for path planning
    }

    private void ProcessDepthData()
    {
        // Process depth image for 3D scene understanding
        // Convert depth image to point cloud
        if (latestDepthData.encoding == "32FC1")
        {
            // Extract depth values from image data
            int width = (int)latestDepthData.width;
            int height = (int)latestDepthData.height;

            // This is a simplified approach - in practice, you'd decode the image data
            // and convert to 3D points using camera intrinsics
        }
    }

    private void PublishFusedData()
    {
        // Create fused sensor output message
        var fusedMsg = new geometry_msgs.PoseWithCovarianceStamped();
        fusedMsg.header = new std_msgs.Header { stamp = new TimeStamp(ros.Clock.Now) };

        // Set position
        fusedMsg.pose.pose.position.x = estimatedPosition.x;
        fusedMsg.pose.pose.y = estimatedPosition.y;
        fusedMsg.pose.pose.z = estimatedPosition.z;

        // Set orientation
        fusedMsg.pose.pose.orientation.x = estimatedOrientation.x;
        fusedMsg.pose.pose.y = estimatedOrientation.y;
        fusedMsg.pose.pose.z = estimatedOrientation.z;
        fusedMsg.pose.pose.w = estimatedOrientation.w;

        // Set covariance (simplified)
        for (int i = 0; i < 36; i++)
        {
            fusedMsg.pose.covariance[i] = i % 7 == 0 ? 0.1f : 0.0f; // Diagonal elements
        }

        ros.Publish(fusedTopic, fusedMsg);
    }
}
```

## AI Perception Training with Simulated Sensors

### Synthetic Training Data Generator
```python
#!/usr/bin/env python3
"""
Synthetic Training Data Generator for Sensor-Based AI
"""
import numpy as np
import open3d as o3d
from scipy.spatial.transform import Rotation as R
import json
import os
from pathlib import Path

class SyntheticDataGenerator:
    def __init__(self, output_dir="synthetic_data"):
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(exist_ok=True)

        # Sensor configurations
        self.lidar_config = {
            'horizontal_rays': 360,
            'vertical_rays': 16,
            'min_range': 0.1,
            'max_range': 50.0,
            'fov_horizontal': 360.0,
            'fov_vertical': 20.0,
            'noise_std': 0.01
        }

        self.depth_config = {
            'width': 640,
            'height': 480,
            'fov': 60.0,  # degrees
            'min_depth': 0.1,
            'max_depth': 10.0,
            'noise_std': 0.02
        }

        self.objects = self.load_scene_objects()

    def load_scene_objects(self):
        """Load 3D models for scene generation"""
        # In a real implementation, this would load various 3D models
        # For this example, we'll use simple geometric shapes
        objects = [
            {'type': 'box', 'size': [1.0, 1.0, 1.0], 'position': [2.0, 0.0, 0.0]},
            {'type': 'sphere', 'radius': 0.5, 'position': [-1.5, 0.0, 1.0]},
            {'type': 'cylinder', 'radius': 0.3, 'height': 1.0, 'position': [0.0, 0.0, -2.0]}
        ]
        return objects

    def generate_scene(self, scene_id):
        """Generate a random scene with objects"""
        scene = {
            'scene_id': scene_id,
            'objects': [],
            'environment': {
                'size': [10.0, 5.0, 10.0],  # x, y, z bounds
                'floor_height': 0.0
            }
        }

        # Add random objects to scene
        num_objects = np.random.randint(3, 8)
        for _ in range(num_objects):
            obj_type = np.random.choice(['box', 'sphere', 'cylinder'])
            position = [
                np.random.uniform(-4.0, 4.0),
                0.0,  # Ground level
                np.random.uniform(-4.0, 4.0)
            ]

            if obj_type == 'box':
                size = [np.random.uniform(0.3, 1.5) for _ in range(3)]
                obj = {'type': obj_type, 'size': size, 'position': position}
            elif obj_type == 'sphere':
                radius = np.random.uniform(0.2, 0.8)
                obj = {'type': obj_type, 'radius': radius, 'position': position}
            else:  # cylinder
                radius = np.random.uniform(0.2, 0.6)
                height = np.random.uniform(0.5, 1.5)
                obj = {'type': obj_type, 'radius': radius, 'height': height, 'position': position}

            scene['objects'].append(obj)

        return scene

    def simulate_lidar_scan(self, scene, sensor_pose):
        """Simulate LiDAR scan for given scene and sensor position"""
        horizontal_rays = self.lidar_config['horizontal_rays']
        vertical_rays = self.lidar_config['vertical_rays']
        fov_h = np.radians(self.lidar_config['fov_horizontal'])
        fov_v = np.radians(self.lidar_config['fov_vertical'])

        # Initialize scan arrays
        ranges = np.full((vertical_rays, horizontal_rays), np.inf)
        intensities = np.zeros((vertical_rays, horizontal_rays))

        # Generate ray directions
        for v_idx in range(vertical_rays):
            for h_idx in range(horizontal_rays):
                # Calculate ray angles
                h_angle = (h_idx / horizontal_rays) * fov_h - fov_h/2
                v_angle = ((v_idx - vertical_rays/2) / vertical_rays) * fov_v

                # Ray direction in sensor frame
                ray_dir = np.array([
                    np.cos(v_angle) * np.cos(h_angle),
                    np.sin(h_angle),
                    np.sin(v_angle) * np.cos(h_angle)
                ])

                # Transform to world frame
                world_ray_dir = self.transform_vector(ray_dir, sensor_pose)

                # Find closest intersection
                min_dist = np.inf
                for obj in scene['objects']:
                    dist = self.ray_object_intersection(
                        sensor_pose[:3], world_ray_dir, obj
                    )
                    if dist > 0 and dist < min_dist:
                        min_dist = dist

                # Add noise
                if min_dist < np.inf:
                    noise = np.random.normal(0, self.lidar_config['noise_std'])
                    ranges[v_idx, h_idx] = min_dist + noise
                    intensities[v_idx, h_idx] = self.calculate_intensity(min_dist)

        return ranges.flatten(), intensities.flatten()

    def ray_object_intersection(self, ray_origin, ray_dir, obj):
        """Calculate intersection distance for ray with object"""
        obj_pos = np.array(obj['position'])
        ray_to_obj = obj_pos - ray_origin

        if obj['type'] == 'sphere':
            radius = obj['radius']
            # Sphere-ray intersection
            a = np.dot(ray_dir, ray_dir)
            b = 2 * np.dot(ray_to_obj, ray_dir)
            c = np.dot(ray_to_obj, ray_to_obj) - radius * radius

            discriminant = b * b - 4 * a * c
            if discriminant < 0:
                return -1  # No intersection

            sqrt_discriminant = np.sqrt(discriminant)
            t1 = (-b - sqrt_discriminant) / (2 * a)
            t2 = (-b + sqrt_discriminant) / (2 * a)

            if t1 > 0:
                return t1
            elif t2 > 0:
                return t2
            else:
                return -1  # Intersection behind ray origin

        elif obj['type'] == 'box':
            # Axis-aligned bounding box intersection
            box_min = obj_pos - np.array(obj['size']) / 2
            box_max = obj_pos + np.array(obj['size']) / 2

            t_min = (box_min - ray_origin) / ray_dir
            t_max = (box_max - ray_origin) / ray_dir

            t_near = np.maximum.reduce([t_min, t_max])
            t_far = np.minimum.reduce([t_min, t_max])

            if np.any(t_near > t_far) or np.any(t_far < 0):
                return -1  # No intersection

            return np.max(t_near)

        else:  # cylinder
            # Simplified cylinder intersection (infinite along Y-axis)
            radius = obj['radius']
            dx = ray_origin[0] - obj_pos[0]
            dz = ray_origin[2] - obj_pos[2]

            a = ray_dir[0]**2 + ray_dir[2]**2
            b = 2 * (dx * ray_dir[0] + dz * ray_dir[2])
            c = dx**2 + dz**2 - radius**2

            discriminant = b * b - 4 * a * c
            if discriminant < 0:
                return -1

            sqrt_discriminant = np.sqrt(discriminant)
            t1 = (-b - sqrt_discriminant) / (2 * a)
            t2 = (-b + sqrt_discriminant) / (2 * a)

            # Check if intersection is within cylinder height
            if t1 > 0:
                y_intersect = ray_origin[1] + t1 * ray_dir[1]
                if abs(y_intersect - obj_pos[1]) <= obj['height']/2:
                    return t1
            if t2 > 0:
                y_intersect = ray_origin[1] + t2 * ray_dir[1]
                if abs(y_intersect - obj_pos[1]) <= obj['height']/2:
                    return t2

            return -1

    def calculate_intensity(self, distance):
        """Calculate LiDAR intensity based on distance and surface properties"""
        # Simplified intensity calculation
        base_intensity = 1.0 / (1 + 0.1 * distance + 0.01 * distance**2)
        surface_variation = np.random.uniform(0.8, 1.2)
        return base_intensity * surface_variation

    def simulate_depth_image(self, scene, sensor_pose):
        """Simulate depth image for given scene"""
        width = self.depth_config['width']
        height = self.depth_config['height']
        fov = np.radians(self.depth_config['fov'])

        depth_image = np.full((height, width), np.inf)

        # Generate pixel coordinates and directions
        for v in range(height):
            for h in range(width):
                # Convert pixel to normalized coordinates (-1 to 1)
                x_norm = (h / width - 0.5) * 2
                y_norm = (v / height - 0.5) * 2

                # Calculate ray direction in camera frame
                focal_length = 1.0 / np.tan(fov / 2)
                ray_dir_cam = np.array([x_norm, y_norm, -focal_length])
                ray_dir_cam = ray_dir_cam / np.linalg.norm(ray_dir_cam)

                # Transform to world frame
                world_ray_dir = self.transform_vector(ray_dir_cam, sensor_pose)

                # Find closest intersection
                min_dist = np.inf
                for obj in scene['objects']:
                    dist = self.ray_object_intersection(
                        sensor_pose[:3], world_ray_dir, obj
                    )
                    if dist > 0 and dist < min_dist:
                        min_dist = dist

                # Add noise and clamp
                if min_dist < np.inf:
                    noise = np.random.normal(0, self.depth_config['noise_std'])
                    depth_val = min_dist + noise
                    depth_val = np.clip(depth_val,
                                      self.depth_config['min_depth'],
                                      self.depth_config['max_depth'])
                    depth_image[v, h] = depth_val

        return depth_image

    def transform_vector(self, vector, pose):
        """Transform vector by pose (position + quaternion)"""
        pos = pose[:3]
        quat = pose[3:]

        # Convert quaternion to rotation matrix
        r = R.from_quat(quat)
        rotated_vec = r.apply(vector)

        return rotated_vec

    def generate_training_sample(self, sample_id):
        """Generate a complete training sample with all sensor data"""
        # Generate random scene
        scene = self.generate_scene(sample_id)

        # Generate random sensor poses
        lidar_pose = self.generate_random_pose()
        depth_pose = self.generate_random_pose()

        # Simulate sensor data
        lidar_ranges, lidar_intensities = self.simulate_lidar_scan(scene, lidar_pose)
        depth_image = self.simulate_depth_image(scene, depth_pose)

        # Generate ground truth labels
        labels = self.generate_ground_truth_labels(scene)

        # Save sample
        sample_dir = self.output_dir / f"sample_{sample_id:06d}"
        sample_dir.mkdir(exist_ok=True)

        # Save sensor data
        np.save(sample_dir / "lidar_ranges.npy", lidar_ranges)
        np.save(sample_dir / "lidar_intensities.npy", lidar_intensities)
        np.save(sample_dir / "depth_image.npy", depth_image)

        # Save poses
        np.save(sample_dir / "lidar_pose.npy", lidar_pose)
        np.save(sample_dir / "depth_pose.npy", depth_pose)

        # Save labels
        with open(sample_dir / "labels.json", 'w') as f:
            json.dump(labels, f, indent=2)

        # Save scene description
        with open(sample_dir / "scene.json", 'w') as f:
            json.dump(scene, f, indent=2)

        return sample_dir

    def generate_random_pose(self):
        """Generate a random 3D pose (position + quaternion)"""
        position = np.array([
            np.random.uniform(-5, 5),   # x
            np.random.uniform(0, 2),    # y (height)
            np.random.uniform(-5, 5)    # z
        ])

        # Random rotation as quaternion
        rotation = R.random()
        quaternion = rotation.as_quat()  # [x, y, z, w]

        return np.concatenate([position, quaternion])

    def generate_ground_truth_labels(self, scene):
        """Generate ground truth labels for the scene"""
        labels = {
            'object_count': len(scene['objects']),
            'object_types': [obj['type'] for obj in scene['objects']],
            'object_positions': [obj['position'] for obj in scene['objects']],
            'distances_to_objects': [],  # Will be calculated based on sensor position
            'free_space': []  # Free space regions
        }

        return labels

    def generate_dataset(self, num_samples=1000):
        """Generate complete synthetic dataset"""
        print(f"Generating {num_samples} synthetic training samples...")

        sample_dirs = []
        for i in range(num_samples):
            if i % 100 == 0:
                print(f"Generated {i}/{num_samples} samples...")

            sample_dir = self.generate_training_sample(i)
            sample_dirs.append(str(sample_dir))

        # Create dataset manifest
        manifest = {
            'dataset_name': 'Synthetic Sensor Dataset',
            'description': 'Synthetic training data for sensor-based AI perception',
            'num_samples': num_samples,
            'sensor_configurations': {
                'lidar': self.lidar_config,
                'depth_camera': self.depth_config
            },
            'sample_directories': sample_dirs,
            'generation_date': str(np.datetime64('now'))
        }

        with open(self.output_dir / "dataset_manifest.json", 'w') as f:
            json.dump(manifest, f, indent=2)

        print(f"Dataset generation complete! Saved to {self.output_dir}")
        return self.output_dir

# Example usage
if __name__ == "__main__":
    generator = SyntheticDataGenerator("training_data")
    dataset_path = generator.generate_dataset(num_samples=100)
    print(f"Dataset created at: {dataset_path}")
```

## Perception Algorithm Testing Framework

### Perception Pipeline Tester
```python
#!/usr/bin/env python3
"""
Perception Pipeline Testing Framework
"""
import numpy as np
import matplotlib.pyplot as plt
from sklearn.metrics import accuracy_score, precision_recall_fscore_support
import json
import os
from pathlib import Path

class PerceptionTester:
    def __init__(self, dataset_path):
        self.dataset_path = Path(dataset_path)
        self.results = {
            'accuracy': [],
            'precision': [],
            'recall': [],
            'f1_score': [],
            'processing_times': [],
            'robustness_scores': []
        }

    def load_sample(self, sample_id):
        """Load a sample from the dataset"""
        sample_dir = self.dataset_path / f"sample_{sample_id:06d}"

        # Load sensor data
        lidar_ranges = np.load(sample_dir / "lidar_ranges.npy")
        lidar_intensities = np.load(sample_dir / "lidar_intensities.npy")
        depth_image = np.load(sample_dir / "depth_image.npy")

        # Load ground truth
        with open(sample_dir / "labels.json", 'r') as f:
            labels = json.load(f)

        return {
            'lidar_ranges': lidar_ranges,
            'lidar_intensities': lidar_intensities,
            'depth_image': depth_image,
            'ground_truth': labels
        }

    def test_object_detection(self, sample_data, detection_algorithm):
        """Test object detection algorithm on sample data"""
        # Run detection algorithm
        start_time = time.time()
        detections = detection_algorithm(
            sample_data['lidar_ranges'],
            sample_data['lidar_intensities'],
            sample_data['depth_image']
        )
        processing_time = time.time() - start_time

        # Compare with ground truth
        gt_positions = np.array(sample_data['ground_truth']['object_positions'])
        gt_types = sample_data['ground_truth']['object_types']

        # Calculate metrics
        accuracy = self.calculate_detection_accuracy(detections, gt_positions)
        precision, recall, f1, _ = self.calculate_precision_recall(
            detections, gt_positions
        )

        # Store results
        self.results['accuracy'].append(accuracy)
        self.results['precision'].append(precision)
        self.results['recall'].append(recall)
        self.results['f1_score'].append(f1)
        self.results['processing_times'].append(processing_time)

        return {
            'accuracy': accuracy,
            'precision': precision,
            'recall': recall,
            'f1_score': f1,
            'processing_time': processing_time
        }

    def calculate_detection_accuracy(self, detections, gt_positions):
        """Calculate detection accuracy"""
        if len(detections) == 0 or len(gt_positions) == 0:
            return 0.0

        # Match detections to ground truth positions
        matched = 0
        tolerance = 0.5  # 50cm tolerance

        for det_pos in detections:
            for gt_pos in gt_positions:
                if np.linalg.norm(det_pos - gt_pos) < tolerance:
                    matched += 1
                    break

        return matched / max(len(detections), len(gt_positions))

    def calculate_precision_recall(self, detections, gt_positions):
        """Calculate precision and recall"""
        if len(detections) == 0 or len(gt_positions) == 0:
            return 0.0, 0.0, 0.0

        # Simple matching for precision/recall calculation
        true_positives = 0
        false_positives = 0
        false_negatives = 0

        tolerance = 0.5

        # Count true positives and false negatives
        matched_gt = set()
        for det_pos in detections:
            found_match = False
            for i, gt_pos in enumerate(gt_positions):
                if i not in matched_gt and np.linalg.norm(det_pos - gt_pos) < tolerance:
                    true_positives += 1
                    matched_gt.add(i)
                    found_match = True
                    break
            if not found_match:
                false_positives += 1

        false_negatives = len(gt_positions) - len(matched_gt)

        precision = true_positives / (true_positives + false_positives) if (true_positives + false_positives) > 0 else 0
        recall = true_positives / (true_positives + false_negatives) if (true_positives + false_negatives) > 0 else 0
        f1 = 2 * (precision * recall) / (precision + recall) if (precision + recall) > 0 else 0

        return precision, recall, f1, (true_positives, false_positives, false_negatives)

    def test_robustness(self, sample_data, perception_algorithm, noise_levels=[0.01, 0.05, 0.1]):
        """Test algorithm robustness under different noise levels"""
        baseline_result = perception_algorithm(
            sample_data['lidar_ranges'],
            sample_data['lidar_intensities'],
            sample_data['depth_image']
        )

        robustness_scores = []
        for noise_level in noise_levels:
            # Add noise to sensor data
            noisy_lidar = self.add_noise_to_lidar(sample_data['lidar_ranges'], noise_level)
            noisy_depth = self.add_noise_to_depth(sample_data['depth_image'], noise_level)

            # Run algorithm with noisy data
            noisy_result = perception_algorithm(
                noisy_lidar,
                sample_data['lidar_intensities'],  # Assume intensities are less affected
                noisy_depth
            )

            # Compare results
            similarity = self.compare_results(baseline_result, noisy_result)
            robustness_scores.append(similarity)

        avg_robustness = np.mean(robustness_scores)
        self.results['robustness_scores'].append(avg_robustness)

        return avg_robustness, robustness_scores

    def add_noise_to_lidar(self, ranges, noise_std):
        """Add Gaussian noise to LiDAR ranges"""
        noise = np.random.normal(0, noise_std, size=ranges.shape)
        noisy_ranges = ranges + noise

        # Clamp to valid range
        noisy_ranges = np.clip(noisy_ranges, 0.1, 50.0)
        return noisy_ranges

    def add_noise_to_depth(self, depth_image, noise_std):
        """Add Gaussian noise to depth image"""
        noise = np.random.normal(0, noise_std, size=depth_image.shape)
        noisy_depth = depth_image + noise

        # Clamp to valid range
        noisy_depth = np.clip(noisy_depth, 0.1, 10.0)
        return noisy_depth

    def compare_results(self, result1, result2):
        """Compare two sets of perception results"""
        # Simple comparison based on detected object positions
        if len(result1) == 0 and len(result2) == 0:
            return 1.0  # Both detected nothing
        if len(result1) == 0 or len(result2) == 0:
            return 0.0  # One detected nothing

        # Calculate average distance between corresponding detections
        distances = []
        for pos1 in result1:
            min_dist = float('inf')
            for pos2 in result2:
                dist = np.linalg.norm(pos1 - pos2)
                min_dist = min(min_dist, dist)
            distances.append(min_dist)

        avg_distance = np.mean(distances)
        # Convert distance to similarity score (higher is better)
        similarity = 1.0 / (1.0 + avg_distance)  # Higher distance = lower similarity
        return similarity

    def run_comprehensive_test(self, perception_algorithms, num_samples=100):
        """Run comprehensive tests on multiple algorithms"""
        print(f"Running comprehensive tests on {num_samples} samples...")

        algorithm_results = {}

        for alg_name, alg_func in perception_algorithms.items():
            print(f"\nTesting algorithm: {alg_name}")

            # Reset results for this algorithm
            self.results = {
                'accuracy': [],
                'precision': [],
                'recall': [],
                'f1_score': [],
                'processing_times': [],
                'robustness_scores': []
            }

            for i in range(num_samples):
                if i % 20 == 0:
                    print(f"  Sample {i}/{num_samples}")

                try:
                    sample_data = self.load_sample(i)

                    # Test basic performance
                    perf_result = self.test_object_detection(sample_data, alg_func)

                    # Test robustness
                    robustness, _ = self.test_robustness(sample_data, alg_func)

                except Exception as e:
                    print(f"    Error testing sample {i}: {e}")
                    continue

            # Calculate aggregate statistics
            alg_stats = {
                'mean_accuracy': np.mean(self.results['accuracy']),
                'std_accuracy': np.std(self.results['accuracy']),
                'mean_precision': np.mean(self.results['precision']),
                'std_precision': np.std(self.results['precision']),
                'mean_recall': np.mean(self.results['recall']),
                'std_recall': np.std(self.results['recall']),
                'mean_f1': np.mean(self.results['f1_score']),
                'std_f1': np.std(self.results['f1_score']),
                'mean_processing_time': np.mean(self.results['processing_times']),
                'std_processing_time': np.std(self.results['processing_times']),
                'mean_robustness': np.mean(self.results['robustness_scores']),
                'std_robustness': np.std(self.results['robustness_scores'])
            }

            algorithm_results[alg_name] = alg_stats
            print(f"  Completed. Mean accuracy: {alg_stats['mean_accuracy']:.3f}")

        return algorithm_results

    def generate_test_report(self, algorithm_results, output_path="test_report.pdf"):
        """Generate comprehensive test report"""
        fig, axes = plt.subplots(2, 2, figsize=(15, 12))

        algorithms = list(algorithm_results.keys())
        accuracies = [algorithm_results[alg]['mean_accuracy'] for alg in algorithms]
        precisions = [algorithm_results[alg]['mean_precision'] for alg in algorithms]
        recalls = [algorithm_results[alg]['mean_recall'] for alg in algorithms]
        f1_scores = [algorithm_results[alg]['mean_f1'] for alg in algorithms]

        # Accuracy bar chart
        axes[0, 0].bar(algorithms, accuracies)
        axes[0, 0].set_title('Mean Accuracy by Algorithm')
        axes[0, 0].set_ylabel('Accuracy')
        axes[0, 0].tick_params(axis='x', rotation=45)

        # Precision vs Recall scatter
        axes[0, 1].scatter(precisions, recalls)
        for i, alg in enumerate(algorithms):
            axes[0, 1].annotate(alg, (precisions[i], recalls[i]))
        axes[0, 1].set_xlabel('Precision')
        axes[0, 1].set_ylabel('Recall')
        axes[0, 1].set_title('Precision vs Recall')
        axes[0, 1].grid(True)

        # F1 Score comparison
        axes[1, 0].bar(algorithms, f1_scores)
        axes[1, 0].set_title('Mean F1 Score by Algorithm')
        axes[1, 0].set_ylabel('F1 Score')
        axes[1, 0].tick_params(axis='x', rotation=45)

        # Processing time comparison
        processing_times = [algorithm_results[alg]['mean_processing_time'] for alg in algorithms]
        axes[1, 1].bar(algorithms, processing_times)
        axes[1, 1].set_title('Mean Processing Time by Algorithm')
        axes[1, 1].set_ylabel('Time (seconds)')
        axes[1, 1].tick_params(axis='x', rotation=45)

        plt.tight_layout()
        plt.savefig(output_path)
        plt.close()

        # Save detailed results
        with open(output_path.replace('.pdf', '_details.json'), 'w') as f:
            json.dump(algorithm_results, f, indent=2)

        print(f"Test report saved to {output_path}")

# Example usage
def simple_object_detector(lidar_ranges, lidar_intensities, depth_image):
    """Simple example object detector"""
    # This is a placeholder - implement actual detection logic
    # For now, return some dummy detections
    num_points = len(lidar_ranges)
    step = num_points // 10  # Look at every 10th point

    detections = []
    for i in range(0, num_points, step):
        if lidar_ranges[i] < 5.0 and lidar_ranges[i] > 0.1:  # Valid range
            # Convert index to approximate 3D position
            angle = (i % 360) * (2 * np.pi / 360)  # Assuming 360 horizontal rays
            x = lidar_ranges[i] * np.cos(angle)
            z = lidar_ranges[i] * np.sin(angle)
            y = 0  # Ground level approximation

            detections.append(np.array([x, y, z]))

    return np.array(detections)

if __name__ == "__main__":
    import time  # Add this import

    tester = PerceptionTester("training_data")

    # Define algorithms to test
    algorithms = {
        'simple_detector': simple_object_detector
        # Add more algorithms here
    }

    # Run tests
    results = tester.run_comprehensive_test(algorithms, num_samples=50)

    # Generate report
    tester.generate_test_report(results)
```

## Practical Exercises

### Exercise 1: LiDAR-Based Obstacle Detection
Implement a LiDAR-based obstacle detection system:
- Create a LiDAR simulator with realistic noise characteristics
- Implement clustering algorithm to group LiDAR points into objects
- Test with various obstacle types and sizes
- Evaluate detection accuracy and false positive rate

### Exercise 2: Depth Camera SLAM
Build a SLAM system using depth camera data:
- Implement visual odometry using depth images
- Create occupancy grid map from depth data
- Plan navigation paths using the generated map
- Test in various indoor environments

### Exercise 3: Multi-Sensor Fusion
Develop a sensor fusion system combining:
- LiDAR for precise distance measurements
- Depth camera for rich 3D information
- IMU for orientation and motion tracking
- Implement Extended Kalman Filter for state estimation

### Exercise 4: AI Training with Synthetic Data
Create a complete pipeline for:
- Generating synthetic sensor data with various environments
- Training a perception model on synthetic data
- Validating on real-world data
- Measuring sim-to-real transfer performance

## Performance Optimization Techniques

### Efficient LiDAR Processing
```cpp
// C++ example for efficient LiDAR point cloud processing
#include <pcl/point_cloud.h>
#include <pcl/point_types.h>
#include <pcl/octree/octree_search.h>
#include <vector>

class EfficientLidarProcessor {
private:
    pcl::octree::OctreePointCloudSearch<pcl::PointXYZ> octree_;
    double resolution_;

public:
    EfficientLidarProcessor(double resolution) : resolution_(resolution), octree_(resolution) {}

    void processPointCloud(const pcl::PointCloud<pcl::PointXYZ>::Ptr& cloud) {
        // Build octree for efficient nearest neighbor searches
        octree_.setInputCloud(cloud);
        octree_.addPointsFromInputCloud();

        // Process points in batches for better cache performance
        std::vector<int> indices;
        std::vector<float> distances;

        for (size_t i = 0; i < cloud->size(); i += 10) {  // Process every 10th point
            if (octree_.nearestKSearch(cloud->points[i], 5, indices, distances) > 0) {
                // Process neighborhood
                processNeighborhood(cloud, indices, distances);
            }
        }
    }

    void processNeighborhood(const pcl::PointCloud<pcl::PointXYZ>::Ptr& cloud,
                           const std::vector<int>& indices,
                           const std::vector<float>& distances) {
        // Efficient neighborhood processing
        // Calculate local surface properties, normals, etc.
    }
};
```

### Real-Time Depth Processing
```python
import numpy as np
import cv2
from numba import jit

@jit(nopython=True)
def fast_depth_processing(depth_map, min_depth=0.1, max_depth=10.0):
    """
    Fast depth map processing using Numba JIT compilation
    """
    height, width = depth_map.shape
    processed = np.zeros_like(depth_map)

    for y in range(height):
        for x in range(width):
            depth_val = depth_map[y, x]
            if min_depth <= depth_val <= max_depth:
                processed[y, x] = depth_val
            else:
                processed[y, x] = 0.0  # Invalid depth

    return processed

def smooth_depth_map(depth_map, kernel_size=5):
    """
    Apply smoothing to depth map while preserving edges
    """
    # Bilateral filter preserves edges while smoothing
    smoothed = cv2.bilateralFilter(
        (depth_map * 1000).astype(np.uint16),  # Convert to uint16 for OpenCV
        d=kernel_size,
        sigmaColor=50,
        sigmaSpace=50
    ).astype(np.float32) / 1000.0

    return smoothed
```

## Checkpoint Assessment

**To complete this chapter, you should be able to:**
✅ Implement realistic LiDAR, depth camera, and IMU simulators
✅ Create multi-sensor fusion algorithms
✅ Generate synthetic training data for AI perception systems
✅ Test and validate perception algorithms with simulated data
✅ Optimize sensor processing for real-time performance
✅ Evaluate sim-to-real transfer capabilities

**Portfolio Project:** Build a complete sensor simulation and perception pipeline that includes:
- Realistic simulation of at least 3 sensor types
- Multi-sensor fusion for improved perception
- Synthetic data generation for AI training
- Performance evaluation and validation framework
- Real-time processing optimization

## Summary

Sensor simulation enables safe and efficient development of AI perception systems by providing:

1. **Realistic Training Data**: Vast amounts of labeled data for machine learning
2. **Safe Testing**: Validation without risk to physical hardware
3. **Edge Case Coverage**: Simulation of rare but critical scenarios
4. **Cost Reduction**: Elimination of expensive physical testing
5. **Performance Optimization**: Iterative improvement without hardware constraints

The key to effective sensor simulation is maintaining fidelity to real sensor characteristics while providing the flexibility to generate diverse, challenging scenarios that thoroughly test AI perception capabilities.

**Next**: You've completed Module 2 on Digital Twins! You now have the knowledge to create comprehensive simulation environments that bridge the gap between AI algorithms and physical robots.
