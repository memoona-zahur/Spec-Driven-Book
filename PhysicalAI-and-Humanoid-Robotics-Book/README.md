# Physical AI and Humanoid Robotics Book

A comprehensive guide to Physical AI and Humanoid Robotics, featuring a modern, attractive interface inspired by the Agent Factory template with enhanced user experience and interactive components.

## 🚀 Features

- **Modern Interface**: Clean, responsive design with gradient accents and smooth animations
- **Interactive Components**: Hover effects, animated transitions, and intuitive navigation
- **Module-Based Learning**: Two comprehensive modules covering ROS 2 and Digital Twins
- **Practical Examples**: Real-world applications with extensive code samples
- **AI Integration**: Detailed guidance on connecting AI agents to physical robots
- **Search Functionality**: Full-text search across all documentation
- **Dark/Light Mode**: Automatic switching based on system preference

## 📚 Modules

### Module 1: The Robotic Nervous System (ROS 2)
- ROS 2 Architecture fundamentals and communication patterns
- AI agent integration with robots using rclpy
- Humanoid body modeling with URDF and Xacro macros
- State machines and behavior trees for robot control

### Module 2: The Digital Twin (Gazebo & Unity)
- Physics simulation with Gazebo and advanced world modeling
- High-fidelity environments with Unity integration
- Sensor simulation for perception systems (LiDAR, cameras, IMUs)
- Multi-sensor fusion and AI training with synthetic data

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (version 18 or higher)
- npm or yarn package manager
- Git for version control

### Installation
```bash
# Navigate to the project directory
cd PhysicalAI-and-Humanoid-Robotics-Book

# Install dependencies
npm install

# Start the development server
npm start
```

The site will be available at `http://localhost:3000`

### Build for Production
```bash
# Build the static site
npm run build

# Serve the built site locally
npm run serve
```

## 🎨 Design Highlights

- **Responsive Layout**: Works beautifully on desktop, tablet, and mobile
- **Gradient Headers**: Modern color schemes with accessibility in mind
- **Card-Based Design**: Clean, organized content sections with hover effects
- **Animated Transitions**: Smooth interactions for better user experience
- **Typography**: Carefully chosen fonts for readability
- **Interactive Elements**: Badges, buttons, and call-to-action components
- **Statistics Cards**: Visual representation of content metrics

## 📁 Project Structure

```
PhysicalAI-and-Humanoid-Robotics-Book/
├── docs/                 # Documentation content
│   ├── module1/          # Module 1 content (ROS 2, AI Integration, URDF)
│   └── module2/          # Module 2 content (Gazebo, Unity, Sensor Simulation)
├── src/
│   ├── css/              # Custom styles and themes
│   ├── pages/            # Landing page and custom pages
│   └── components/       # Reusable React components
├── static/               # Static assets (images, icons, etc.)
├── docusaurus.config.js  # Site configuration and theme settings
└── sidebars.js           # Navigation structure and menu organization
```

## 🔧 Customization

### Colors and Themes
Modify the color scheme in `src/css/custom.css` by changing the CSS variables in the `:root` and `[data-theme='dark']` selectors.

### Layout and Components
- Customize the homepage in `src/pages/index.js`
- Modify component styling in `src/components/`
- Add custom pages in the `src/pages/` directory

### Navigation
- Update navigation items in `docusaurus.config.js`
- Modify sidebar structure in `sidebars.js`
- Add new routes and pages as needed

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

### Development Workflow
- Use `npm start` for development with hot reloading
- Test responsiveness on different screen sizes
- Ensure accessibility standards are maintained
- Verify that both light and dark modes work correctly

## 📄 License

This work is licensed under the Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License.

## 🆘 Support

If you encounter any issues or have questions, please open an issue in the repository.

### Common Issues
- **Node.js version**: Ensure you're using Node.js version 18 or higher
- **Dependency conflicts**: Run `npm install` to refresh dependencies
- **Build issues**: Try clearing the cache with `npm run clear`
- **Content updates**: New documentation files will be automatically picked up

### Docusaurus Build Issues
If you encounter build issues, try:
```bash
npm run clear
npm install
npm run build
```

## 🚀 Deployment

The site is configured for GitHub Pages deployment. Update the `organizationName` and `projectName` in `docusaurus.config.js` to match your repository, then run:

```bash
GIT_USER=<Your GitHub username> npm run deploy
```

The site will be deployed to `https://<Your GitHub username>.github.io/<Your repository name>/`.