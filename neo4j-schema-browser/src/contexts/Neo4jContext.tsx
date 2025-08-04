import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Neo4jConfig {
  uri: string;
  username: string;
  password: string;
}

interface Neo4jContextType {
  config: Neo4jConfig;
  updateConfig: (config: Neo4jConfig) => void;
  isConfigured: boolean;
}

const Neo4jContext = createContext<Neo4jContextType | undefined>(undefined);

export const useNeo4j = () => {
  const context = useContext(Neo4jContext);
  if (!context) {
    throw new Error('useNeo4j must be used within a Neo4jProvider');
  }
  return context;
};

interface Neo4jProviderProps {
  children: ReactNode;
}

export const Neo4jProvider: React.FC<Neo4jProviderProps> = ({ children }) => {
  const [config, setConfig] = useState<Neo4jConfig>({
    uri: 'bolt://localhost:7687',
    username: 'neo4j',
    password: 'password123'
  });

  const updateConfig = (newConfig: Neo4jConfig) => {
    setConfig(newConfig);
  };

  const isConfigured = Boolean(config.uri && config.username && config.password);

  return (
    <Neo4jContext.Provider value={{ config, updateConfig, isConfigured }}>
      {children}
    </Neo4jContext.Provider>
  );
};