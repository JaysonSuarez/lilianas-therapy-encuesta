-- Crear tabla de encuestas de fisioterapia
CREATE TABLE IF NOT EXISTS public.encuestas_fisioterapia (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    nombre TEXT NOT NULL,
    edad INTEGER NOT NULL,
    barrio TEXT NOT NULL,
    telefono TEXT NOT NULL,
    email TEXT NOT NULL,
    siente_dolor BOOLEAN DEFAULT false,
    descripcion_dolor TEXT, -- ¿Dónde siente dolor, intensidad, frecuencia?
    intensidad_dolor INTEGER, -- Nivel del dolor de 1 a 10
    zonas_dolor TEXT, -- Zonas del cuerpo afectadas (separadas por coma)
    tiempo_dolor TEXT, -- Hace cuánto siente el dolor
    impacto_dolor TEXT, -- Cómo afecta su día a día (separado por coma)
    tiene_familiar BOOLEAN DEFAULT false,
    nombre_familiar TEXT, -- Referido
    contacto_familiar TEXT, -- Teléfono del referido
    relacion_familiar TEXT, -- Relación con el referido (familiar, pareja, amigo, etc.)
    motivo_familiar TEXT, -- Por qué le vendría bien la fisioterapia
    objetivo TEXT, -- Uno o varios objetivos separados por coma
    horario_preferido TEXT, -- Mañana, Tarde, Noche
    
    -- Datos del Cupón de Descuento
    codigo_cupon TEXT UNIQUE NOT NULL,
    fecha_expiracion TIMESTAMP WITH TIME ZONE NOT NULL,
    cupon_usado BOOLEAN DEFAULT false,
    
    -- Estado de Gestión de Leads
    estado TEXT DEFAULT 'nuevo'::text -- 'nuevo', 'contactado', 'agendado', 'completado', 'descartado'
);

-- Migración: agregar columnas nuevas si la tabla ya existía
ALTER TABLE public.encuestas_fisioterapia
  ADD COLUMN IF NOT EXISTS intensidad_dolor INTEGER,
  ADD COLUMN IF NOT EXISTS zonas_dolor TEXT,
  ADD COLUMN IF NOT EXISTS tiempo_dolor TEXT,
  ADD COLUMN IF NOT EXISTS impacto_dolor TEXT,
  ADD COLUMN IF NOT EXISTS relacion_familiar TEXT,
  ADD COLUMN IF NOT EXISTS motivo_familiar TEXT;

-- Habilitar Row Level Security (RLS)
ALTER TABLE public.encuestas_fisioterapia ENABLE ROW LEVEL SECURITY;

-- Eliminar políticas anteriores si existen
DROP POLICY IF EXISTS "Permitir inserciones públicas" ON public.encuestas_fisioterapia;
DROP POLICY IF EXISTS "Permitir lectura pública de todos los cupones" ON public.encuestas_fisioterapia;
DROP POLICY IF EXISTS "Permitir todo al administrador" ON public.encuestas_fisioterapia;

-- Crear política para permitir inserciones públicas (los pacientes llenan la encuesta)
CREATE POLICY "Permitir inserciones públicas" 
ON public.encuestas_fisioterapia 
FOR INSERT 
TO public 
WITH CHECK (true);

-- Crear política para lectura pública (para poder ver el cupón por ID)
CREATE POLICY "Permitir lectura pública de todos los cupones" 
ON public.encuestas_fisioterapia 
FOR SELECT 
TO public 
USING (true);

-- Crear política para todo al administrador (acceso total)
CREATE POLICY "Permitir todo al administrador" 
ON public.encuestas_fisioterapia 
FOR ALL 
TO public 
USING (true);
