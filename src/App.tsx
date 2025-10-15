import { useState } from 'react';
import HardwareInventory from './HardwareInventory';
import InventoryCSV from './InventoryCSV';
import ShoppingCart from './ShoppingCart';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('inventory');

  const renderPage = () => {
    switch (currentPage) {
      case 'inventory':
        return <HardwareInventory />;
      case 'csv':
        return <InventoryCSV />;
      case 'cart':
        return <ShoppingCart />;
      default:
        return <HardwareInventory />;
    }
  };

  return (
    <div className="app-container">
      <nav className="nav-container">
        <button
          className={`nav-button ${currentPage === 'inventory' ? 'active' : ''}`}
          onClick={() => setCurrentPage('inventory')}
        >
          Inventario
        </button>
        <button
          className={`nav-button ${currentPage === 'csv' ? 'active' : ''}`}
          onClick={() => setCurrentPage('csv')}
        >
          Inventario CSV
        </button>
        <button
          className={`nav-button ${currentPage === 'cart' ? 'active' : ''}`}
          onClick={() => setCurrentPage('cart')}
        >
          Carrito
        </button>
      </nav>

      {renderPage()}
    </div>
  );
}

export default App;
