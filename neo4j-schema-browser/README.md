# Neo4j Schema Browser

A modern React-based web application for visualizing and exploring Neo4j database schemas in both 2D and 3D interactive formats.

## Features

### 🌐 Dual Visualization Modes
- **2D Network View**: Interactive network diagram using vis.js with node type filtering
- **3D Sphere View**: Rotating 3D visualization using Three.js with orbit controls and auto-rotate

### 🎨 User Interface
- **Dark/Light Theme**: Toggle between optimized color schemes
- **Interactive Dialogs**: Click nodes and relationships to view detailed properties
- **Node Filtering**: Checkbox-based filtering by node types in 2D view
- **Responsive Design**: Works on desktop and mobile devices

### 🔧 Configuration & Management
- **Connection Management**: Configure Neo4j server URI, username, and password
- **Schema Refresh**: Real-time schema updates from the database
- **Connection Status**: Live connection monitoring with visual indicators
- **Auto-startup Scripts**: Automated server management

### 📊 Data Visualization
- **Node Types**: Visual representation of all database labels
- **Relationships**: Interactive edges showing connection types
- **Properties**: Detailed property information for nodes and relationships
- **Schema Connections**: Visual mapping of how different node types connect

## Prerequisites

### Software Requirements
- **Node.js** (v14 or higher)
- **npm** (v6 or higher)
- **Neo4j Database** (v4.0 or higher)

### Neo4j Setup
Ensure your Neo4j database is running and accessible:

```bash
# If using Homebrew (macOS)
brew services start neo4j

# Or start manually
neo4j start
```

Default connection settings:
- **URI**: `bolt://localhost:7687`
- **Username**: `neo4j`
- **Password**: `password123` (update in app settings)

## Quick Start

### 1. Clone and Install
```bash
git clone <repository-url>
cd neo4j-schema-browser
npm install
```

### 2. Start the Application
```bash
# Automated startup (recommended)
./start-app.sh

# Or manual startup
npm start
```

### 3. Access the Application
Open your browser and navigate to: **http://localhost:3000**

## Project Structure

```
neo4j-schema-browser/
├── public/                     # Static assets
├── src/
│   ├── components/            # React components
│   │   ├── SchemaVisualization2D.tsx    # 2D network view
│   │   ├── SchemaVisualization3D.tsx    # 3D sphere view
│   │   └── ConnectionConfig.tsx         # Connection settings
│   ├── contexts/              # React context providers
│   │   ├── ThemeContext.tsx            # Theme management
│   │   └── Neo4jContext.tsx            # Database connection
│   ├── services/              # Business logic
│   │   └── neo4jService.ts             # Neo4j database interactions
│   ├── App.tsx               # Main application component
│   ├── App.css              # Application styles
│   └── index.tsx            # Application entry point
├── start-app.sh             # Automated startup script
├── START-HERE.md           # Quick start guide
└── README.md              # This file
```

## Configuration

### Neo4j Connection
Update connection settings through the application UI:

1. Click the **⚙️ Connection** button in the navigation bar
2. Enter your Neo4j server details:
   - **URI**: Your Neo4j server address (e.g., `bolt://localhost:7687`)
   - **Username**: Database username
   - **Password**: Database password
3. Click **Test Connection** to verify
4. Save the configuration

### Environment Variables
You can also set default connection parameters:

```bash
export NEO4J_URI="bolt://localhost:7687"
export NEO4J_USERNAME="neo4j"
export NEO4J_PASSWORD="your-password"
```

## Usage Guide

### Navigation
- **2D View**: Interactive network diagram with pan, zoom, and node selection
- **3D View**: 3D sphere visualization with orbit controls
- **Theme Toggle**: Switch between dark and light modes
- **Refresh Schema**: Update visualization with latest database schema
- **Connection Settings**: Configure database connection parameters

### 2D View Features
- **Node Filtering**: Use checkboxes to show/hide specific node types
- **Interactive Selection**: Click nodes and edges to view properties
- **Network Physics**: Automatic layout with customizable physics simulation
- **Zoom & Pan**: Navigate large schemas with mouse controls

### 3D View Features
- **Auto-Rotate**: Toggle automatic rotation with checkbox
- **Orbit Controls**: Mouse-based camera controls (rotate, zoom, pan)
- **Interactive Spheres**: Click spheres to view node information
- **Dynamic Lighting**: Optimized lighting for both themes

## API Reference

### Neo4j Service
The application uses Cypher queries to retrieve schema information:

```typescript
// Get all node labels
CALL db.labels() YIELD label RETURN label

// Get all relationship types
CALL db.relationshipTypes() YIELD relationshipType RETURN relationshipType

// Get schema connections
MATCH (n)-[r]->(m)
RETURN DISTINCT labels(n)[0] as from_label, type(r) as relationship, labels(m)[0] as to_label
```

### Component APIs

#### SchemaVisualization2D
```typescript
interface Props {
  schemaData: SchemaData;
}
```

#### SchemaVisualization3D
```typescript
interface Props {
  schemaData: SchemaData;
}
```

#### ConnectionConfig
```typescript
interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: Neo4jConfig) => void;
}
```

## Development

### Available Scripts

```bash
# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test

# Eject from Create React App (irreversible)
npm run eject
```

### Development Workflow

1. **Start the development server**:
   ```bash
   npm start
   ```

2. **Make changes** to the source code
   - Components auto-reload on save
   - TypeScript compilation happens in real-time

3. **Test changes** in the browser at `http://localhost:3000`

4. **Build for production**:
   ```bash
   npm run build
   ```

### Adding New Features

#### Adding a New Visualization Mode
1. Create a new component in `src/components/`
2. Add routing in `App.tsx`
3. Update navigation menu
4. Implement schema data consumption

#### Extending Neo4j Integration
1. Update `neo4jService.ts` with new queries
2. Extend `SchemaData` interface if needed
3. Update components to handle new data

## Dependencies

### Core Dependencies
- **React** (^18.2.0): UI framework
- **TypeScript** (^4.9.5): Type safety
- **React Router DOM** (^6.8.1): Client-side routing

### Visualization Libraries
- **vis-network** (^9.1.6): 2D network visualization
- **vis-data** (^7.1.4): Data management for vis.js
- **three** (^0.149.0): 3D graphics library
- **@react-three/fiber** (^8.11.1): React renderer for Three.js
- **@react-three/drei** (^9.56.24): Three.js utilities

### Database Integration
- **neo4j-driver** (^5.28.1): Official Neo4j JavaScript driver

## Troubleshooting

### Common Issues

#### "DataSet is not defined" Error
- **Cause**: vis-data import issue
- **Solution**: Restart the development server
```bash
npm start
```

#### "Pool is closed" Error
- **Cause**: Neo4j connection pool closed
- **Solution**: Restart Neo4j service
```bash
brew services restart neo4j
# or
neo4j restart
```

#### Connection Refused
- **Cause**: Neo4j not running or wrong URI
- **Solution**: 
  1. Verify Neo4j is running: `neo4j status`
  2. Check connection settings in the app
  3. Ensure URI format: `bolt://localhost:7687`

#### Empty Visualization
- **Cause**: No data in database or connection issue
- **Solution**:
  1. Add sample data to Neo4j
  2. Click "Refresh Schema" button
  3. Check browser console for errors

### Performance Optimization

#### Large Schemas
- Use node filtering in 2D view to reduce complexity
- Consider pagination for databases with 100+ node types
- Adjust physics settings for better performance

#### Memory Usage
- Close unused browser tabs
- Restart the application if performance degrades
- Monitor browser developer tools for memory leaks

## Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make changes and test thoroughly
4. Commit with descriptive messages
5. Push and create a pull request

### Code Style
- Use TypeScript for all new code
- Follow React hooks patterns
- Add JSDoc comments for complex functions
- Maintain consistent indentation (2 spaces)

### Testing
- Test on multiple browsers (Chrome, Firefox, Safari)
- Verify both 2D and 3D visualizations work
- Test with different Neo4j database schemas
- Ensure responsive design works on mobile

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

### Getting Help
- Check the troubleshooting section above
- Review browser console for error messages
- Ensure Neo4j database is accessible

### Reporting Issues
When reporting issues, please include:
- Browser version and operating system
- Neo4j version and configuration
- Console error messages
- Steps to reproduce the issue

### Feature Requests
We welcome feature requests! Please consider:
- Use cases and benefits
- Implementation complexity
- Compatibility with existing features

---

## Quick Reference

### Default Configuration
```
Neo4j URI: bolt://localhost:7687
Username: neo4j  
Password: password123
Port: 3000 (React app)
```

### Key Commands
```bash
./start-app.sh          # Start everything
npm start               # Development server only  
npm run build          # Production build
brew services start neo4j  # Start Neo4j (macOS)
```

### Navigation
- **2D View**: `/2d` or click "2D View" button
- **3D View**: `/3d` or click "3D View" button
- **Settings**: Click ⚙️ Connection button
- **Theme**: Click 🌙/🌞 toggle button
- **Refresh**: Click 🔄 Refresh Schema button

---

*Built with ❤️ using React, TypeScript, and Neo4j*