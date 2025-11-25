import React, { useState } from 'react';
import CaseCustomizer from './CaseCustomizer';
import './Home.css';

const IPHONE_MODELS = [
  { id: 'iphone-7', name: 'iPhone 7', year: 2016 },
  { id: 'iphone-8', name: 'iPhone 8', year: 2017 },
  { id: 'iphone-x', name: 'iPhone X', year: 2017 },
  { id: 'iphone-xs', name: 'iPhone XS', year: 2018 },
  { id: 'iphone-xr', name: 'iPhone XR', year: 2018 },
  { id: 'iphone-11', name: 'iPhone 11', year: 2019 },
  { id: 'iphone-11-pro', name: 'iPhone 11 Pro', year: 2019 },
  { id: 'iphone-12', name: 'iPhone 12', year: 2020 },
  { id: 'iphone-12-pro', name: 'iPhone 12 Pro', year: 2020 },
  { id: 'iphone-13', name: 'iPhone 13', year: 2021 },
  { id: 'iphone-13-pro', name: 'iPhone 13 Pro', year: 2021 },
  { id: 'iphone-14', name: 'iPhone 14', year: 2022 },
  { id: 'iphone-14-pro', name: 'iPhone 14 Pro', year: 2022 },
  { id: 'iphone-15', name: 'iPhone 15', year: 2023 },
  { id: 'iphone-15-pro', name: 'iPhone 15 Pro', year: 2023 },
  { id: 'iphone-16', name: 'iPhone 16', year: 2024 },
  { id: 'iphone-16-pro', name: 'iPhone 16 Pro', year: 2024 },
  { id: 'iphone-17', name: 'iPhone 17', year: 2025 },
  { id: 'iphone-17-pro', name: 'iPhone 17 Pro', year: 2025 },
];

function Home() {
  const [selectedModel, setSelectedModel] = useState(null);
  const [showCustomizer, setShowCustomizer] = useState(false);

  const handleModelSelect = (model) => {
    setSelectedModel(model);
    setShowCustomizer(true);
  };

  const handleBack = () => {
    setShowCustomizer(false);
    setSelectedModel(null);
  };

  if (showCustomizer && selectedModel) {
    return (
      <CaseCustomizer 
        selectedModel={selectedModel} 
        onBack={handleBack}
      />
    );
  }

  return (
    <div className="home-container">
      <header className="home-header">
        <h1>Custom iPhone Case Designer</h1>
        <p>Design your perfect iPhone case in minutes</p>
        <a href="/admin" className="admin-link">Admin Dashboard</a>
      </header>

      <div className="models-section">
        <h2>Select Your iPhone Model</h2>
        <div className="models-grid">
          {IPHONE_MODELS.map((model) => (
            <div
              key={model.id}
              className="model-card"
              onClick={() => handleModelSelect(model)}
            >
              <div className="model-icon">📱</div>
              <h3>{model.name}</h3>
              <p>{model.year}</p>
            </div>
          ))}
        </div>
      </div>

      <footer className="home-footer">
        <p>© 2024 iPhone Case Customizer. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Home;

