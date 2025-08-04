import neo4j, { Driver } from 'neo4j-driver';
import { Neo4jConfig } from '../contexts/Neo4jContext';

let driver: Driver | null = null;

export const createDriver = async (config: Neo4jConfig) => {
  if (driver) {
    await driver.close();
    driver = null;
  }
  driver = neo4j.driver(config.uri, neo4j.auth.basic(config.username, config.password));
  return driver;
};

export interface NodeType {
  label: string;
  properties: string[];
}

export interface RelationshipType {
  type: string;
  properties: string[];
}

export interface SchemaData {
  nodes: NodeType[];
  relationships: RelationshipType[];
  connections: Array<{
    from: string;
    to: string;
    relationship: string;
  }>;
}

export const getSchema = async (config?: Neo4jConfig): Promise<SchemaData> => {
  if (!driver && config) {
    await createDriver(config);
  }
  
  if (!driver) {
    throw new Error('No Neo4j driver available. Please configure connection.');
  }
  
  const session = driver.session();
  
  try {
    // Get node labels
    const labelsResult = await session.run('CALL db.labels() YIELD label RETURN label');
    const labels = labelsResult.records.map((record: any) => record.get('label'));
    
    // Get relationship types
    const relsResult = await session.run('CALL db.relationshipTypes() YIELD relationshipType RETURN relationshipType');
    const relationshipTypes = relsResult.records.map((record: any) => record.get('relationshipType'));
    
    // Get schema connections
    const schemaQuery = `
      MATCH (n)-[r]->(m)
      RETURN DISTINCT labels(n)[0] as from_label, type(r) as relationship, labels(m)[0] as to_label
    `;
    const schemaResult = await session.run(schemaQuery);
    const connections = schemaResult.records.map((record: any) => ({
      from: record.get('from_label'),
      to: record.get('to_label'),
      relationship: record.get('relationship')
    }));

    // Get properties for each node type
    const nodes: NodeType[] = [];
    for (const label of labels) {
      const propQuery = `MATCH (n:${label}) RETURN keys(n) as properties LIMIT 1`;
      const propResult = await session.run(propQuery);
      const properties = propResult.records.length > 0 ? propResult.records[0].get('properties') : [];
      nodes.push({ label, properties });
    }

    // Get properties for each relationship type
    const relationships: RelationshipType[] = [];
    for (const relType of relationshipTypes) {
      const propQuery = `MATCH ()-[r:${relType}]->() RETURN keys(r) as properties LIMIT 1`;
      const propResult = await session.run(propQuery);
      const properties = propResult.records.length > 0 ? propResult.records[0].get('properties') : [];
      relationships.push({ type: relType, properties });
    }

    return { nodes, relationships, connections };
  } catch (error) {
    throw error;
  } finally {
    await session.close();
  }
};

export const closeDriver = () => {
  if (driver) {
    return driver.close();
  }
};

export const testConnection = async (config: Neo4jConfig): Promise<boolean> => {
  let testDriver: Driver | null = null;
  try {
    testDriver = neo4j.driver(config.uri, neo4j.auth.basic(config.username, config.password));
    const session = testDriver.session();
    await session.run('RETURN 1 as test');
    await session.close();
    return true;
  } catch (error) {
    return false;
  } finally {
    if (testDriver) {
      await testDriver.close();
    }
  }
};