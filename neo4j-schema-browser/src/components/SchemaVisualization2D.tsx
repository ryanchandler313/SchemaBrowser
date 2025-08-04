import React, { useEffect, useRef, useState } from 'react';
import { Network } from 'vis-network';
import { DataSet } from 'vis-data/esnext';
import { SchemaData } from '../services/neo4jService';
import { useTheme } from '../contexts/ThemeContext';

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

const SchemaVisualization2D: React.FC<Props> = ({ schemaData }) => {
  const { theme } = useTheme();
  const networkRef = useRef<HTMLDivElement>(null);
  const networkInstance = useRef<Network | null>(null);
  const [selectedNodes, setSelectedNodes] = useState<Set<string>>(new Set());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<NodeInfo | RelationshipInfo | null>(null);

  useEffect(() => {
    if (!networkRef.current || !schemaData) return;

    const visNodes = new DataSet(
      schemaData.nodes.map((node, index) => ({
        id: node.label,
        label: node.label,
        color: {
          background: selectedNodes.has(node.label) ? theme.nodeSelected : theme.node,
          border: theme.primary
        },
        shape: 'box',
        font: { size: 14 }
      }))
    );

    const visEdges = new DataSet(
      schemaData.connections
        .filter(conn => selectedNodes.has(conn.from) && selectedNodes.has(conn.to))
        .map((conn, index) => ({
          id: `${conn.from}-${conn.relationship}-${conn.to}`,
          from: conn.from,
          to: conn.to,
          label: conn.relationship,
          arrows: 'to',
          color: theme.relationship
        }))
    );

    const options = {
      layout: {
        hierarchical: {
          enabled: false
        }
      },
      physics: {
        enabled: true,
        stabilization: { iterations: 100 }
      },
      interaction: {
        selectConnectedEdges: false
      }
    };

    networkInstance.current = new Network(networkRef.current, { nodes: visNodes, edges: visEdges }, options);

    networkInstance.current.on('click', (params) => {
      if (params.nodes.length > 0) {
        const nodeId = params.nodes[0];
        const node = schemaData.nodes.find(n => n.label === nodeId);
        if (node) {
          setSelectedItem({
            label: node.label,
            properties: node.properties,
            type: 'node'
          });
          setDialogOpen(true);
        }
      } else if (params.edges.length > 0) {
        const edgeId = params.edges[0];
        const edge = schemaData.connections.find(c => `${c.from}-${c.relationship}-${c.to}` === edgeId);
        const relationship = schemaData.relationships.find(r => r.type === edge?.relationship);
        if (edge && relationship) {
          setSelectedItem({
            type: relationship.type,
            properties: relationship.properties,
            from: edge.from,
            to: edge.to,
            relationshipType: 'relationship'
          });
          setDialogOpen(true);
        }
      }
    });

    return () => {
      if (networkInstance.current) {
        networkInstance.current.destroy();
        networkInstance.current = null;
      }
    };
  }, [schemaData, selectedNodes, theme]);

  const handleNodeToggle = (nodeLabel: string) => {
    const newSelected = new Set(selectedNodes);
    if (newSelected.has(nodeLabel)) {
      newSelected.delete(nodeLabel);
    } else {
      newSelected.add(nodeLabel);
    }
    setSelectedNodes(newSelected);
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
      </div>
      
      <div style={{ flex: 1 }}>
        <div ref={networkRef} style={{ width: '100%', height: '100%' }} />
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

export default SchemaVisualization2D;