import { useState, useEffect, useRef } from 'react';
import { draggable, dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { attachClosestEdge, extractClosestEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import './App.css';

const initialInventory = [
  { sku: 'HW-001', name: 'Martillo de uña', stock: 150 },
  { sku: 'HW-002', name: 'Caja de Tornillos (500u)', stock: 400 },
  { sku: 'HW-003', name: 'Taladro Inalámbrico 18V', stock: 75 },
  { sku: 'HW-004', name: 'Cinta Métrica 5m', stock: 210 },
  { sku: 'HW-005', name: 'Serrucho de Mano', stock: 120 },
];

function InventoryItemCard({ item, isDragging, isDropTarget }) {
  return (
    <div className={`inventory-card ${isDragging ? 'dragging' : ''} ${isDropTarget ? 'drop-target' : ''}`}>
      <div className="item-info">
        <p className="item-name">{item.name}</p>
        <p className="item-sku">SKU: {item.sku}</p>
      </div>
      <div className="item-stock">
        <p className="stock-number">{item.stock}</p>
        <p className="stock-label">en stock</p>
      </div>
    </div>
  );
}

function DraggableInventoryItem({ item }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isDropTarget, setIsDropTarget] = useState(false);
  const itemRef = useRef(null);

  useEffect(() => {
    const element = itemRef.current;
    if (!element) return;

    return combine(
      draggable({
        element,
        getInitialData: () => ({ sku: item.sku }),
        onDragStart: () => setIsDragging(true),
        onDrop: () => setIsDragging(false),
      }),
      dropTargetForElements({
        element,
        getData: ({ input, element }) => {
          const data = { sku: item.sku };
          return attachClosestEdge(data, {
            input,
            element,
            allowedEdges: ['top', 'bottom'],
          });
        },
        onDragEnter: () => setIsDropTarget(true),
        onDragLeave: () => setIsDropTarget(false),
        onDrop: () => setIsDropTarget(false),
      })
    );
  }, [item.sku]);

  return (
    <div ref={itemRef}>
      <InventoryItemCard
        item={item}
        isDragging={isDragging}
        isDropTarget={isDropTarget}
      />
    </div>
  );
}

function HardwareInventory() {
  const [inventory, setInventory] = useState(initialInventory);
  const listRef = useRef(null);

  useEffect(() => {
    const listElement = listRef.current;
    if (!listElement) return;

    return dropTargetForElements({
      element: listElement,
      onDrop: ({ source, location }) => {
        const destination = location.current.dropTargets[0];
        if (!destination) return;

        const sourceSku = source.data.sku;
        const destinationSku = destination.data.sku;
        const closestEdge = extractClosestEdge(destination.data);

        setInventory(currentInventory => {
          const startIndex = currentInventory.findIndex(item => item.sku === sourceSku);
          const destinationIndex = currentInventory.findIndex(item => item.sku === destinationSku);

          if (startIndex < 0 || destinationIndex < 0) {
            return currentInventory;
          }

          const reorderedInventory = Array.from(currentInventory);
          const [movedItem] = reorderedInventory.splice(startIndex, 1);

          const isMovingDown = startIndex < destinationIndex;
          let newIndex = destinationIndex;

          if (closestEdge === 'top') {
            newIndex = isMovingDown ? destinationIndex - 1 : destinationIndex;
          } else if (closestEdge === 'bottom') {
            newIndex = isMovingDown ? destinationIndex : destinationIndex + 1;
          }

          reorderedInventory.splice(newIndex, 0, movedItem);
          return reorderedInventory;
        });
      },
    });
  }, []);

  return (
    <div>
      <h2 className="app-title">Inventario de Ferretería (Reordenable)</h2>
      <div ref={listRef} className="inventory-list">
        {inventory.map((item) => (
          <DraggableInventoryItem key={item.sku} item={item} />
        ))}
      </div>
    </div>
  );
}

export default HardwareInventory;
