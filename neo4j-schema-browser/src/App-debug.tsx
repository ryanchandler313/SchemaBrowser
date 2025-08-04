import React from 'react';

function App() {
  console.log('App component rendered');
  
  return (
    <div style={{ padding: '20px' }}>
      <h1>Debug App</h1>
      <p>React is working!</p>
      <button onClick={() => {
        console.log('Button clicked');
        alert('React is working!');
      }}>
        Test React
      </button>
    </div>
  );
}

export default App;