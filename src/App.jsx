import React, { useState, useEffect } from 'react';
import SurveyForm from './components/SurveyForm';
import CouponView from './components/CouponView';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [route, setRoute] = useState({
    path: 'survey', // 'survey', 'coupon', 'admin'
    param: null
  });

  // Función para parsear el hash de la URL
  const parseHash = () => {
    const hash = window.location.hash;
    
    if (hash.startsWith('#/coupon/')) {
      const id = hash.replace('#/coupon/', '');
      setRoute({ path: 'coupon', param: id });
    } else if (hash === '#/admin') {
      setRoute({ path: 'admin', param: null });
    } else {
      setRoute({ path: 'survey', param: null });
    }
  };

  useEffect(() => {
    // Parsear al cargar la página
    parseHash();

    // Escuchar cambios en el hash
    window.addEventListener('hashchange', parseHash);
    return () => window.removeEventListener('hashchange', parseHash);
  }, []);

  const handleSurveyComplete = (id) => {
    // Redirigir usando el hash para que el enrutador lo procese
    window.location.hash = `#/coupon/${id}`;
  };

  const handleBackToSurvey = () => {
    window.location.hash = '#/';
  };

  return (
    <div className={route.path === 'admin' ? '' : 'app-container'}>
      {route.path === 'survey' && (
        <SurveyForm onComplete={handleSurveyComplete} />
      )}
      
      {route.path === 'coupon' && (
        <CouponView leadId={route.param} onBackToSurvey={handleBackToSurvey} />
      )}
      
      {route.path === 'admin' && (
        <AdminDashboard />
      )}

      {/* Footer corporativo discreto (no se muestra en el panel admin) */}
      {route.path !== 'admin' && (
        <footer style={{ marginTop: '32px', textAlign: 'center', fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600' }}>
          &copy; {new Date().getFullYear()} Liliana's Therapy. Todos los derechos reservados.
        </footer>
      )}
    </div>
  );
}
