# Storyboard IA Studio

Aplicación web simple para crear un storyboard asistido por IA (simulada), a partir de:

- Un **script entregado por el usuario**.
- Una **idea básica** que se convierte automáticamente en un script creativo.

## Funciones implementadas

- Generación mínima de **6 imágenes** (puedes pedir más).
- Opción para **detener** la creación en cualquier momento.
- Modo de creación con **pausa entre imágenes**:
  - cada imagen se genera y se pausa;
  - debes pulsar **Continuar** para crear la siguiente.
- Modo **lote sin pausa** para crear todas las imágenes seguidas.

## Ejecutar

Abre `index.html` directamente en tu navegador.

Opcionalmente, puedes iniciar un servidor estático:

```bash
python3 -m http.server 8000
```

Y abrir `http://localhost:8000`.
