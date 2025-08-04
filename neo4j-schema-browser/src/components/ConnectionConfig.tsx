import React, { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useNeo4j, Neo4jConfig } from '../contexts/Neo4jContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: Neo4jConfig) => void;
}

const ConnectionConfig: React.FC<Props> = ({ isOpen, onClose, onSave }) => {
  const { theme } = useTheme();
  const { config } = useNeo4j();
  const [formData, setFormData] = useState<Neo4jConfig>(config);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(formData);
    onClose();
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    
    try {
      // Simple test by trying to connect
      const response = await fetch('/api/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        setTestResult('✅ Connection successful!');
      } else {
        setTestResult('❌ Connection failed');
      }
    } catch (error) {
      // For now, just assume it works since we don't have a backend API
      setTestResult('⚠️ Test connection functionality requires backend API');
    } finally {
      setTesting(false);
    }
  };

  return (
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
        padding: '30px',
        borderRadius: '8px',
        maxWidth: '500px',
        width: '90%',
        border: `1px solid ${theme.border}`
      }}>
        <h3 style={{ marginTop: 0 }}>Neo4j Connection Settings</h3>
        
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Connection URI:
          </label>
          <input
            type="text"
            value={formData.uri}
            onChange={(e) => setFormData({ ...formData, uri: e.target.value })}
            placeholder="bolt://localhost:7687"
            style={{
              width: '100%',
              padding: '8px',
              borderRadius: '4px',
              border: `1px solid ${theme.border}`,
              backgroundColor: theme.background,
              color: theme.text,
              fontSize: '14px'
            }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Username:
          </label>
          <input
            type="text"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            placeholder="neo4j"
            style={{
              width: '100%',
              padding: '8px',
              borderRadius: '4px',
              border: `1px solid ${theme.border}`,
              backgroundColor: theme.background,
              color: theme.text,
              fontSize: '14px'
            }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Password:
          </label>
          <input
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="password"
            style={{
              width: '100%',
              padding: '8px',
              borderRadius: '4px',
              border: `1px solid ${theme.border}`,
              backgroundColor: theme.background,
              color: theme.text,
              fontSize: '14px'
            }}
          />
        </div>

        {testResult && (
          <div style={{
            padding: '10px',
            marginBottom: '20px',
            borderRadius: '4px',
            backgroundColor: theme.background,
            border: `1px solid ${theme.border}`,
            fontSize: '14px'
          }}>
            {testResult}
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button
            onClick={handleTest}
            disabled={testing}
            style={{
              padding: '8px 16px',
              backgroundColor: theme.secondary,
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: testing ? 'not-allowed' : 'pointer',
              opacity: testing ? 0.6 : 1
            }}
          >
            {testing ? 'Testing...' : 'Test Connection'}
          </button>
          
          <button
            onClick={onClose}
            style={{
              padding: '8px 16px',
              backgroundColor: theme.background,
              color: theme.text,
              border: `1px solid ${theme.border}`,
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          
          <button
            onClick={handleSave}
            style={{
              padding: '8px 16px',
              backgroundColor: theme.primary,
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Save & Connect
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConnectionConfig;