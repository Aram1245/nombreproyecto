
import React, { useState, useEffect, useRef } from 'react';

export default function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [valid, setValid] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      setValid(false);
      return;
    }

    setError('');

    // 1) Validar MIME type (image/*)
    if (!file.type || !file.type.startsWith('image/')) {
      setError('El archivo seleccionado no es una imagen.');
      setFile(null);
      return;
    }

    // 2) Validar tamaño (<= 5 MB)
    const maxSize = 5 * 1024 * 1024; // 5 MB
    if (file.size > maxSize) {
      setError('La imagen supera el tamaño máximo de 5 MB.');
      setFile(null);
      return;
    }

    // 3) Crear URL temporal y comprobar dimensiones cargando la imagen
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      // Ejemplo: exigir dimensiones mínimas 50x50 (opcional)
      if (img.naturalWidth < 50 || img.naturalHeight < 50) {
        setError('La imagen es demasiado pequeña (mínimo 50x50).');
        URL.revokeObjectURL(url);
        setFile(null);
        setPreview(null);
        setValid(false);
        return;
      }

      setPreview(url);
      setValid(true);
    };

    img.onerror = () => {
      setError('No se pudo leer la imagen. El archivo puede estar corrupto.');
      URL.revokeObjectURL(url);
      setFile(null);
      setPreview(null);
      setValid(false);
    };

    img.src = url;

    // Cleanup: cuando cambie file o el componente se desmonte
    return () => {
      try { URL.revokeObjectURL(url); } catch (e) {}
    };
  }, [file]);

  const handleFileChange = (e) => {
    setError('');
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    setFile(f);
  };

  const handleRemove = () => {
    setFile(null);
    setPreview(null);
    setValid(false);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!valid) {
      setError('Sube y valida una imagen antes de enviar.');
      return;
    }
    // Aquí normalmente subirías el archivo a un servidor.
    // Para la consigna: mostramos confirmación y la imagen ya queda visible en la página.
    alert('Imagen validada correctamente. Ahora se muestra en la página principal.');
  };

  return (
    <div className="app">
      <h1>Subir y validar imagen (File API)</h1>

      <form onSubmit={handleSubmit} className="card">
        <label htmlFor="file">Seleccionar imagen (JPEG / PNG / WebP — max 5 MB):</label>
        <input
          id="file"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          ref={inputRef}
        />

        {error && <p className="error">{error}</p>}

        <div className="buttons">
          <button type="button" onClick={handleRemove}>Remover</button>
          <button type="submit">Validar / Enviar</button>
        </div>
      </form>

      {preview && (
        <section className="preview">
          <h2>Vista previa</h2>
          <img src={preview} alt="Vista previa" />
        </section>
      )}

      {valid && preview && (
        <section className="main-image">
          <h2>Imagen mostrada en la página principal</h2>
          <img src={preview} alt="Principal" />
        </section>
      )}

      {/* Estilos simples integrados para que funcione sin dependencias */}
      <style>{`
        .app{font-family:Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; max-width:900px;margin:40px auto;padding:0 16px}
        .card{background:#f8f8f8;padding:16px;border-radius:8px;box-shadow:0 2px 6px rgba(0,0,0,.05)}
        label{display:block;margin-bottom:8px}
        input[type="file"]{display:block;margin-bottom:12px}
        .buttons{display:flex;gap:8px}
        button{padding:8px 12px;border-radius:6px;border:1px solid #ccc;background:#fff;cursor:pointer}
        .error{color:#b00020;margin:8px 0}
        .preview img,.main-image img{max-width:100%;height:auto;border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,.08);margin-top:8px}
        .preview,.main-image{margin-top:20px}
      `}</style>
    </div>
  );
}
