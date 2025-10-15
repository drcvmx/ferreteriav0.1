import { useState, useEffect, useRef } from 'react';
import { draggable, dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { ShoppingCart as CartIcon, Package } from 'lucide-react';
import './ShoppingCart.css';

const initialInventory = [
  { sku: 'HW-001', name: 'Martillo de uña', stock: 150 },
  { sku: 'HW-002', name: 'Caja de Tornillos (500u)', stock: 400 },
  { sku: 'HW-003', name: 'Taladro Inalámbrico 18V', stock: 75 },
  { sku: 'HW-004', name: 'Cinta Métrica 5m', stock: 210 },
  { sku: 'HW-005', name: 'Serrucho de Mano', stock: 120 },
];

function InventoryItem({ item }) {
  const [isDragging, setIsDragging] = useState(false);
  const itemRef = useRef(null);

  useEffect(() => {
    const element = itemRef.current;
    if (!element) return;

    return draggable({
      element,
      getInitialData: () => ({
        sku: item.sku,
        name: item.name,
        stock: item.stock
      }),
      onDragStart: () => setIsDragging(true),
      onDrop: () => setIsDragging(false),
    });
  }, [item]);

  return (
    <div
      ref={itemRef}
      className={`cart-inventory-item ${isDragging ? 'dragging' : ''}`}
    >
      <div className="item-info">
        <p className="item-name">{item.name}</p>
        <p className="item-sku">SKU: {item.sku}</p>
      </div>
      <div className="item-stock">
        <p className="stock-number">{item.stock}</p>
        <p className="stock-label">disponibles</p>
      </div>
    </div>
  );
}

function CartItem({ item, onRemove }) {
  return (
    <div className="cart-item">
      <div className="cart-item-info">
        <p className="cart-item-name">{item.name}</p>
        <p className="cart-item-sku">SKU: {item.sku}</p>
      </div>
      <div className="cart-item-quantity">
        <p className="quantity-number">{item.quantity}</p>
        <p className="quantity-label">unidades</p>
      </div>
      <button
        className="remove-button"
        onClick={() => onRemove(item.sku)}
        title="Eliminar del carrito"
      >
        ×
      </button>
    </div>
  );
}

function ShoppingCart() {
  const [cart, setCart] = useState([]);
  const [isDropTarget, setIsDropTarget] = useState(false);
  const cartRef = useRef(null);

  useEffect(() => {
    const element = cartRef.current;
    if (!element) return;

    return dropTargetForElements({
      element,
      onDragEnter: () => setIsDropTarget(true),
      onDragLeave: () => setIsDropTarget(false),
      onDrop: ({ source }) => {
        setIsDropTarget(false);
        const itemData = source.data;

        setCart(currentCart => {
          const existingItem = currentCart.find(item => item.sku === itemData.sku);

          if (existingItem) {
            return currentCart.map(item =>
              item.sku === itemData.sku
                ? { ...item, quantity: item.quantity + 1 }
                : item
            );
          } else {
            return [...currentCart, {
              sku: itemData.sku,
              name: itemData.name,
              stock: itemData.stock,
              quantity: 1
            }];
          }
        });
      },
    });
  }, []);

  const handleRemoveItem = (sku) => {
    setCart(currentCart => currentCart.filter(item => item.sku !== sku));
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="shopping-cart-container">
      <div className="inventory-section">
        <h2 className="section-title">
          <Package size={24} />
          Inventario Disponible
        </h2>
        <div className="inventory-grid">
          {initialInventory.map((item) => (
            <InventoryItem key={item.sku} item={item} />
          ))}
        </div>
        <p className="drag-hint">Arrastra los productos al carrito →</p>
      </div>

      <div className="cart-section">
        <h2 className="section-title">
          <CartIcon size={24} />
          Carrito de Compras
        </h2>
        <div
          ref={cartRef}
          className={`cart-area ${isDropTarget ? 'drop-target' : ''} ${cart.length === 0 ? 'empty' : ''}`}
        >
          {cart.length === 0 ? (
            <div className="empty-cart">
              <CartIcon size={48} />
              <p>Carrito vacío</p>
              <p className="empty-cart-hint">Arrastra productos aquí</p>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {cart.map((item) => (
                  <CartItem
                    key={item.sku}
                    item={item}
                    onRemove={handleRemoveItem}
                  />
                ))}
              </div>
              <div className="cart-summary">
                <p className="total-items">
                  Total: <strong>{totalItems}</strong> unidades
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ShoppingCart;
