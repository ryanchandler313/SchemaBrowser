import React, { useState, useEffect } from 'react';

function App() {
  const [status, setStatus] = useState('Loading...');
  const [schemaData, setSchemaData] = useState<any>(null);

  useEffect(() => {
    console.log('App useEffect triggered');
    setStatus('App loaded successfully!');
    
    // Test if neo4j module can be imported
    const testNeo4j = async () => {
      try {
        console.log('Testing Neo4j import...');
        const neo4j = await import('neo4j-driver');
        console.log('Neo4j imported successfully:', neo4j);
        
        const driver = neo4j.default.driver('bolt://localhost:7687', neo4j.default.auth.basic('neo4j', 'password123'));
        console.log('Driver created');
        
        const session = driver.session();
        console.log('Session created');
        
        const result = await session.run('RETURN 1 as test');
        console.log('Query executed:', result.records[0].get('test'));
        
        await session.close();
        await driver.close();
        
        setStatus('Neo4j connection successful!');
        setSchemaData({ test: 'success' });
      } catch (error) {
        console.error('Neo4j test failed:', error);
        setStatus(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    };
    
    testNeo4j();
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Neo4j Schema Browser Test</h1>
      <p>Status: {status}</p>
      {schemaData && (
        <pre>{JSON.stringify(schemaData, null, 2)}</pre>
      )}
    </div>
  );
}

export default App;