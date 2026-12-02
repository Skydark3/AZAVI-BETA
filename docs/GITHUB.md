# Subir AZAVI al GitHub del equipo

> Guía histórica del ZIP original; este proyecto ya tiene repositorio Git. Consultar primero README.md y [ESTADO-ACTUAL.md](ESTADO-ACTUAL.md). La Fase 1 no incluye publicar ni hacer push.

El ZIP no contiene `.git`, credenciales, el remoto de Sites ni la configuración del alojamiento original. Está preparado para comenzar un repositorio independiente.

## 1. Crea un repositorio vacío

En GitHub, crea un repositorio llamado `azavi-marketplace` en tu cuenta o en la organización del equipo. Elige la visibilidad que corresponda. Déjalo sin README, sin licencia y sin `.gitignore` iniciales: el proyecto ya incluye README y `.gitignore`.

Copia la URL HTTPS del repositorio. Ejemplo de formato (sustituye el propietario):

```text
https://github.com/TU_USUARIO_O_ORGANIZACION/azavi-marketplace.git
```

## 2. Sube el proyecto

Desde la terminal de Antigravity, situada en la carpeta que contiene `package.json`:

```bash
git init
git add .
git commit -m "Base inicial de AZAVI marketplace"
git branch -M main
git remote add origin https://github.com/TU_USUARIO_O_ORGANIZACION/azavi-marketplace.git
git push -u origin main
```

Reemplaza `TU_USUARIO_O_ORGANIZACION` por el propietario real antes de ejecutar el comando. Si Git solicita autenticarte, completa el flujo de GitHub en tu equipo. No incluyas contraseñas o tokens en archivos del proyecto.

Si `git commit` dice que falta tu identidad, configura tus datos para este repositorio y repite el commit:

```bash
git config user.name "Tu nombre"
git config user.email "Tu correo de GitHub"
```

Si el repositorio de destino ya tiene contenido, clónalo y trabaja sobre esa copia; no fuerces un push sobre su historial.

## 3. Trabaja por ramas

Ejemplo de una tarea nueva:

```bash
git switch -c feature/registro-proveedores
```

Después de editar y comprobar el proyecto:

```bash
npm run check
git add .
git commit -m "Mejora el registro de proveedores"
git push -u origin feature/registro-proveedores
```

Abre un pull request hacia `main` para que el equipo revise los cambios. Cada integrante puede clonar el repositorio y ejecutar `npm run dev`.

## 4. Código y publicación

GitHub guarda el código y su historial. El alojamiento de la web es un paso separado. Este ZIP no configura despliegues automáticos ni cambia la publicación original de Sites.

Referencia oficial: https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github
