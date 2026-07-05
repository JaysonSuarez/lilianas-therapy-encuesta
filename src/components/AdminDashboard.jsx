import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Users, AlertCircle, Heart, UserPlus, Search, PhoneCall, RefreshCw, LogOut, Check, Calendar, CheckSquare, Trash2 } from 'lucide-react';
import QRGenerator from './QRGenerator';

export default function AdminDashboard() {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState('');
  
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [barrioFilter, setBarrioFilter] = useState('');
  const [dolorFilter, setDolorFilter] = useState('all');
  const [stats, setStats] = useState({
    total: 0,
    edadPromedio: 0,
    conDolor: 0,
    conReferido: 0
  });

  const [activeTab, setActiveTab] = useState('leads'); // 'leads' o 'qr'

  const handleLogin = (e) => {
    e.preventDefault();
    if (password.toLowerCase() === 'liliana') {
      setIsAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Contraseña incorrecta. Inténtalo de nuevo.');
    }
  };

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('encuestas_fisioterapia')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      setLeads(data || []);
      calculateStats(data || []);
    } catch (err) {
      console.error('Error cargando leads:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data) => {
    if (data.length === 0) {
      setStats({ total: 0, edadPromedio: 0, conDolor: 0, conReferido: 0 });
      return;
    }

    const total = data.length;
    const sumEdad = data.reduce((sum, item) => sum + (item.edad || 0), 0);
    const conDolor = data.filter(item => item.siente_dolor).length;
    const conReferido = data.filter(item => item.tiene_familiar).length;

    setStats({
      total,
      edadPromedio: Math.round(sumEdad / total),
      conDolor: Math.round((conDolor / total) * 100),
      conReferido: Math.round((conReferido / total) * 100)
    });
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchLeads();
    }
  }, [isAuthenticated]);

  const handleStatusChange = async (id, newEstado) => {
    try {
      const { error } = await supabase
        .from('encuestas_fisioterapia')
        .update({ estado: newEstado })
        .eq('id', id);

      if (error) throw error;

      // Actualizar estado localmente
      setLeads(prevLeads =>
        prevLeads.map(lead => lead.id === id ? { ...lead, estado: newEstado } : lead)
      );
    } catch (err) {
      alert('Error al actualizar el estado: ' + err.message);
    }
  };

  const handleToggleCuponUsado = async (id, currentUsado) => {
    try {
      const { error } = await supabase
        .from('encuestas_fisioterapia')
        .update({ cupon_usado: !currentUsado })
        .eq('id', id);

      if (error) throw error;

      setLeads(prevLeads =>
        prevLeads.map(lead => lead.id === id ? { ...lead, cupon_usado: !currentUsado } : lead)
      );
    } catch (err) {
      alert('Error al actualizar cupón: ' + err.message);
    }
  };

  const handleDeleteLead = async (id, nombre) => {
    if (!window.confirm(`¿Seguro que quieres eliminar el lead de "${nombre}"? Esta acción no se puede deshacer.`)) {
      return;
    }
    try {
      const { error } = await supabase
        .from('encuestas_fisioterapia')
        .delete()
        .eq('id', id);

      if (error) throw error;

      // Quitar de la lista local y recalcular estadísticas
      setLeads(prevLeads => {
        const updated = prevLeads.filter(lead => lead.id !== id);
        calculateStats(updated);
        return updated;
      });
    } catch (err) {
      alert('Error al eliminar el lead: ' + err.message);
    }
  };

  const getWhatsAppLink = (lead) => {
    // Formatear mensaje comercial
    const primerNombre = lead.nombre.split(' ')[0];
    const fechaExp = new Date(lead.fecha_expiracion).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    
    let text = `Hola *${primerNombre}*, te saludamos de *Liliana's Therapy* 🌸\n\n`;
    text += `Recibimos tus respuestas en la encuesta y vimos que tu objetivo principal es *${lead.objetivo.toLowerCase()}*. `;
    
    if (lead.siente_dolor) {
      text += `Mencionaste que presentas una molestia física (*${lead.descripcion_dolor}*)`;
      if (lead.zonas_dolor) text += ` en *${lead.zonas_dolor.toLowerCase()}*`;
      if (lead.intensidad_dolor != null) text += `, de intensidad *${lead.intensidad_dolor}/10*`;
      text += `. Nos gustaría ayudarte a aliviar ese dolor con una valoración profesional.\n\n`;
    } else {
      text += `Nos alegra saber que no tienes dolores severos actualmente. ¡La prevención es clave para seguir así!\n\n`;
    }

    text += `Queremos recordarte que tienes disponible tu cupón del *10% DE DESCUENTO + VALORACIÓN GRATUITA* para tu primera sesión. Tu código único es *${lead.codigo_cupon}* y es válido hasta el *${fechaExp}*.\n\n`;
    text += `¿Te gustaría agendar una valoración esta semana en tu horario de preferencia (*${lead.horario_preferido.toLowerCase()}*)?`;

    // Limpiar número de teléfono (dejar solo dígitos)
    const cleanPhone = lead.telefono.replace(/\D/g, '');
    
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  const getWhatsAppReferidoLink = (lead) => {
    const primerNombre = lead.nombre.split(' ')[0];
    const familiarNombre = lead.nombre_familiar.split(' ')[0];
    
    let text = `Hola *${familiarNombre}*, te saludamos de *Liliana's Therapy* 🌸\n\n`;
    text += `Tu amigo/familiar *${primerNombre}* estuvo con nosotros en una sesión/valoración y nos recomendó contactarte porque cree que te podría interesar conocer nuestros tratamientos de bienestar corporal y fisioterapia.\n\n`;
    text += `Queremos regalarte un *10% DE DESCUENTO* especial en tu primera sesión por recomendación de ${primerNombre}.\n\n`;
    text += `¿Te gustaría agendar una valoración o te interesa conocer más sobre nuestros servicios de alivio del dolor y rehabilitación?`;

    const cleanPhone = lead.contacto_familiar.replace(/\D/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  const isExpired = (expiryDate) => {
    return new Date(expiryDate) < new Date();
  };

  // Filtrado de Leads
  const filteredLeads = leads.filter(lead => {
    const matchesSearch = 
      lead.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.telefono.includes(searchTerm) ||
      lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.codigo_cupon.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesBarrio = lead.barrio.toLowerCase().includes(barrioFilter.toLowerCase());
    
    let matchesDolor = true;
    if (dolorFilter === 'si') matchesDolor = lead.siente_dolor === true;
    if (dolorFilter === 'no') matchesDolor = lead.siente_dolor === false;

    return matchesSearch && matchesBarrio && matchesDolor;
  });

  // Lista de Barrios únicos para el dropdown
  const barriosUnicos = [...new Set(leads.map(lead => lead.barrio.trim()))].filter(Boolean);

  if (!isAuthenticated) {
    return (
      <div className="app-container" style={{ justifyContent: 'center' }}>
        <div className="glass-card text-center" style={{ maxWidth: '400px', margin: '0 auto', width: '100%' }}>
          <div style={{ background: 'var(--color-navy-dark)', color: 'white', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
            <Users size={28} />
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--color-navy)', marginBottom: '8px' }}>Panel de Administración</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px' }}>Por favor ingresa la clave de acceso para ver la información de los leads de marketing.</p>
          
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input" 
                placeholder="Contraseña"
                style={{ textAlign: 'center' }}
                required
              />
            </div>
            {loginError && (
              <p style={{ color: '#D93025', fontSize: '12px', fontWeight: '600', marginBottom: '16px' }}>{loginError}</p>
            )}
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Acceder al Panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container fade-in">
      {/* Cabecera Dashboard */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', color: 'var(--color-navy)' }}>Dashboard de Marketing</h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Fisioterapia & Captación de Clientes por QR</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={() => setActiveTab(activeTab === 'leads' ? 'qr' : 'leads')}
            className="btn btn-secondary"
            style={{ padding: '10px 18px', fontSize: '13px', fontWeight: '700' }}
          >
            {activeTab === 'leads' ? 'Generar Código QR' : 'Ver Leads de Pacientes'}
          </button>
          <button 
            onClick={() => fetchLeads()} 
            className="btn btn-secondary" 
            style={{ padding: '10px', minWidth: '40px' }}
            title="Recargar datos"
          >
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
          </button>
          <button 
            onClick={() => setIsAuthenticated(false)} 
            className="btn btn-secondary" 
            style={{ padding: '10px', minWidth: '40px', borderColor: 'rgba(217, 48, 37, 0.3)', color: '#D93025' }}
            title="Cerrar sesión"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>

      {activeTab === 'qr' ? (
        <QRGenerator />
      ) : (
        <>
          {/* Tarjetas de Estadísticas */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon navy">
                <Users size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.total}</div>
                <div className="stat-lbl">Pacientes Registrados</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon navy">
                <Calendar size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.edadPromedio} años</div>
                <div className="stat-lbl">Edad Promedio</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <Heart size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.conDolor}%</div>
                <div className="stat-lbl">Sienten Dolor Físico</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <UserPlus size={24} />
              </div>
              <div>
                <div className="stat-val">{stats.conReferido}%</div>
                <div className="stat-lbl">Refirieron Familiar</div>
              </div>
            </div>
          </div>

          {/* Filtros de Tabla */}
          <div className="glass-card" style={{ padding: '20px', borderRadius: 'var(--border-radius-md)', marginBottom: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '16px' }}>
              {/* Buscador */}
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
                  <Search size={16} />
                </span>
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar por nombre, teléfono, email, cupón..." 
                  className="form-input" 
                  style={{ paddingLeft: '38px', fontSize: '13px' }}
                />
              </div>

              {/* Filtro Barrio */}
              <select 
                value={barrioFilter}
                onChange={(e) => setBarrioFilter(e.target.value)}
                className="form-input"
                style={{ fontSize: '13px', appearance: 'auto', padding: '10px' }}
              >
                <option value="">Todos los barrios</option>
                {barriosUnicos.map(barrio => (
                  <option key={barrio} value={barrio}>{barrio}</option>
                ))}
              </select>

              {/* Filtro Dolor */}
              <select 
                value={dolorFilter}
                onChange={(e) => setDolorFilter(e.target.value)}
                className="form-input"
                style={{ fontSize: '13px', appearance: 'auto', padding: '10px' }}
              >
                <option value="all">Dolor: Todos</option>
                <option value="si">Solo con Dolor</option>
                <option value="no">Sin Dolor</option>
              </select>
            </div>
          </div>

          {/* Tabla de Resultados */}
          {loading ? (
            <div className="text-center" style={{ padding: '60px' }}>
              <div className="spinner"></div>
              <p style={{ color: 'var(--text-secondary)', marginTop: '12px' }}>Cargando base de datos...</p>
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="glass-card text-center" style={{ padding: '48px 24px' }}>
              <AlertCircle size={36} color="var(--text-secondary)" style={{ margin: '0 auto 12px auto' }} />
              <p style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>No se encontraron leads con los filtros actuales.</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Paciente</th>
                    <th>Edad / Barrio</th>
                    <th>Contacto</th>
                    <th>Objetivo / Horario</th>
                    <th>¿Dolor?</th>
                    <th>Referido</th>
                    <th>Cupón 10%</th>
                    <th>Estado Lead</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeads.map((lead) => {
                    const expired = isExpired(lead.fecha_expiracion);
                    return (
                      <tr key={lead.id}>
                        <td style={{ fontSize: '12px', whiteSpace: 'nowrap' }}>
                          {new Date(lead.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td>
                          <div style={{ fontWeight: '700', color: 'var(--color-navy)' }}>{lead.nombre}</div>
                        </td>
                        <td>
                          <div>{lead.edad} años</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600' }}>📍 {lead.barrio}</div>
                        </td>
                        <td>
                          <div style={{ fontSize: '12px', fontWeight: '500' }}>📞 {lead.telefono}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>✉️ {lead.email}</div>
                        </td>
                        <td>
                          <div style={{ fontSize: '12px', fontWeight: '600' }}>{lead.objetivo}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>⏰ {lead.horario_preferido}</div>
                        </td>
                        <td>
                          {lead.siente_dolor ? (
                            <span className="badge badge-pain" title={lead.descripcion_dolor} style={{ cursor: 'help' }}>
                              Sí (ver)
                            </span>
                          ) : (
                            <span className="badge badge-no-pain">No</span>
                          )}
                          {lead.siente_dolor && (
                            <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '150px' }}>
                              <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={lead.descripcion_dolor}>
                                {lead.descripcion_dolor}
                              </div>
                              {lead.intensidad_dolor != null && <div>🔥 Nivel {lead.intensidad_dolor}/10</div>}
                              {lead.zonas_dolor && <div>📍 {lead.zonas_dolor}</div>}
                              {lead.tiempo_dolor && <div>⏳ {lead.tiempo_dolor}</div>}
                              {lead.impacto_dolor && <div>💬 {lead.impacto_dolor}</div>}
                            </div>
                          )}
                        </td>
                        <td>
                          {lead.tiene_familiar ? (
                            <div>
                              <div style={{ fontWeight: '600', fontSize: '11px' }}>👤 {lead.nombre_familiar}</div>
                              {lead.relacion_familiar && <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>💞 {lead.relacion_familiar}</div>}
                              {lead.motivo_familiar && <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>🎯 {lead.motivo_familiar}</div>}
                              <a
                                href={getWhatsAppReferidoLink(lead)}
                                target="_blank" 
                                rel="noopener noreferrer" 
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: 'var(--color-pink)', textDecoration: 'none', fontWeight: '700', marginTop: '2px' }}
                              >
                                💬 WhatsApp
                              </a>
                            </div>
                          ) : (
                            <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Ninguno</span>
                          )}
                        </td>
                        <td>
                          <div 
                            onClick={() => handleToggleCuponUsado(lead.id, lead.cupon_usado)}
                            style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '2px' }}
                          >
                            <span style={{ fontFamily: 'monospace', fontWeight: '700', fontSize: '11px' }}>{lead.codigo_cupon}</span>
                            {lead.cupon_usado ? (
                              <span className="badge badge-no-pain" style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', padding: '2px 6px', fontSize: '10px' }}><Check size={10} /> Usado</span>
                            ) : expired ? (
                              <span className="badge badge-pain" style={{ padding: '2px 6px', fontSize: '10px' }}>Expirado</span>
                            ) : (
                              <span className="badge badge-status" style={{ padding: '2px 6px', fontSize: '10px' }}>Activo</span>
                            )}
                          </div>
                        </td>
                        <td>
                          <select
                            value={lead.estado}
                            onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                            className="status-select"
                            style={{ 
                              background: lead.estado === 'completado' ? '#E6F4EA' : lead.estado === 'descartado' ? '#FCE8E6' : 'white',
                              color: lead.estado === 'completado' ? '#137333' : lead.estado === 'descartado' ? '#D93025' : 'var(--color-navy)'
                            }}
                          >
                            <option value="nuevo">Nuevo</option>
                            <option value="contactado">Contactado</option>
                            <option value="agendado">Agendado</option>
                            <option value="completado">Completado</option>
                            <option value="descartado">Descartado</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <a
                              href={getWhatsAppLink(lead)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-primary"
                              style={{
                                padding: '8px 12px',
                                fontSize: '11px',
                                display: 'inline-flex',
                                gap: '6px',
                                alignItems: 'center',
                                background: '#25D366', // Color WhatsApp
                                borderColor: '#25D366',
                                boxShadow: 'none'
                              }}
                            >
                              <PhoneCall size={12} /> Contactar
                            </a>
                            <button
                              onClick={() => handleDeleteLead(lead.id, lead.nombre)}
                              title="Eliminar lead"
                              style={{
                                padding: '8px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: '#FCE8E6',
                                color: '#D93025',
                                border: '1px solid #F5C6C0',
                                borderRadius: 'var(--border-radius-sm)',
                                cursor: 'pointer'
                              }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
