const neo4j = require('neo4j-driver');

async function testConnection() {
    console.log('Testing Neo4j connection...');
    
    const driver = neo4j.driver('bolt://localhost:7687', neo4j.auth.basic('neo4j', 'password123'));
    
    try {
        const session = driver.session();
        console.log('Session created successfully');
        
        // Test basic connectivity
        const result = await session.run('RETURN 1 as test');
        console.log('Basic query result:', result.records[0].get('test'));
        
        // Test schema queries
        const labelsResult = await session.run('CALL db.labels() YIELD label RETURN label');
        const labels = labelsResult.records.map(record => record.get('label'));
        console.log('Node labels found:', labels);
        
        const relsResult = await session.run('CALL db.relationshipTypes() YIELD relationshipType RETURN relationshipType');
        const relationshipTypes = relsResult.records.map(record => record.get('relationshipType'));
        console.log('Relationship types found:', relationshipTypes);
        
        // Test schema connections query
        const schemaResult = await session.run(`
            MATCH (n)-[r]->(m)
            RETURN DISTINCT labels(n)[0] as from_label, type(r) as relationship, labels(m)[0] as to_label
        `);
        const connections = schemaResult.records.map(record => ({
            from: record.get('from_label'),
            to: record.get('to_label'),
            relationship: record.get('relationship')
        }));
        console.log('Schema connections found:', connections);
        
        await session.close();
        console.log('✅ Neo4j connection test successful!');
        
    } catch (error) {
        console.error('❌ Neo4j connection test failed:', error);
    } finally {
        await driver.close();
    }
}

testConnection();