-- CreateTable
CREATE TABLE "Usuario" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "creado" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Autor" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Genero" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Libro" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titulo" TEXT NOT NULL,
    "paginas" INTEGER NOT NULL DEFAULT 0,
    "modalidad" TEXT NOT NULL DEFAULT 'narrativa',
    "autorId" INTEGER NOT NULL,
    "generoId" INTEGER NOT NULL,
    CONSTRAINT "Libro_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "Autor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Libro_generoId_fkey" FOREIGN KEY ("generoId") REFERENCES "Genero" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Seccion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "libroId" INTEGER NOT NULL,
    "orden" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    CONSTRAINT "Seccion_libroId_fkey" FOREIGN KEY ("libroId") REFERENCES "Libro" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Lectura" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "usuarioId" INTEGER NOT NULL,
    "libroId" INTEGER NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'pendiente',
    "calificacion" INTEGER,
    "resena" TEXT,
    "fechaInicio" DATETIME,
    "fechaFin" DATETIME,
    CONSTRAINT "Lectura_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Lectura_libroId_fkey" FOREIGN KEY ("libroId") REFERENCES "Libro" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProgresoSeccion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "lecturaId" INTEGER NOT NULL,
    "seccionId" INTEGER NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'pendiente',
    CONSTRAINT "ProgresoSeccion_lecturaId_fkey" FOREIGN KEY ("lecturaId") REFERENCES "Lectura" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ProgresoSeccion_seccionId_fkey" FOREIGN KEY ("seccionId") REFERENCES "Seccion" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Sesion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "lecturaId" INTEGER NOT NULL,
    "fecha" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paginasLeidas" INTEGER NOT NULL,
    "minutos" INTEGER NOT NULL,
    "nota" TEXT,
    CONSTRAINT "Sesion_lecturaId_fkey" FOREIGN KEY ("lecturaId") REFERENCES "Lectura" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Entrada" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "lecturaId" INTEGER NOT NULL,
    "tipo" TEXT,
    "texto" TEXT NOT NULL,
    "pagina" INTEGER,
    "capitulo" TEXT,
    "resuelta" BOOLEAN NOT NULL DEFAULT false,
    "fecha" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "entradaOrigenId" INTEGER,
    CONSTRAINT "Entrada_entradaOrigenId_fkey" FOREIGN KEY ("entradaOrigenId") REFERENCES "Entrada" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Entrada_lecturaId_fkey" FOREIGN KEY ("lecturaId") REFERENCES "Lectura" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Meta" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "usuarioId" INTEGER NOT NULL,
    "anio" INTEGER NOT NULL,
    "librosObjetivo" INTEGER NOT NULL,
    CONSTRAINT "Meta_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Autor_nombre_key" ON "Autor"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Genero_nombre_key" ON "Genero"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Lectura_usuarioId_libroId_key" ON "Lectura"("usuarioId", "libroId");

-- CreateIndex
CREATE UNIQUE INDEX "ProgresoSeccion_lecturaId_seccionId_key" ON "ProgresoSeccion"("lecturaId", "seccionId");

-- CreateIndex
CREATE UNIQUE INDEX "Meta_usuarioId_anio_key" ON "Meta"("usuarioId", "anio");
