// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  docsSidebar: [
    {
      type: 'category',
      label: 'Part 1: The Robotic Nervous System',
      collapsible: true,
      collapsed: false,
      items: [
        'module1/index',
        {
          type: 'category',
          label: 'Chapter 1: Introduction to ROS 2 Architecture',
          collapsible: true, // Make chapters collapsible like reference
          collapsed: true,
          items: [
            'module1/Chapter-1-Introduction-to-ROS-2-Architecture/intro-ros2-architecture',
          ],
        },
        {
          type: 'category',
          label: 'Chapter 2: Bridging AI Agents to Robots',
          collapsible: true,
          collapsed: true,
          items: [
            'module1/Chapter-2-Bridging-AI-Agents-to-Robots/ai-agent-integration',
          ],
        },
        {
          type: 'category',
          label: 'Chapter 3: Modeling the Humanoid Body with URDF',
          collapsible: true,
          collapsed: true,
          items: [
            'module1/Chapter-3-Modeling-the-Humanoid-Body-with-URDF/humanoid-urdf-modeling',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Part 2: The Digital Twin',
      collapsible: true,
      collapsed: true,
      items: [
        'module2/index',
        {
          type: 'category',
          label: 'Chapter 1: Physics Simulation with Gazebo',
          collapsible: true,
          collapsed: true,
          items: [
            'module2/Chapter-1-Physics-Simulation-with-Gazebo/physics-simulation-gazebo',
          ],
        },
        {
          type: 'category',
          label: 'Chapter 2: High-Fidelity Environments with Unity',
          collapsible: true,
          collapsed: true,
          items: [
            'module2/Chapter-2-High-Fidelity-Environments-with-Unity/high-fidelity-environments-unity',
          ],
        },
        {
          type: 'category',
          label: 'Chapter 3: Sensor Simulation for Perception',
          collapsible: true,
          collapsed: true,
          items: [
            'module2/Chapter-3-Sensor-Simulation-for-Perception/sensor-simulation-perception',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Part 3: The AI-Robot Brain',
      collapsible: true,
      collapsed: true,
      items: [
        'module3/index',
        {
          type: 'category',
          label: 'Chapter 1: Isaac Sim',
          collapsible: true,
          collapsed: true,
          items: [
            'module3/Chapter-1-Isaac-Sim/isaac-sim',
          ],
        },
        {
          type: 'category',
          label: 'Chapter 2: Isaac ROS',
          collapsible: true,
          collapsed: true,
          items: [
            'module3/Chapter-2-Isaac-ROS/isaac-ros',
          ],
        },
        {
          type: 'category',
          label: 'Chapter 3: Nav2 Humanoid',
          collapsible: true,
          collapsed: true,
          items: [
            'module3/Chapter-3-Nav2-Humanoid/nav2-humanoid',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Part 4: Vision-Language-Action (VLA)',
      collapsible: true,
      collapsed: true,
      items: [
        'module4/index',
        {
          type: 'category',
          label: 'Chapter 1: Voice-to-Action with Speech Models',
          items: [
            'module4/Chapter-1-Voice-to-Action/voice-to-action-introduction',
            'module4/Chapter-1-Voice-to-Action/whisper-integration',
            'module4/Chapter-1-Voice-to-Action/speech-to-text-process',
            'module4/Chapter-1-Voice-to-Action/confidence-scoring',
            'module4/Chapter-1-Voice-to-Action/intent-extraction',
            'module4/Chapter-1-Voice-to-Action/ros2-integration',
            'module4/Chapter-1-Voice-to-Action/examples',
          ],
        },
        {
          type: 'category',
          label: 'Chapter 2: Language-Guided Planning with LLMs',
          items: [
            'module4/Chapter-2-LLM-Planning/llm-planning-introduction',
            'module4/Chapter-2-LLM-Planning/task-decomposition',
            'module4/Chapter-2-LLM-Planning/reasoning-processes',
            'module4/Chapter-2-LLM-Planning/nlp-to-actions',
            'module4/Chapter-2-LLM-Planning/safety-constraints',
            'module4/Chapter-2-LLM-Planning/examples',
          ],
        },
        {
          type: 'category',
          label: 'Chapter 3: Capstone - Autonomous Humanoid',
          items: [
            'module4/Chapter-3-Autonomous-Humanoid/capstone-introduction',
            'module4/Chapter-3-Autonomous-Humanoid/vla-control-loop',
            'module4/Chapter-3-Autonomous-Humanoid/practical-examples',
            'module4/Chapter-3-Autonomous-Humanoid/module-integration',
            'module4/Chapter-3-Autonomous-Humanoid/deployment-considerations',
          ],
        },
      ],
    },
  ],
};

module.exports = sidebars;