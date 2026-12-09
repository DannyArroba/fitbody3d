# FitBody3D

Seguimiento de medidas corporales con un visor 3D interactivo. Registra peso y perímetros, consulta tendencias por zona y organiza tus objetivos y entrenamientos.

[**Abrir FitBody3D**](https://dannyarroba.github.io/fitbody3d/)

![Panel de FitBody3D con el gráfico de evolución y el visor corporal](assets/preview.webp)

## Funciones

- Registra mediciones con fecha y notas. Busca, edita o elimina registros desde el historial.
- Compara la evolución por zona en centímetros o el peso en kilogramos.
- Alterna entre modelos masculino y femenino. Gira el cuerpo, usa el zoom y selecciona una zona para ver dónde colocar la cinta.
- Consulta objetivos, mediciones y entrenamientos en el calendario.
- Descarga CSV para Excel o exporta y restaura un respaldo JSON.

## Ejecutar en local

Abre `index.html` en tu navegador o sirve la carpeta del proyecto con Python.

```bash
python -m http.server 8000
```

Abre [http://localhost:8000](http://localhost:8000). El sitio se publica desde la rama `main` con GitHub Pages.

## Implementación

- **Interfaz.** HTML, CSS adaptable y JavaScript, con Canvas y SVG para la interacción y los gráficos.
- **Modelos.** Mallas originales de superficie continua, generadas mediante secciones transversales y renderizadas con WebGL. El script `scripts/build_model.py` permite regenerarlas con NumPy, SciPy y scikit-image.
- **Persistencia.** Mediciones, objetivos y entrenamientos se guardan en `localStorage`. Para traslados entre navegadores o dispositivos, exporta e importa el respaldo JSON. Los respaldos de la versión anterior también son compatibles.
- **Tipografía.** Manrope, distribuida con su licencia SIL Open Font License. [Ver licencia](assets/manrope-OFL.txt)
