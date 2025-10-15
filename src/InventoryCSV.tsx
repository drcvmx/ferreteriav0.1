import { Upload } from "lucide-react";
import "./App.css";
import { useState, useRef, useEffect } from "react";

// Define las URLs de tus webhooks en un solo lugar para fácil mantenimiento
const UPLOAD_URL = "https://drcv07.app.n8n.cloud/webhook/prueba_csv";
const GET_PRODUCTS_URL =
  "https://drcv07.app.n8n.cloud/webhook/57eebe2a-c0fc-4461-88ef-a06788c2cd44";

// Interfaz para tipar los productos
interface Product {
  sku: string;
  name: string;
  stock: number;
}

function InventoryCSV() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Estados para la subida de archivos
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [isUploadError, setIsUploadError] = useState(false);

  // Estados para mostrar la lista de productos
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Función para obtener los productos del inventario
  const fetchProducts = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const response = await fetch(GET_PRODUCTS_URL);
      if (!response.ok) {
        throw new Error("No se pudo obtener la lista de productos.");
      }
      const data = await response.json();

      // Manejo de diferentes formatos de respuesta
      let productsArray: Product[] = [];

      if (Array.isArray(data)) {
        // Si es un array directamente, úsalo
        productsArray = data;
      } else if (data.products && Array.isArray(data.products)) {
        // Si es un objeto con propiedad 'products' que es un array
        productsArray = data.products;
      } else if (data.sku) {
        // Si es un solo producto (objeto con sku), conviértelo en array
        productsArray = [data];
      }

      console.log("Productos cargados:", productsArray);
      setProducts(productsArray);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Error desconocido";
      setFetchError(errorMessage);
      console.error("Error al cargar productos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // useEffect se ejecuta una sola vez cuando el componente se carga
  useEffect(() => {
    fetchProducts();
  }, []); // El array vacío [] asegura que se ejecute solo una vez

  // Función para activar la selección de archivo
  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Función para manejar la subida del archivo seleccionado
  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadStatus("Subiendo archivo...");
    setIsUploadError(false);

    try {
      const fileContent = await file.text();
      const response = await fetch(UPLOAD_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: fileContent,
      });

      const responseData = await response.json();

      if (!response.ok) {
        setIsUploadError(true);
        setUploadStatus(
          responseData.errorMessage ||
            "Hubo un error en la validación del archivo."
        );
      } else {
        setIsUploadError(false);
        setUploadStatus("¡Archivo procesado con éxito! Actualizando lista...");
        // Volvemos a cargar los productos para ver los cambios inmediatamente
        await fetchProducts();
        setUploadStatus("¡Archivo procesado y lista actualizada!");
      }
    } catch (error) {
      setIsUploadError(true);
      setUploadStatus("Error de red. No se pudo conectar con el servidor.");
      console.error("Error al subir archivo:", error);
    } finally {
      setIsUploading(false);
      if (event.target) {
        event.target.value = "";
      }
    }
  };

  // Función para decidir qué mostrar: las tarjetas, un mensaje de carga, o un error
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="empty-state">
          <p className="empty-state-text">Cargando inventario...</p>
        </div>
      );
    }
    if (fetchError) {
      return (
        <div className="empty-state">
          <div className="empty-state-icon">⚠️</div>
          <p className="error-message">Error: {fetchError}</p>
        </div>
      );
    }
    if (products.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <p className="empty-state-text">No hay productos en el inventario.</p>
        </div>
      );
    }
    return (
      <div className="inventory-list">
        {products.map((product) => (
          <div key={product.sku} className="inventory-card">
            <div className="item-info">
              <p className="item-name">{product.name}</p>
              <p className="item-sku">SKU: {product.sku}</p>
            </div>
            <div className="item-stock">
              <p className="stock-number">{product.stock}</p>
              <p className="stock-label">en stock</p>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <h2 className="app-title">Inventario de Ferretería</h2>

      <div className="csv-header">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: "none" }}
          accept=".csv"
        />
        <button
          className="upload-button"
          onClick={handleUploadClick}
          disabled={isUploading}
        >
          <Upload size={20} />
          {isUploading ? "Subiendo..." : "Cargar Datos"}
        </button>
      </div>

      {uploadStatus && (
        <div
          className={`status-message ${isUploadError ? "error" : "success"}`}
        >
          {uploadStatus}
        </div>
      )}

      {renderContent()}
    </div>
  );
}

export default InventoryCSV;
