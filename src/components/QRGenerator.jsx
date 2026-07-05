import React, { useState, useRef } from 'react';
import { QrCode, Download, Printer, Copy, Check, Info } from 'lucide-react';
import logo from '../assets/logo.jpg';

export default function QRGenerator() {
  const [surveyUrl, setSurveyUrl] = useState(window.location.origin);
  const [qrColor, setQrColor] = useState('2E4357'); // Azul Pizarra (HEX sin #)
  const [copied, setCopied] = useState(false);
  const flyerRef = useRef(null);

  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&color=${qrColor}&data=${encodeURIComponent(surveyUrl)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(surveyUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrintFlyer = () => {
    // Crear una ventana temporal de impresión para el flyer
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Imprimir Flyer QR - Liliana's Therapy</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&display=swap');
            body {
              font-family: 'Montserrat', sans-serif;
              margin: 0;
              padding: 0;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              background-color: #ffffff;
              color: #2E4357;
              text-align: center;
            }
            .flyer-container {
              border: 4px solid #C57E8E;
              border-radius: 24px;
              padding: 40px;
              max-width: 500px;
              width: 90%;
              box-shadow: 0 10px 30px rgba(46, 67, 87, 0.1);
              display: flex;
              flex-direction: column;
              align-items: center;
            }
            .logo {
              width: 110px;
              height: 110px;
              border-radius: 50%;
              border: 4px solid #C57E8E;
              object-fit: cover;
              margin-bottom: 20px;
            }
            h1 {
              font-size: 32px;
              font-weight: 800;
              margin: 0 0 10px 0;
              color: #2E4357;
            }
            h2 {
              font-size: 16px;
              font-weight: 600;
              color: #C57E8E;
              margin: 0 0 30px 0;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .qr-wrapper {
              background: #F8ECEF;
              padding: 24px;
              border-radius: 20px;
              margin-bottom: 30px;
              border: 1.5px dashed #C57E8E;
            }
            .qr-image {
              width: 230px;
              height: 230px;
              display: block;
            }
            p.instruction {
              font-size: 18px;
              font-weight: 700;
              margin: 0 0 8px 0;
              color: #2E4357;
            }
            p.sub-instruction {
              font-size: 14px;
              color: #5C6E82;
              margin: 0;
              font-weight: 500;
            }
            .benefit-badge {
              background: #C57E8E;
              color: #ffffff;
              padding: 10px 20px;
              border-radius: 30px;
              font-size: 18px;
              font-weight: 800;
              margin-top: 20px;
              letter-spacing: 0.5px;
            }
            @media print {
              body { background: white; }
              .flyer-container { box-shadow: none; border-color: #C57E8E; }
            }
          </style>
        </head>
        <body>
          <div class="flyer-container">
            <!-- La imagen se carga de forma local o remota. Usaremos base64 o una referencia si es accesible,
                 o simplemente la silueta del logo con un placeholder del navegador si no está cargada. -->
            <h1>Liliana's Therapy</h1>
            <h2>Tu Bienestar en Buenas Manos</h2>
            
            <div class="qr-wrapper">
              <img src="${qrApiUrl}" class="qr-image" alt="Código QR Encuesta" />
            </div>
            
            <p class="instruction">¡ESCANEA EL CÓDIGO QR!</p>
            <p class="sub-instruction">Completa nuestra breve encuesta y cuéntanos tu caso</p>
            
            <div class="benefit-badge">
              ¡10% DESCUENTO + VALORACIÓN GRATIS!
            </div>
            <p style="font-size: 11px; color: #5C6E82; margin-top: 10px; font-weight: 600;">
              * Válido en tu primera sesión
            </p>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="glass-card fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <div style={{ background: 'var(--color-pink-light)', padding: '8px', borderRadius: '8px', color: 'var(--color-pink)' }}>
          <QrCode size={24} />
        </div>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--color-navy)' }}>Generador de QR Oficial</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Configura e imprime el código QR para colocarlo en recepción o folletos.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', alignItems: 'start' }}>
        {/* Panel de Configuración */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-group" style={{ marginBottom: '0' }}>
            <label className="form-label">Enlace de la Encuesta</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input 
                type="text" 
                value={surveyUrl} 
                onChange={(e) => setSurveyUrl(e.target.value)} 
                className="form-input" 
                placeholder="https://tudominio.com"
                style={{ fontSize: '14px' }}
              />
              <button 
                onClick={handleCopy} 
                className="btn btn-secondary" 
                style={{ padding: '12px', minWidth: '46px' }}
                title="Copiar Enlace"
              >
                {copied ? <Check size={16} color="green" /> : <Copy size={16} />}
              </button>
            </div>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Info size={12} /> Usualmente es la dirección donde está alojada esta web.
            </p>
          </div>

          <div className="form-group" style={{ marginBottom: '0' }}>
            <label className="form-label">Color del Código QR</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              {[
                { label: 'Azul Pizarra', hex: '2E4357', rgb: '#2E4357' },
                { label: 'Palo de Rosa', hex: 'C57E8E', rgb: '#C57E8E' },
                { label: 'Negro Clásico', hex: '000000', rgb: '#000000' }
              ].map((color) => (
                <button
                  key={color.hex}
                  onClick={() => setQrColor(color.hex)}
                  style={{
                    flex: 1,
                    padding: '8px',
                    borderRadius: '8px',
                    border: qrColor === color.hex ? '2px solid var(--color-navy)' : '1px solid var(--border-color)',
                    background: 'white',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: 'var(--color-navy)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    justifyContent: 'center'
                  }}
                >
                  <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: color.rgb, display: 'inline-block' }}></span>
                  {color.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button 
              onClick={handlePrintFlyer} 
              className="btn btn-primary"
              style={{ width: '100%', fontSize: '14px', display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center' }}
            >
              <Printer size={16} /> Diseñar e Imprimir Flyer A4
            </button>
            <a 
              href={qrApiUrl} 
              download="QR_Encuesta_Fisioterapia.png"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{ width: '100%', fontSize: '14px', display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center' }}
            >
              <Download size={16} /> Descargar Imagen QR PNG
            </a>
          </div>
        </div>

        {/* Panel de Vista Previa */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(46, 67, 87, 0.02)', padding: '24px', borderRadius: 'var(--border-radius-md)', border: '1.5px dashed var(--border-color)' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '16px', letterSpacing: '0.5px' }}>Vista Previa en Recepción</span>
          
          <div ref={flyerRef} style={{ background: 'white', padding: '20px', borderRadius: '16px', border: '2px solid var(--color-pink)', textAlign: 'center', width: '230px', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--color-pink)', textTransform: 'uppercase', marginBottom: '8px' }}>Liliana's Therapy</div>
            <div style={{ background: '#F8ECEF', padding: '12px', borderRadius: '8px', border: '1px dashed var(--color-pink)', display: 'inline-block' }}>
              <img src={qrApiUrl} alt="QR Code Preview" style={{ width: '140px', height: '140px', display: 'block' }} />
            </div>
            <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--color-navy)', marginTop: '8px' }}>Escanea · 10% OFF + Valoración Gratis</div>
          </div>
        </div>
      </div>
    </div>
  );
}
