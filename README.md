# FitBody3D

Panel de seguimiento corporal para coaches. Organiza clientes, planifica citas y consulta la evolución de cada persona desde su perfil.

[**Abrir FitBody3D en GitHub Pages**](https://dannyarroba.github.io/fitbody3d/)

![Panel general del coach con clientes, citas y objetivos](assets/preview.webp)

## Funciones

- **Panel general.** Consulta las próximas citas, las mediciones del día y el total de metas alcanzadas.
- **Perfiles de clientes.** Registra el nombre, género, estatura y peso inicial de cada persona. Puedes subir su foto desde el recuadro del perfil o usar una foto de referencia.
- **Agenda y calendario.** Agenda citas y marca cada día como medido o no medido. Las citas enlazan directamente al día correspondiente del cliente.
- **Seguimiento individual.** Guarda medidas con fecha y notas, consulta su historial y gráficos, y define objetivos por zona.
- **Visor 3D.** Alterna entre los modelos femenino y masculino, gira el cuerpo y selecciona una zona para consultar cómo medirla.
- **Exportación.** Descarga CSV compatible con Excel y respalda el seguimiento de cada cliente en JSON.

El panel incluye a **Valeria Torres**, un perfil ficticio con foto generada, mediciones, citas y objetivos. Puedes explorar su seguimiento y eliminar el perfil cuando quieras.

![Perfil de Valeria Torres con calendario, gráfico y visor 3D](assets/profile-preview.webp)

## Ejecutar en local

Abre `index.html` en el navegador o ejecuta el servidor de Python desde la carpeta del proyecto.

```bash
python -m http.server 8000
```

Abre [http://localhost:8000](http://localhost:8000).

## Implementación

- **Interfaz.** HTML, CSS adaptable y JavaScript. Los gráficos usan SVG y el visor combina WebGL y Canvas.
- **Modelos.** Las mallas originales se generan con el script `scripts/build_model.py`, que usa NumPy, SciPy y scikit-image.
- **Datos.** `localStorage` guarda cada perfil por separado. Las fotos se procesan y guardan en el navegador. El sitio carece de cuentas y sincronización entre dispositivos. El respaldo JSON incluye las mediciones, metas y calendarios de cada cliente.
- **Publicación.** GitHub Pages sirve los archivos estáticos desde la rama `main`.
- **Tipografía.** Manrope, distribuida con su licencia SIL Open Font License. [Ver licencia](assets/manrope-OFL.txt)
