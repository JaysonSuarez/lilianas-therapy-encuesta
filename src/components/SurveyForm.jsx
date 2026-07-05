import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { User, Mail, Phone, MapPin, Heart, ChevronRight, ChevronLeft, Calendar, Target, Award } from 'lucide-react';
import logo from '../assets/logo.jpg';

export default function SurveyForm({ onComplete }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    nombre: '',
    edad: '',
    barrio: '',
    telefono: '',
    email: '',
    // Salud
    siente_dolor: false,
    descripcion_dolor: '',
    intensidad_dolor: '',
    zonas_dolor: [],
    tiempo_dolor: '',
    impacto_dolor: [],
    // Referidos
    tiene_familiar: false,
    nombre_familiar: '',
    contacto_familiar: '',
    relacion_familiar: '',
    motivo_familiar: '',
    // Objetivos
    objetivo: [],
    horario_preferido: 'Mañana'
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Alterna un valor dentro de un campo tipo array (selección múltiple)
  const handleToggle = (field, value) => {
    setFormData(prev => {
      const arr = prev[field];
      return {
        ...prev,
        [field]: arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value]
      };
    });
  };

  const handleNext = () => {
    // Validaciones básicas por paso
    if (step === 1) {
      if (!formData.nombre.trim() || !formData.edad || !formData.barrio.trim()) {
        alert('Por favor, completa todos los campos del paso 1.');
        return;
      }
      if (parseInt(formData.edad) <= 0 || parseInt(formData.edad) > 120) {
        alert('Por favor, ingresa una edad válida.');
        return;
      }
    }
    if (step === 2) {
      if (!formData.telefono.trim() || !formData.email.trim()) {
        alert('Por favor, ingresa tus datos de contacto.');
        return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        alert('Por favor, ingresa un correo electrónico válido.');
        return;
      }
    }
    if (step === 3) {
      if (formData.objetivo.length === 0) {
        alert('Por favor, elige al menos un objetivo. ¡Puedes seleccionar varios!');
        return;
      }
    }
    setStep(prev => prev + 1);
  };

  const handleBack = () => {
    setStep(prev => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Generar código de cupón único
    const randomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
    const codigoCupon = `THERAPY10-${randomCode}`;
    
    // Calcular fecha de expiración (1 semana a partir de ahora)
    const fechaExpiracion = new Date();
    fechaExpiracion.setDate(fechaExpiracion.getDate() + 7);

    try {
      const payload = {
        ...formData,
        edad: parseInt(formData.edad),
        objetivo: formData.objetivo.join(', '),
        zonas_dolor: formData.zonas_dolor.join(', '),
        impacto_dolor: formData.impacto_dolor.join(', '),
        intensidad_dolor: formData.intensidad_dolor ? parseInt(formData.intensidad_dolor) : null,
        codigo_cupon: codigoCupon,
        fecha_expiracion: fechaExpiracion.toISOString(),
        cupon_usado: false,
        estado: 'nuevo'
      };

      const { data, error: insertError } = await supabase
        .from('encuestas_fisioterapia')
        .insert([payload])
        .select();

      if (insertError) throw insertError;

      if (data && data.length > 0) {
        onComplete(data[0].id);
      } else {
        throw new Error('No se pudo guardar la encuesta. Inténtalo de nuevo.');
      }
    } catch (err) {
      console.error('Error guardando encuesta:', err);
      setError(err.message || 'Error de conexión con la base de datos.');
    } finally {
      setLoading(false);
    }
  };

  const totalSteps = 5;

  return (
    <div className="glass-card">
      {/* Cabecera */}
      <div className="brand-header">
        <img src={logo} alt="Logo Fisioterapia" className="brand-logo" />
        <h1 className="brand-title">Liliana's Therapy</h1>
        <p className="brand-subtitle">Queremos conocerte para brindarte la mejor atención</p>
      </div>

      {/* Indicador de Pasos */}
      <div className="steps-indicator">
        {[1, 2, 3, 4, 5].map((s) => (
          <div 
            key={s} 
            className={`step-dot ${s === step ? 'active' : s < step ? 'completed' : ''}`}
          >
            {s}
          </div>
        ))}
      </div>

      {error && (
        <div style={{ padding: '12px', background: '#FCE8E6', color: '#D93025', borderRadius: '8px', marginBottom: '20px', fontSize: '14px', fontWeight: '500' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* PASO 1: DATOS PERSONALES */}
        {step === 1 && (
          <div className="fade-in">
            <h2 style={{ fontSize: '18px', color: 'var(--color-navy)', marginBottom: '16px', fontWeight: '700' }}>Datos Personales</h2>
            
            <div className="form-group">
              <label className="form-label"><span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><User size={14} /> Nombre Completo</span></label>
              <input 
                type="text" 
                name="nombre" 
                value={formData.nombre} 
                onChange={handleChange} 
                className="form-input" 
                placeholder="Ej. Juan Pérez"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Edad</label>
              <input 
                type="number" 
                name="edad" 
                value={formData.edad} 
                onChange={handleChange} 
                className="form-input" 
                placeholder="Ej. 28"
                min="1"
                max="120"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label"><span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><MapPin size={14} /> Barrio de Residencia</span></label>
              <input 
                type="text" 
                name="barrio" 
                value={formData.barrio} 
                onChange={handleChange} 
                className="form-input" 
                placeholder="Ej. El Poblado / San José"
                required
              />
            </div>

            <div className="flex-between mt-24">
              <div></div>
              <button type="button" onClick={handleNext} className="btn btn-primary">
                Siguiente <ChevronRight size={18} style={{ marginLeft: '4px' }} />
              </button>
            </div>
          </div>
        )}

        {/* PASO 2: DATOS DE CONTACTO */}
        {step === 2 && (
          <div className="fade-in">
            <h2 style={{ fontSize: '18px', color: 'var(--color-navy)', marginBottom: '16px', fontWeight: '700' }}>Datos de Contacto</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Utilizaremos estos datos únicamente para enviarte tu cupón y contactarte para promociones exclusivas.
            </p>

            <div className="form-group">
              <label className="form-label"><span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Phone size={14} /> WhatsApp (Celular)</span></label>
              <input 
                type="tel" 
                name="telefono" 
                value={formData.telefono} 
                onChange={handleChange} 
                className="form-input" 
                placeholder="Ej. +57 300 123 4567"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label"><span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Mail size={14} /> Correo Electrónico</span></label>
              <input 
                type="email" 
                name="email" 
                value={formData.email} 
                onChange={handleChange} 
                className="form-input" 
                placeholder="Ej. juan@example.com"
                required
              />
            </div>

            <div className="flex-between mt-24">
              <button type="button" onClick={handleBack} className="btn btn-secondary">
                <ChevronLeft size={18} style={{ marginRight: '4px' }} /> Atrás
              </button>
              <button type="button" onClick={handleNext} className="btn btn-primary">
                Siguiente <ChevronRight size={18} style={{ marginLeft: '4px' }} />
              </button>
            </div>
          </div>
        )}

        {/* PASO 3: OBJETIVOS Y PREFERENCIAS */}
        {step === 3 && (
          <div className="fade-in">
            <h2 style={{ fontSize: '18px', color: 'var(--color-navy)', marginBottom: '8px', fontWeight: '700' }}>¿Qué quieres lograr? 🎯</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Cuéntanos qué te gustaría mejorar. Con esto diseñamos un plan a tu medida. <strong>Puedes elegir todas las que quieras.</strong>
            </p>

            <div className="form-group">
              <label className="form-label"><span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Target size={14} /> Mis objetivos (elige uno o varios)</span></label>
              <div className="options-grid-full">
                {[
                  'Alivio del Dolor / Rehabilitación',
                  'Prevención de Lesiones',
                  'Rendimiento Deportivo / Entrenamiento',
                  'Flexibilidad / Postura',
                  'Masaje Terapéutico / Relajación'
                ].map((obj) => (
                  <div key={obj} className="option-card">
                    <input
                      type="checkbox"
                      id={`obj-${obj}`}
                      name="objetivo"
                      value={obj}
                      checked={formData.objetivo.includes(obj)}
                      onChange={() => handleToggle('objetivo', obj)}
                    />
                    <label htmlFor={`obj-${obj}`} className="option-label">
                      {obj}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label"><span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Calendar size={14} /> Horario preferido para sesiones</span></label>
              <div className="options-grid">
                {['Mañana', 'Tarde', 'Noche'].map((horario) => (
                  <div key={horario} className="option-card">
                    <input 
                      type="radio" 
                      id={`horario-${horario}`}
                      name="horario_preferido" 
                      value={horario} 
                      checked={formData.horario_preferido === horario}
                      onChange={handleChange}
                    />
                    <label htmlFor={`horario-${horario}`} className="option-label">
                      {horario}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-between mt-24">
              <button type="button" onClick={handleBack} className="btn btn-secondary">
                <ChevronLeft size={18} style={{ marginRight: '4px' }} /> Atrás
              </button>
              <button type="button" onClick={handleNext} className="btn btn-primary">
                Siguiente <ChevronRight size={18} style={{ marginLeft: '4px' }} />
              </button>
            </div>
          </div>
        )}

        {/* PASO 4: SALUD */}
        {step === 4 && (
          <div className="fade-in">
            <h2 style={{ fontSize: '18px', color: 'var(--color-navy)', marginBottom: '8px', fontWeight: '700' }}>Cuéntanos cómo te sientes 💙</h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Entre más nos cuentes, mejor podremos personalizar tu valoración y ayudarte a sentirte bien más rápido.
            </p>

            {/* Dolor físico */}
            <div className="form-group">
              <div className="option-card" style={{ marginBottom: '16px' }}>
                <input
                  type="checkbox"
                  id="siente_dolor"
                  name="siente_dolor"
                  checked={formData.siente_dolor}
                  onChange={handleChange}
                />
                <label htmlFor="siente_dolor" className="option-label" style={{ display: 'flex', justifyContent: 'flex-start', padding: '16px' }}>
                  <input type="checkbox" checked={formData.siente_dolor} readOnly style={{ marginRight: '10px', accentColor: 'var(--color-pink)' }} />
                  ¿Sientes algún dolor o molestia física actualmente?
                </label>
              </div>

              {formData.siente_dolor && (
                <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Descripción */}
                  <div>
                    <label className="form-label" style={{ fontSize: '12px' }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Heart size={14} /> Describe tu dolor o molestia</span></label>
                    <textarea
                      name="descripcion_dolor"
                      value={formData.descripcion_dolor}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Ej: Dolor lumbar al estar mucho tiempo sentado, molestia en el hombro derecho..."
                      style={{ minHeight: '80px', resize: 'vertical' }}
                      required={formData.siente_dolor}
                    />
                  </div>

                  {/* Intensidad 1-10 */}
                  <div>
                    <label className="form-label" style={{ fontSize: '12px' }}>¿Qué tan fuerte es la molestia hoy? (1 leve — 10 insoportable)</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                        <div key={n} className="option-card" style={{ flex: '0 0 auto' }}>
                          <input
                            type="radio"
                            id={`intensidad-${n}`}
                            name="intensidad_dolor"
                            value={n}
                            checked={String(formData.intensidad_dolor) === String(n)}
                            onChange={handleChange}
                          />
                          <label htmlFor={`intensidad-${n}`} className="option-label" style={{ minWidth: '44px', textAlign: 'center', padding: '12px 0' }}>
                            {n}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Zonas del cuerpo */}
                  <div>
                    <label className="form-label" style={{ fontSize: '12px' }}>¿Dónde lo sientes? (elige todas las que apliquen)</label>
                    <div className="options-grid">
                      {['Cuello', 'Espalda alta', 'Espalda baja / Lumbar', 'Hombro', 'Rodilla', 'Cadera', 'Cabeza', 'Muñeca / Mano', 'Tobillo / Pie', 'Otro'].map((zona) => (
                        <div key={zona} className="option-card">
                          <input
                            type="checkbox"
                            id={`zona-${zona}`}
                            name="zonas_dolor"
                            value={zona}
                            checked={formData.zonas_dolor.includes(zona)}
                            onChange={() => handleToggle('zonas_dolor', zona)}
                          />
                          <label htmlFor={`zona-${zona}`} className="option-label">
                            {zona}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tiempo con el dolor */}
                  <div>
                    <label className="form-label" style={{ fontSize: '12px' }}>¿Hace cuánto lo sientes?</label>
                    <div className="options-grid">
                      {['Pocos días', 'Algunas semanas', 'Varios meses', 'Más de un año'].map((t) => (
                        <div key={t} className="option-card">
                          <input
                            type="radio"
                            id={`tiempo-${t}`}
                            name="tiempo_dolor"
                            value={t}
                            checked={formData.tiempo_dolor === t}
                            onChange={handleChange}
                          />
                          <label htmlFor={`tiempo-${t}`} className="option-label">
                            {t}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Impacto en el día a día */}
                  <div>
                    <label className="form-label" style={{ fontSize: '12px' }}>¿Cómo está afectando tu vida? (elige todo lo que aplique)</label>
                    <div className="options-grid-full">
                      {['Me afecta en el trabajo', 'No me deja dormir bien', 'Ya no hago deporte / ejercicio', 'Afecta mi ánimo', 'Limita mis tareas del día a día'].map((imp) => (
                        <div key={imp} className="option-card">
                          <input
                            type="checkbox"
                            id={`impacto-${imp}`}
                            name="impacto_dolor"
                            value={imp}
                            checked={formData.impacto_dolor.includes(imp)}
                            onChange={() => handleToggle('impacto_dolor', imp)}
                          />
                          <label htmlFor={`impacto-${imp}`} className="option-label">
                            {imp}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-between mt-24">
              <button type="button" onClick={handleBack} className="btn btn-secondary">
                <ChevronLeft size={18} style={{ marginRight: '4px' }} /> Atrás
              </button>
              <button type="button" onClick={handleNext} className="btn btn-primary">
                Siguiente <ChevronRight size={18} style={{ marginLeft: '4px' }} />
              </button>
            </div>
          </div>
        )}

        {/* PASO 5: REFERIDOS */}
        {step === 5 && (
          <div className="fade-in">
            <h2 style={{ fontSize: '18px', color: 'var(--color-navy)', marginBottom: '8px', fontWeight: '700' }}>Comparte bienestar 🌸</h2>

            {/* Incentivo doble */}
            <div style={{ background: 'var(--color-pink-light)', border: '1.5px solid var(--color-pink)', borderRadius: 'var(--border-radius-md)', padding: '16px', marginBottom: '20px' }}>
              <p style={{ fontSize: '14px', color: 'var(--color-navy)', margin: 0, lineHeight: 1.5 }}>
                ¿Conoces a alguien con dolor o que ama el deporte? Cuando nos recomiendas a un ser querido, <strong style={{ color: 'var(--color-pink-hover)' }}>ambos reciben un 10% de descuento</strong> en su primera sesión. 💆‍♀️
              </p>
            </div>

            {/* Referido */}
            <div className="form-group">
              <div className="option-card" style={{ marginBottom: '16px' }}>
                <input
                  type="checkbox"
                  id="tiene_familiar"
                  name="tiene_familiar"
                  checked={formData.tiene_familiar}
                  onChange={handleChange}
                />
                <label htmlFor="tiene_familiar" className="option-label" style={{ display: 'flex', justifyContent: 'flex-start', padding: '16px' }}>
                  <input type="checkbox" checked={formData.tiene_familiar} readOnly style={{ marginRight: '10px', accentColor: 'var(--color-pink)' }} />
                  Sí, quiero recomendar a un familiar o amigo
                </label>
              </div>

              {formData.tiene_familiar && (
                <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div>
                    <label className="form-label" style={{ fontSize: '12px' }}>Nombre del Familiar/Amigo</label>
                    <input
                      type="text"
                      name="nombre_familiar"
                      value={formData.nombre_familiar}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Ej. María Gómez"
                      required={formData.tiene_familiar}
                    />
                  </div>
                  <div>
                    <label className="form-label" style={{ fontSize: '12px' }}>Teléfono/Contacto</label>
                    <input
                      type="tel"
                      name="contacto_familiar"
                      value={formData.contacto_familiar}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Ej. +57 301 987 6543"
                      required={formData.tiene_familiar}
                    />
                  </div>

                  {/* Relación con el referido */}
                  <div>
                    <label className="form-label" style={{ fontSize: '12px' }}>¿Quién es para ti?</label>
                    <div className="options-grid">
                      {['Familiar', 'Pareja', 'Amigo/a', 'Compañero de trabajo', 'Otro'].map((rel) => (
                        <div key={rel} className="option-card">
                          <input
                            type="radio"
                            id={`relacion-${rel}`}
                            name="relacion_familiar"
                            value={rel}
                            checked={formData.relacion_familiar === rel}
                            onChange={handleChange}
                          />
                          <label htmlFor={`relacion-${rel}`} className="option-label">
                            {rel}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Motivo del referido */}
                  <div>
                    <label className="form-label" style={{ fontSize: '12px' }}>¿Por qué crees que le vendría bien?</label>
                    <div className="options-grid">
                      {['Sufre de dolor', 'Hace deporte', 'Problemas de postura', 'Estrés / tensión', 'Otro'].map((mot) => (
                        <div key={mot} className="option-card">
                          <input
                            type="radio"
                            id={`motivo-${mot}`}
                            name="motivo_familiar"
                            value={mot}
                            checked={formData.motivo_familiar === mot}
                            onChange={handleChange}
                          />
                          <label htmlFor={`motivo-${mot}`} className="option-label">
                            {mot}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-between mt-32">
              <button type="button" onClick={handleBack} className="btn btn-secondary" disabled={loading}>
                <ChevronLeft size={18} style={{ marginRight: '4px' }} /> Atrás
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px', margin: '0' }}></div>
                    Guardando...
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Award size={18} /> Finalizar y Obtener Cupón
                  </div>
                )}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
