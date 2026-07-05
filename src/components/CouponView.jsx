import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Award, Clock, ArrowRight, Printer, AlertTriangle, Calendar } from 'lucide-react';
import logo from '../assets/logo.jpg';

export default function CouponView({ leadId, onBackToSurvey }) {
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    expired: false
  });

  useEffect(() => {
    async function fetchLead() {
      try {
        const { data, error: fetchError } = await supabase
          .from('encuestas_fisioterapia')
          .select('nombre, codigo_cupon, fecha_expiracion, cupon_usado')
          .eq('id', leadId)
          .single();

        if (fetchError) throw fetchError;
        setLead(data);
      } catch (err) {
        console.error('Error cargando cupón:', err);
        setError('No se pudo encontrar el cupón especificado.');
      } finally {
        setLoading(false);
      }
    }

    if (leadId) {
      fetchLead();
    }
  }, [leadId]);

  useEffect(() => {
    if (!lead || !lead.fecha_expiracion) return;

    const timer = setInterval(() => {
      const expirationDate = new Date(lead.fecha_expiracion);
      const now = new Date();
      const difference = expirationDate.getTime() - now.getTime();

      if (difference <= 0) {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          expired: true
        });
        clearInterval(timer);
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        setTimeLeft({
          days,
          hours,
          minutes,
          seconds,
          expired: false
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [lead]);

  const handlePrint = () => {
    window.print();
  };

  const getWhatsAppMessage = () => {
    if (!lead) return '';
    const text = `¡Hola! Acabo de completar la encuesta de Liliana's Therapy y me gustaría agendar mi primera sesión aplicando el 10% de descuento de mi cupón.\n\nMi código de cupón único es: *${lead.codigo_cupon}*\nMi nombre es: *${lead.nombre}*`;
    return `https://wa.me/573235644871?text=${encodeURIComponent(text)}`;
  };

  if (loading) {
    return (
      <div className="glass-card text-center" style={{ padding: '60px 32px' }}>
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-secondary)', fontWeight: '500', marginTop: '16px' }}>Generando tu cupón de regalo...</p>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="glass-card text-center" style={{ padding: '48px 32px' }}>
        <AlertTriangle size={48} color="#D93025" style={{ marginBottom: '16px' }} />
        <h2 style={{ fontSize: '20px', color: 'var(--color-navy)', fontWeight: '700', marginBottom: '8px' }}>¡Ups! Algo salió mal</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{error || 'No se pudieron cargar los datos del cupón.'}</p>
        <button onClick={onBackToSurvey} className="btn btn-primary">
          Volver a la Encuesta
        </button>
      </div>
    );
  }

  return (
    <div className="glass-card fade-in">
      {/* Cabecera de la Marca */}
      <div className="brand-header">
        <img src={logo} alt="Logo Fisioterapia" className="brand-logo" />
        <h1 className="brand-title">¡Gracias, {lead.nombre.split(' ')[0]}!</h1>
        <p className="brand-subtitle">Tu opinión es muy valiosa para nosotros.</p>
      </div>

      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
        <p style={{ fontSize: '15px', color: 'var(--text-primary)', fontWeight: '600' }}>
          ¡Aquí tienes tu recompensa por completar nuestra encuesta!
        </p>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Presenta este cupón en la recepción o al agendar tu cita para aplicarlo.
        </p>
      </div>

      {/* Tarjeta del Cupón */}
      <div className={`coupon-card ${timeLeft.expired ? 'coupon-expired' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: timeLeft.expired ? '#666' : 'var(--color-pink)', fontWeight: '700', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' }}>
          <Award size={18} /> Beneficio Exclusivo
        </div>
        
        <h2 style={{ fontSize: '36px', fontWeight: '900', color: timeLeft.expired ? '#666' : 'var(--color-navy)', margin: '8px 0', lineHeight: 1.1 }}>
          10% OFF
        </h2>

        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '600' }}>
          En tu primera sesión · Liliana's Therapy
        </p>
        <p style={{ fontSize: '13px', fontWeight: '700', color: timeLeft.expired ? '#666' : 'var(--color-pink)', marginTop: '4px' }}>
          + Valoración inicial gratuita 🎁
        </p>

        <div className="coupon-code">
          {lead.codigo_cupon}
        </div>

        {timeLeft.expired ? (
          <div style={{ background: '#FCE8E6', color: '#D93025', padding: '10px', borderRadius: '8px', fontSize: '12px', fontWeight: '700', marginTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <AlertTriangle size={14} /> ESTE CUPÓN HA EXPIRADO (LÍMITE DE 1 SEMANA EXCEDIDO)
          </div>
        ) : (
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '500' }}>
            * Válido por 1 semana a partir de su generación.
          </div>
        )}
      </div>

      {/* Cuenta Regresiva (Solo si no ha expirado) */}
      {!timeLeft.expired && (
        <div style={{ background: 'rgba(46, 67, 87, 0.03)', borderRadius: 'var(--border-radius-md)', padding: '16px 20px', border: '1.5px solid var(--border-color)', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--color-navy)', fontWeight: '700', fontSize: '13px', marginBottom: '8px' }}>
            <Clock size={16} /> TIEMPO RESTANTE PARA CANJEAR:
          </div>
          
          <div className="countdown-container">
            <div className="countdown-box">
              <span className="countdown-val">{timeLeft.days}</span>
              <span className="countdown-lbl">Días</span>
            </div>
            <div className="countdown-box">
              <span className="countdown-val">{timeLeft.hours.toString().padStart(2, '0')}</span>
              <span className="countdown-lbl">Horas</span>
            </div>
            <div className="countdown-box">
              <span className="countdown-val">{timeLeft.minutes.toString().padStart(2, '0')}</span>
              <span className="countdown-lbl">Min</span>
            </div>
            <div className="countdown-box">
              <span className="countdown-val">{timeLeft.seconds.toString().padStart(2, '0')}</span>
              <span className="countdown-lbl">Seg</span>
            </div>
          </div>
        </div>
      )}

      {/* Botones de Acción */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {!timeLeft.expired && (
          <a 
            href={getWhatsAppMessage()} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="btn btn-primary"
            style={{ width: '100%', fontSize: '14px' }}
          >
            Agendar Sesión por WhatsApp <ArrowRight size={16} style={{ marginLeft: '6px' }} />
          </a>
        )}
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={handlePrint} 
            className="btn btn-secondary"
            style={{ flex: 1, padding: '12px', fontSize: '13px', display: 'flex', gap: '6px', alignItems: 'center', justifyContent: 'center' }}
          >
            <Printer size={16} /> Imprimir Cupón
          </button>
          
          <button 
            onClick={onBackToSurvey} 
            className="btn btn-secondary"
            style={{ flex: 1, padding: '12px', fontSize: '13px', display: 'flex', gap: '6px', alignItems: 'center', justifyContent: 'center' }}
          >
            Nueva Encuesta
          </button>
        </div>
      </div>
    </div>
  );
}
