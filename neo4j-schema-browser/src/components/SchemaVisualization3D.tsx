import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { SchemaData } from '../services/neo4jService';
import { useTheme } from '../contexts/ThemeContext';
import * as THREE from 'three';

interface Props {
  schemaData: SchemaData;
}

interface NodeInfo {
  label: string;
  properties: string[];
  type: 'node';
}

interface RelationshipInfo {
  type: string;
  properties: string[];
  from: string;
  to: string;
  relationshipType: 'relationship';
}

const Node3D: React.FC<{
  position: [number, number, number];
  label: string;
  selected: boolean;
  onClick: () => void;
  theme: any;
}> = ({ position, label, selected, onClick, theme }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
    }
  });

  return (
    <group position={position} onClick={onClick}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial color={selected ? theme.nodeSelected : theme.node} />
      </mesh>
      <Text
        position={[0, -0.8, 0]}
        fontSize={0.3}
        color={theme.text}
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
};

const Connection3D: React.FC<{
  start: [number, number, number];
  end: [number, number, number];
  label: string;
  onClick: () => void;
  theme: any;
}> = ({ start, end, label, onClick, theme }) => {
  const midpoint: [number, number, number] = [
    (start[0] + end[0]) / 2,
    (start[1] + end[1]) / 2,
    (start[2] + end[2]) / 2
  ];

  return (
    <group>
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            array={new Float32Array([...start, ...end])}
            itemSize={3}
            args={[new Float32Array([...start, ...end]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color={theme.relationship} />
      </line>
      <Text
        position={midpoint}
        fontSize={0.2}
        color={theme.primary}
        anchorX="center"
        anchorY="middle"
        onClick={onClick}
      >
        {label}
      </Text>
    </group>
  );
};

const AutoRotateWrapper: React.FC<{ autoRotate: boolean; children: React.ReactNode }> = ({ autoRotate, children }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame(() => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += 0.005;
    }
  });
  
  return <group ref={groupRef}>{children}</group>;
};

const SchemaVisualization3D: React.FC<Props> = ({ schemaData }) => {
  const { theme } = useTheme();
  const [selectedNodes, setSelectedNodes] = useState<Set<string>>(new Set());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<NodeInfo | RelationshipInfo | null>(null);
  const [autoRotate, setAutoRotate] = useState(false);

  const handleNodeToggle = (nodeLabel: string) => {
    const newSelected = new Set(selectedNodes);
    if (newSelected.has(nodeLabel)) {
      newSelected.delete(nodeLabel);
    } else {
      newSelected.add(nodeLabel);
    }
    setSelectedNodes(newSelected);
  };

  const selectedNodesList = Array.from(selectedNodes);
  const nodePositions: { [key: string]: [number, number, number] } = {};

  selectedNodesList.forEach((node, index) => {
    const angle = (index / selectedNodesList.length) * Math.PI * 2;
    const radius = 3;
    nodePositions[node] = [
      Math.cos(angle) * radius,
      0,
      Math.sin(angle) * radius
    ];
  });

  const filteredConnections = schemaData.connections.filter(
    conn => selectedNodes.has(conn.from) && selectedNodes.has(conn.to)
  );

  const handleNodeClick = (nodeLabel: string) => {
    const node = schemaData.nodes.find(n => n.label === nodeLabel);
    if (node) {
      setSelectedItem({
        label: node.label,
        properties: node.properties,
        type: 'node'
      });
      setDialogOpen(true);
    }
  };

  const handleRelationshipClick = (connection: any) => {
    const relationship = schemaData.relationships.find(r => r.type === connection.relationship);
    if (relationship) {
      setSelectedItem({
        type: relationship.type,
        properties: relationship.properties,
        from: connection.from,
        to: connection.to,
        relationshipType: 'relationship'
      });
      setDialogOpen(true);
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex' }}>
      <div style={{ 
        width: '250px', 
        padding: '20px', 
        borderRight: `1px solid ${theme.border}`, 
        overflowY: 'auto',
        backgroundColor: theme.surface
      }}>
        <h3>Node Types</h3>
        {schemaData.nodes.map(node => (
          <div key={node.label} style={{ marginBottom: '10px' }}>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={selectedNodes.has(node.label)}
                onChange={() => handleNodeToggle(node.label)}
                style={{ marginRight: '8px' }}
              />
              {node.label}
            </label>
          </div>
        ))}
        
        <hr style={{ margin: '20px 0', borderColor: theme.border }} />
        
        <h3>Controls</h3>
        <div style={{ marginBottom: '10px' }}>
          <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={autoRotate}
              onChange={(e) => setAutoRotate(e.target.checked)}
              style={{ marginRight: '8px' }}
            />
            Auto Rotate
          </label>
        </div>
      </div>
      
      <div style={{ flex: 1, backgroundColor: theme.background }}>
        <Canvas camera={{ position: [0, 5, 8], fov: 60 }}>
          <ambientLight intensity={0.6} />
          <pointLight position={[10, 10, 10]} />
          <OrbitControls enablePan={true} enableZoom={true} enableRotate={!autoRotate} />
          
          <group rotation={[0, autoRotate ? 0 : 0, 0]}>
            <AutoRotateWrapper autoRotate={autoRotate}>
              {selectedNodesList.map(nodeLabel => (
                <Node3D
                  key={nodeLabel}
                  position={nodePositions[nodeLabel]}
                  label={nodeLabel}
                  selected={selectedNodes.has(nodeLabel)}
                  onClick={() => handleNodeClick(nodeLabel)}
                  theme={theme}
                />
              ))}
              
              {filteredConnections.map((connection, index) => (
                <Connection3D
                  key={`${connection.from}-${connection.relationship}-${connection.to}`}
                  start={nodePositions[connection.from]}
                  end={nodePositions[connection.to]}
                  label={connection.relationship}
                  onClick={() => handleRelationshipClick(connection)}
                  theme={theme}
                />
              ))}
            </AutoRotateWrapper>
          </group>
        </Canvas>
      </div>

      {dialogOpen && selectedItem && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: theme.surface,
            color: theme.text,
            padding: '20px',
            borderRadius: '8px',
            maxWidth: '500px',
            width: '90%',
            border: `1px solid ${theme.border}`
          }}>
            <h3>
              {selectedItem.type === 'node' 
                ? `Node: ${(selectedItem as NodeInfo).label}` 
                : `Relationship: ${(selectedItem as RelationshipInfo).type}`
              }
            </h3>
            
            {selectedItem.type === 'node' ? (
              <div>
                <h4>Properties:</h4>
                <ul>
                  {selectedItem.properties.map(prop => (
                    <li key={prop}>{prop}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div>
                <p><strong>From:</strong> {(selectedItem as RelationshipInfo).from}</p>
                <p><strong>To:</strong> {(selectedItem as RelationshipInfo).to}</p>
                <h4>Properties:</h4>
                <ul>
                  {selectedItem.properties.map(prop => (
                    <li key={prop}>{prop}</li>
                  ))}
                </ul>
              </div>
            )}
            
            <button 
              onClick={() => setDialogOpen(false)}
              style={{
                marginTop: '15px',
                padding: '8px 16px',
                backgroundColor: theme.primary,
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchemaVisualization3D;