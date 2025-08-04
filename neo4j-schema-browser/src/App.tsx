import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { getSchema, SchemaData, createDriver } from './services/neo4jService';
import SchemaVisualization2D from './components/SchemaVisualization2D';
import SchemaVisualization3D from './components/SchemaVisualization3D';
import ConnectionConfig from './components/ConnectionConfig';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { Neo4jProvider, useNeo4j, Neo4jConfig } from './contexts/Neo4jContext';
import './App.css';

function AppContent() {
  const { theme, isDarkMode, toggleDarkMode } = useTheme();
  const { config, updateConfig } = useNeo4j();
  const [schemaData, setSchemaData] = useState<SchemaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadSchema = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }
    setError(null);
    
    try {
      await createDriver(config);
      const data = await getSchema(config);
      setSchemaData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load schema');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [config]);

  useEffect(() => {
    loadSchema();
  }, [loadSchema]);

  const handleConfigSave = (newConfig: Neo4jConfig) => {
    updateConfig(newConfig);
  };

  const handleRefresh = () => {
    loadSchema(false);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Loading Neo4j schema...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ color: 'red' }}>Error: {error}</div>
      </div>
    );
  }

  if (!schemaData) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>No schema data available</div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <nav style={{ 
          background: theme.surface, 
          padding: '10px 20px', 
          borderBottom: `1px solid ${theme.border}`,
          display: 'flex',
          gap: '20px',
          alignItems: 'center'
        }}>
          <h1 style={{ margin: 0, fontSize: '1.5rem', color: theme.text }}>Neo4j Schema Browser</h1>
          <div style={{ 
            fontSize: '0.8rem', 
            color: theme.textSecondary,
            display: 'flex',
            alignItems: 'center',
            gap: '5px'
          }}>
            <span style={{ 
              width: '8px', 
              height: '8px', 
              borderRadius: '50%', 
              backgroundColor: error ? '#ff4444' : '#44ff44',
              display: 'inline-block'
            }}></span>
            {error ? 'Disconnected' : `Connected to ${config.uri}`}
          </div>
          <Link 
            to="/2d" 
            style={{ 
              textDecoration: 'none', 
              padding: '8px 16px', 
              backgroundColor: theme.primary, 
              color: 'white', 
              borderRadius: '4px' 
            }}
          >
            2D View
          </Link>
          <Link 
            to="/3d" 
            style={{ 
              textDecoration: 'none', 
              padding: '8px 16px', 
              backgroundColor: theme.secondary, 
              color: 'white', 
              borderRadius: '4px' 
            }}
          >
            3D View
          </Link>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              style={{
                padding: '8px 16px',
                backgroundColor: theme.background,
                color: theme.text,
                border: `1px solid ${theme.border}`,
                borderRadius: '4px',
                cursor: refreshing ? 'not-allowed' : 'pointer',
                opacity: refreshing ? 0.6 : 1
              }}
            >
              {refreshing ? '🔄 Refreshing...' : '🔄 Refresh Schema'}
            </button>
            
            <button
              onClick={() => setConfigOpen(true)}
              style={{
                padding: '8px 16px',
                backgroundColor: theme.background,
                color: theme.text,
                border: `1px solid ${theme.border}`,
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              ⚙️ Connection
            </button>
            
            <button
              onClick={toggleDarkMode}
              style={{
                padding: '8px 16px',
                backgroundColor: theme.background,
                color: theme.text,
                border: `1px solid ${theme.border}`,
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              {isDarkMode ? '🌞 Light' : '🌙 Dark'}
            </button>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<Navigate to="/2d" replace />} />
          <Route 
            path="/2d" 
            element={<SchemaVisualization2D schemaData={schemaData} />} 
          />
          <Route 
            path="/3d" 
            element={<SchemaVisualization3D schemaData={schemaData} />} 
          />
        </Routes>
        
        <ConnectionConfig
          isOpen={configOpen}
          onClose={() => setConfigOpen(false)}
          onSave={handleConfigSave}
        />
      </div>
    </Router>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Neo4jProvider>
        <AppContent />
      </Neo4jProvider>
    </ThemeProvider>
  );
}

export default App;
