'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Mail,
  X,
  Check,
  AlertTriangle,
  RefreshCw,
  Pause,
  Play,
  Trash2,
  Eye,
  EyeOff,
  Radio,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  CreditCard,
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  XCircle,
  FlaskConical,
  Send,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface EmailSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: any[];
  onSynced?: () => void;
  initialTab?: 'connect' | 'logs' | 'simulate';
  initialSimTemplate?: 'PURCHASE' | 'WITHDRAWAL' | 'DEPOSIT' | 'PROMO';
}

interface ProviderPreset {
  id: string;
  label: string;
  imapHost: string;
  imapPort: number;
  imapSecure: boolean;
  domains: string[];
  appPasswordGuideUrl: string;
  steps: string[];
}

const DEFAULT_PRESETS: ProviderPreset[] = [
  {
    id: 'GMAIL',
    label: 'Gmail / Google Workspace',
    imapHost: 'imap.gmail.com',
    imapPort: 993,
    imapSecure: true,
    domains: ['gmail.com', 'googlemail.com'],
    appPasswordGuideUrl: 'https://myaccount.google.com/apppasswords',
    steps: [
      'Activa la Verificación en 2 pasos en tu Cuenta de Google.',
      'Entra a Seguridad > Contraseñas de aplicaciones (App Passwords).',
      'Crea una contraseña llamada "HogarIQ" y copia los 16 caracteres generados.',
      'En Gmail > Configuración > Reenvío y correo POP/IMAP, asegúrate de tener IMAP habilitado.',
    ],
  },
  {
    id: 'OUTLOOK',
    label: 'Outlook / Hotmail / Live',
    imapHost: 'outlook.office365.com',
    imapPort: 993,
    imapSecure: true,
    domains: ['outlook.com', 'hotmail.com', 'live.com', 'msn.com'],
    appPasswordGuideUrl: 'https://account.live.com/proofs/manage/additional',
    steps: [
      'Ingresa a Seguridad de tu cuenta Microsoft.',
      'Activa la verificación en dos pasos si aún no la tienes activa.',
      'En "Contraseñas de aplicación", genera una clave nueva para HogarIQ.',
    ],
  },
  {
    id: 'ICLOUD',
    label: 'iCloud Mail (Apple)',
    imapHost: 'imap.mail.me.com',
    imapPort: 993,
    imapSecure: true,
    domains: ['icloud.com', 'me.com', 'mac.com'],
    appPasswordGuideUrl: 'https://appleid.apple.com/account/manage',
    steps: [
      'Inicia sesión en appleid.apple.com con tu Apple ID.',
      'Ve a Inicio de sesión y seguridad > Contraseñas específicas de la app.',
      'Genera una contraseña llamada "HogarIQ" y pégala aquí.',
    ],
  },
  {
    id: 'YAHOO',
    label: 'Yahoo Mail',
    imapHost: 'imap.mail.yahoo.com',
    imapPort: 993,
    imapSecure: true,
    domains: ['yahoo.com', 'yahoo.es', 'ymail.com'],
    appPasswordGuideUrl: 'https://login.yahoo.com/account/security',
    steps: [
      'Accede a Seguridad de la cuenta en Yahoo.',
      'Selecciona "Generar contraseña de aplicación" y copia el código generado.',
    ],
  },
  {
    id: 'CUSTOM',
    label: 'Otro Servidor IMAP',
    imapHost: '',
    imapPort: 993,
    imapSecure: true,
    domains: [],
    appPasswordGuideUrl: '',
    steps: [
      'Ingresa el servidor IMAP (ej. mail.tudominio.com) y puerto SSL (993).',
      'Usa tu correo completo y contraseña o App Password IMAP.',
    ],
  },
];

export default function EmailSyncModal({
  isOpen,
  onClose,
  accounts,
  onSynced,
  initialTab = 'connect',
  initialSimTemplate,
}: EmailSyncModalProps) {
  const [activeTab, setActiveTab] = useState<'connect' | 'logs' | 'simulate'>(initialTab);
  const wasOpenRef = useRef(false);
  const [presets, setPresets] = useState<ProviderPreset[]>(DEFAULT_PRESETS);
  const [connections, setConnections] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Form states
  const [providerPreset, setProviderPreset] = useState('GMAIL');
  const [emailAddress, setEmailAddress] = useState('');
  const [appPassword, setAppPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [defaultAccountId, setDefaultAccountId] = useState('');
  const [showGuide, setShowGuide] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [imapHost, setImapHost] = useState('imap.gmail.com');
  const [imapPort, setImapPort] = useState('993');
  const [imapSecure, setImapSecure] = useState(true);
  const [mailboxFolder, setMailboxFolder] = useState('INBOX');
  const [senderFilter, setSenderFilter] = useState('');

  // Action states
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Simulator states
  const [simFrom, setSimFrom] = useState('notificaciones@banreservas.com');
  const [simSubject, setSimSubject] = useState('Notificación de Consumo Tarjeta *4521');
  const [simBody, setSimBody] = useState(
    'Estimado cliente, se ha realizado un consumo con su tarjeta de crédito terminada en 4521.\nComercio: SUPERMERCADO NACIONAL\nMonto: $64.50 USD',
  );
  const [simLoading, setSimLoading] = useState(false);
  const [simPreview, setSimPreview] = useState<any>(null);

  const adultAccounts = (accounts || []).filter((a) => !a.isChildAccount);
  const configuredBankAccounts = adultAccounts.filter(
    (a) => a.lastFourDigits || a.institutionName,
  );

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [presetRes, connRes, logRes] = await Promise.all([
        apiFetch('/api/email-sync/presets').catch(() => null),
        apiFetch('/api/email-sync/connections').catch(() => []),
        apiFetch('/api/email-sync/logs').catch(() => []),
      ]);
      if (presetRes?.presets?.length) {
        setPresets(presetRes.presets);
      }
      setConnections(Array.isArray(connRes) ? connRes : []);
      setLogs(Array.isArray(logRes) ? logRes : []);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setFeedback(null);
      setActiveTab(initialTab);
      if (initialSimTemplate === 'PROMO') {
        const sampleAcc = configuredBankAccounts[0] || adultAccounts[0];
        const sampleDigits = sampleAcc?.lastFourDigits || '4521';
        const sampleBank = sampleAcc?.institutionName || 'Banco Popular';
        setSimPreview(null);
        setSimFrom('promociones@banca.com');
        setSimSubject('20% de Cashback en Supermercado Nacional');
        setSimBody(
          `${sampleBank} premia tus compras con tu Tarjeta de Crédito Visa *${sampleDigits}.\nDisfruta 20% de Cashback en Supermercado Nacional.\nCompra mínima: $40.00 USD\nTope máximo: $60.00 USD\nVálido hasta el 31 de diciembre de 2026.`,
        );
      }
      loadAll();
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, initialTab, initialSimTemplate, loadAll, adultAccounts, configuredBankAccounts]);

  useEffect(() => {
    if (adultAccounts.length > 0 && !defaultAccountId) {
      setDefaultAccountId(adultAccounts[0].id);
    }
  }, [adultAccounts, defaultAccountId]);

  if (!isOpen) return null;

  const selectedPreset =
    presets.find((p) => p.id === providerPreset) || DEFAULT_PRESETS[0];

  const handleProviderChange = (id: string) => {
    setProviderPreset(id);
    const p = presets.find((item) => item.id === id);
    if (p) {
      if (p.imapHost) setImapHost(p.imapHost);
      setImapPort(String(p.imapPort || 993));
      setImapSecure(p.imapSecure);
      if (id === 'CUSTOM') setShowAdvanced(true);
    }
  };

  const handleEmailChange = (val: string) => {
    setEmailAddress(val);
    const domain = val.split('@')[1]?.toLowerCase().trim();
    if (domain) {
      const found = presets.find((p) => p.domains.includes(domain));
      if (found && found.id !== providerPreset) {
        handleProviderChange(found.id);
      }
    }
  };

  const handleTestConnection = async () => {
    if (!emailAddress.trim() || !appPassword.trim()) {
      setFeedback({ type: 'err', text: 'Ingresa el correo electrónico y la contraseña de aplicación.' });
      return;
    }
    setTesting(true);
    setFeedback(null);
    try {
      const res = await apiFetch('/api/email-sync/test-connection', {
        method: 'POST',
        body: JSON.stringify({
          emailAddress: emailAddress.trim(),
          appPassword: appPassword.trim(),
          providerPreset,
          imapHost: imapHost.trim() || undefined,
          imapPort: parseInt(imapPort, 10) || 993,
          imapSecure,
          mailboxFolder: mailboxFolder.trim() || 'INBOX',
        }),
      });
      setFeedback({ type: 'ok', text: res.message || 'Conexión IMAP verificada correctamente.' });
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Error probando la conexión IMAP.' });
    } finally {
      setTesting(false);
    }
  };

  const handleCreateConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailAddress.trim() || !appPassword.trim()) {
      setFeedback({ type: 'err', text: 'Ingresa el correo y la contraseña de aplicación IMAP.' });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await apiFetch('/api/email-sync/connections', {
        method: 'POST',
        body: JSON.stringify({
          emailAddress: emailAddress.trim(),
          appPassword: appPassword.trim(),
          providerPreset,
          imapHost: imapHost.trim() || undefined,
          imapPort: parseInt(imapPort, 10) || 993,
          imapSecure,
          mailboxFolder: mailboxFolder.trim() || 'INBOX',
          defaultAccountId: defaultAccountId || undefined,
          senderFilter: senderFilter.trim() || undefined,
        }),
      });
      setAppPassword('');
      setFeedback({
        type: 'ok',
        text: 'Correo conectado. El listener IMAP en tiempo real ya está escuchando nuevas alertas bancarias.',
      });
      await loadAll();
      if (onSynced) onSynced();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'No se pudo conectar el correo.' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleConnection = async (conn: any) => {
    try {
      await apiFetch(`/api/email-sync/connections/${conn.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !conn.isActive }),
      });
      await loadAll();
      if (onSynced) onSynced();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Error cambiando el estado.' });
    }
  };

  const handleDeleteConnection = async (conn: any) => {
    if (!confirm(`¿Desconectar el correo ${conn.emailAddress}?`)) return;
    try {
      await apiFetch(`/api/email-sync/connections/${conn.id}`, {
        method: 'DELETE',
      });
      await loadAll();
      if (onSynced) onSynced();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Error desconectando el correo.' });
    }
  };

  const handleSyncNow = async (conn: any) => {
    setSyncingId(conn.id);
    setFeedback(null);
    try {
      const res = await apiFetch(`/api/email-sync/connections/${conn.id}/sync-now`, {
        method: 'POST',
        body: JSON.stringify({ lookbackHours: 24 }),
      });
      setFeedback({
        type: 'ok',
        text: `Escaneo 24h completado: ${res.scannedCount} leídos, ${res.processedCount} registrados automáticamente${
          res.promotionsCount > 0 ? `, ${res.promotionsCount} promociones capturadas` : ''
        }, ${res.duplicateCount} duplicados omitidos.`,
      });
      await loadAll();
      if ((res.processedCount > 0 || res.promotionsCount > 0) && onSynced) onSynced();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Error escaneando correos recientes.' });
    } finally {
      setSyncingId(null);
    }
  };

  const applySimTemplate = (kind: 'PURCHASE' | 'WITHDRAWAL' | 'DEPOSIT' | 'PROMO') => {
    const sampleAcc = configuredBankAccounts[0] || adultAccounts[0];
    const sampleDigits = sampleAcc?.lastFourDigits || '4521';
    const sampleBank = sampleAcc?.institutionName || 'Banco Popular';
    setSimPreview(null);
    setFeedback(null);

    if (kind === 'PURCHASE') {
      setSimFrom('notificaciones@banca.com');
      setSimSubject(`Notificación de Consumo Tarjeta *${sampleDigits}`);
      setSimBody(
        `${sampleBank} le informa que se realizó un consumo con su tarjeta terminada en ${sampleDigits}.\nComercio: SUPERMERCADO NACIONAL\nMonto: $45.80 USD`,
      );
    } else if (kind === 'WITHDRAWAL') {
      setSimFrom('alertas@banca.com');
      setSimSubject(`Aviso de Retiro Cuenta Corriente *${sampleDigits}`);
      setSimBody(
        `${sampleBank}: Se registró un retiro en cajero automático de su cuenta corriente terminada en ${sampleDigits}.\nLugar: Cajero Automático Centro\nMonto: $120.00 USD`,
      );
    } else if (kind === 'PROMO') {
      setSimFrom('promociones@banca.com');
      setSimSubject(`20% de Cashback en Supermercado Nacional`);
      setSimBody(
        `${sampleBank} premia tus compras con tu Tarjeta de Crédito Visa *${sampleDigits}.\nDisfruta 20% de Cashback en Supermercado Nacional.\nCompra mínima: $40.00 USD\nTope máximo: $60.00 USD\nVálido hasta el 31 de diciembre de 2026.`,
      );
    } else {
      setSimFrom('alertas@banca.com');
      setSimSubject(`Aviso de Depósito Recibido *${sampleDigits}`);
      setSimBody(
        `${sampleBank}: Has recibido un depósito en tu cuenta terminada en ${sampleDigits}.\nOrdenante: Pago Cliente Freelance\nMonto: $350.00 USD`,
      );
    }
  };

  const handleSimulate = async (dryRun: boolean) => {
    setSimLoading(true);
    setFeedback(null);
    try {
      const res = await apiFetch('/api/email-sync/simulate', {
        method: 'POST',
        body: JSON.stringify({
          fromAddress: simFrom,
          subject: simSubject,
          body: simBody,
          dryRun,
        }),
      });
      setSimPreview(res);
      if (!dryRun) {
        setFeedback({
          type: 'ok',
          text:
            res.kind === 'PROMOTION' || res.status === 'PROMOTION_CAPTURED'
              ? `Promoción bancaria capturada y publicada en el banner del Dashboard: "${res.promotion?.title || 'Oportunidad'}".`
              : `Operación registrada automáticamente en "${res.matchedAccount?.name || 'Cuenta'}".`,
        });
        await loadAll();
        if (onSynced) onSynced();
      }
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Error procesando el correo simulado.' });
    } finally {
      setSimLoading(false);
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'IDLE_LISTENING':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Escuchando en vivo
          </span>
        );
      case 'CONNECTED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30">
            <Radio className="w-3 h-3" />
            Conectado
          </span>
        );
      case 'RECONNECTING':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
            <RefreshCw className="w-3 h-3 animate-spin" />
            Reconectando
          </span>
        );
      case 'PAUSED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-500/15 text-slate-300 border border-slate-500/30">
            <Pause className="w-3 h-3" />
            Pausado
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
            <AlertTriangle className="w-3 h-3" />
            {status === 'AUTH_ERROR' ? 'Error de clave IMAP' : 'Error'}
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0A1128]/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="mint-card w-full max-w-2xl p-5 sm:p-6 relative border border-[#1E2B4D] shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto custom-scrollbar">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#1E2B4D]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 flex-wrap">
                <span>Sincronización Automática por Correo</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">
                  IMAP en Tiempo Real
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Escucha tus alertas bancarias de consumos, retiros y depósitos y registra cada operación al instante.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-[#162347] transition-colors cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex rounded-xl bg-[#0A1128] p-1 border border-[#1E2B4D] gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('connect')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'connect'
                ? 'bg-[var(--primary-muted)] text-[var(--primary-text)] border border-[var(--primary-border)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>1. Conexión IMAP</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('logs')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'logs'
                ? 'bg-[var(--primary-muted)] text-[var(--primary-text)] border border-[var(--primary-border)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>2. Historial ({logs.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('simulate')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'simulate'
                ? 'bg-[var(--primary-muted)] text-[var(--primary-text)] border border-[var(--primary-border)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>3. Simulador</span>
          </button>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
              feedback.type === 'ok'
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
                : 'bg-rose-500/15 border-rose-500/30 text-rose-200'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* TAB 1: IMAP CONNECTION */}
        {activeTab === 'connect' && (
          <div className="space-y-4">
            {/* Active Connections */}
            {connections.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  Correos Conectados ({connections.length})
                </h4>
                {connections.map((conn) => (
                  <div
                    key={conn.id}
                    className="p-3.5 rounded-2xl bg-[#0A1128] border border-[#1E2B4D] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-100 truncate">
                            {conn.emailAddress}
                          </span>
                          {renderStatusBadge(conn.status)}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 tabular-nums">
                          {conn.imapHost}:{conn.imapPort} • Respaldo:{' '}
                          <span className="text-slate-200 font-medium">
                            {conn.defaultAccount?.name || 'Detección automática'}
                          </span>{' '}
                          • <strong className="text-emerald-400">{conn.processedCount || 0}</strong>{' '}
                          movimientos aplicados
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSyncNow(conn)}
                          disabled={syncingId === conn.id}
                          className="px-2.5 py-1.5 rounded-lg bg-[#162347] hover:bg-[#1D2D5A] text-sky-300 border border-[#1E2B4D] text-[11px] font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          title="Escanear correos recibidos en las últimas 24 horas"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${
                              syncingId === conn.id ? 'animate-spin' : ''
                            }`}
                          />
                          <span>Escanear 24h</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleConnection(conn)}
                          className="p-1.5 rounded-lg bg-[#162347] hover:bg-[#1D2D5A] text-slate-300 border border-[#1E2B4D] cursor-pointer"
                          title={conn.isActive ? 'Pausar escucha' : 'Reanudar escucha'}
                        >
                          {conn.isActive ? (
                            <Pause className="w-3.5 h-3.5 text-amber-400" />
                          ) : (
                            <Play className="w-3.5 h-3.5 text-emerald-400" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteConnection(conn)}
                          className="p-1.5 rounded-lg bg-[#162347] hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 border border-[#1E2B4D] cursor-pointer"
                          title="Desconectar correo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {conn.lastError && (
                      <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-[11px] text-rose-200 flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                        <span>{conn.lastError}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Account Readiness Tip */}
            <div className="p-3 rounded-xl bg-[#0A1128] border border-[#1E2B4D] flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <CreditCard className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-[11px] text-slate-300 leading-relaxed">
                  <strong className="text-slate-100">
                    Emparejamiento inteligente por tarjeta/cuenta:
                  </strong>{' '}
                  {configuredBankAccounts.length > 0 ? (
                    <span>
                      Tienes{' '}
                      <strong className="text-emerald-400 tabular-nums">
                        {configuredBankAccounts.length}
                      </strong>{' '}
                      cuenta(s) con banco o últimos 4 dígitos configurados para asignarse automáticamente.
                    </span>
                  ) : (
                    <span>
                      Edita tus tarjetas o cuentas bancarias y agrega su{' '}
                      <strong>Entidad Bancaria</strong> y <strong>Últimos 4 Dígitos</strong> para que cada alerta vaya directo a su tarjeta correcta.
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* New Connection Form */}
            <form
              onSubmit={handleCreateConnection}
              className="p-4 rounded-2xl bg-[#0A1128] border border-[#1E2B4D] space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Conectar Bandeja de Correo (IMAP IDLE)</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setShowGuide(!showGuide)}
                  className="text-[11px] text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <span>¿Cómo obtener App Password?</span>
                  {showGuide ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {showGuide && (
                <div className="p-3 rounded-xl bg-[#101A36] border border-sky-500/30 space-y-2 text-[11px] text-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sky-300">
                      Guía para {selectedPreset.label}
                    </span>
                    {selectedPreset.appPasswordGuideUrl && (
                      <a
                        href={selectedPreset.appPasswordGuideUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-400 hover:underline font-semibold"
                      >
                        <span>Abrir panel</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-slate-300">
                    {selectedPreset.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                    Proveedor de Correo
                  </label>
                  <select
                    value={providerPreset}
                    onChange={(e) => handleProviderChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#101A36] border border-[#1E2B4D] text-slate-100 text-xs focus:outline-none focus:border-emerald-400 cursor-pointer"
                  >
                    {presets.map((p) => (
                      <option key={p.id} value={p.id} className="bg-[#101A36]">
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                    Cuenta por Defecto (Respaldo)
                  </label>
                  <select
                    value={defaultAccountId}
                    onChange={(e) => setDefaultAccountId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#101A36] border border-[#1E2B4D] text-slate-100 text-xs focus:outline-none focus:border-emerald-400 cursor-pointer"
                  >
                    {adultAccounts.map((acc) => (
                      <option key={acc.id} value={acc.id} className="bg-[#101A36]">
                        {acc.name}
                        {acc.lastFourDigits ? ` (•••• ${acc.lastFourDigits})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                    Correo Electrónico *
                  </label>
                  <input
                    type="email"
                    required
                    value={emailAddress}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    placeholder="tucorreo@gmail.com"
                    className="w-full px-3 py-2 rounded-xl bg-[#101A36] border border-[#1E2B4D] text-slate-100 text-xs focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                    Contraseña de Aplicación (IMAP) *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={appPassword}
                      onChange={(e) => setAppPassword(e.target.value)}
                      placeholder="xxxx xxxx xxxx xxxx"
                      className="w-full pl-3 pr-9 py-2 rounded-xl bg-[#101A36] border border-[#1E2B4D] text-slate-100 text-xs font-mono focus:outline-none focus:border-emerald-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-200 cursor-pointer"
                      aria-label="Mostrar u ocultar clave"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Advanced IMAP Settings */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                >
                  <span>Opciones avanzadas (Servidor IMAP y filtro de remitentes)</span>
                  {showAdvanced ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                {showAdvanced && (
                  <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-[#101A36] border border-[#1E2B4D]">
                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase mb-1">
                        Host IMAP
                      </label>
                      <input
                        type="text"
                        value={imapHost}
                        onChange={(e) => setImapHost(e.target.value)}
                        placeholder="imap.gmail.com"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0A1128] border border-[#1E2B4D] text-slate-100 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase mb-1">
                        Puerto
                      </label>
                      <input
                        type="number"
                        value={imapPort}
                        onChange={(e) => setImapPort(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0A1128] border border-[#1E2B4D] text-slate-100 text-xs font-mono tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase mb-1">
                        Carpeta
                      </label>
                      <input
                        type="text"
                        value={mailboxFolder}
                        onChange={(e) => setMailboxFolder(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0A1128] border border-[#1E2B4D] text-slate-100 text-xs font-mono"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] text-slate-400 uppercase mb-1">
                        Filtro de Remitentes (opcional, separados por coma)
                      </label>
                      <input
                        type="text"
                        value={senderFilter}
                        onChange={(e) => setSenderFilter(e.target.value)}
                        placeholder="Ej. popular, banreservas.com, bhd.com.do (vacío = detectar todos los bancos)"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0A1128] border border-[#1E2B4D] text-slate-100 text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testing || saving}
                  className="px-4 py-2.5 rounded-xl bg-[#162347] hover:bg-[#1D2D5A] border border-[#1E2B4D] text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {testing ? 'Probando IMAP...' : 'Probar Conexión'}
                </button>
                <button
                  type="submit"
                  disabled={saving || testing}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-md"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {saving
                      ? 'Conectando y activando escucha...'
                      : 'Conectar y Escuchar en Tiempo Real'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 2: DETECTED LOGS */}
        {activeTab === 'logs' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-400">
                Registro de correos bancarios procesados automáticamente por HogarIQ.
              </p>
              <button
                type="button"
                onClick={loadAll}
                disabled={loadingData}
                className="px-2.5 py-1.5 rounded-lg bg-[#162347] hover:bg-[#1D2D5A] border border-[#1E2B4D] text-slate-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`}
                />
                <span>Actualizar</span>
              </button>
            </div>

            {logs.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#0A1128] border border-[#1E2B4D] text-center space-y-2">
                <Mail className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="text-xs font-semibold text-slate-300">
                  Aún no hay eventos de correo registrados
                </p>
                <p className="text-[11px] text-slate-400">
                  Cuando llegue una alerta bancaria o pruebes el Simulador, verás aquí el detalle completo.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
                {logs.map((log) => {
                  const isProcessed = log.status === 'PROCESSED';
                  const isPromo = log.status === 'PROMOTION_CAPTURED';
                  const isIncome = log.detectedType === 'INCOME';
                  return (
                    <div
                      key={log.id}
                      className="p-3 rounded-xl bg-[#0A1128] border border-[#1E2B4D] flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center border shrink-0 mt-0.5 ${
                            isProcessed
                              ? isIncome
                                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                                : 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                              : isPromo
                              ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                              : 'bg-slate-800 border-slate-700 text-slate-400'
                          }`}
                        >
                          {isProcessed ? (
                            isIncome ? (
                              <ArrowUpRight className="w-4 h-4" />
                            ) : (
                              <ArrowDownRight className="w-4 h-4" />
                            )
                          ) : isPromo ? (
                            <Sparkles className="w-4 h-4" />
                          ) : log.status === 'FAILED' ? (
                            <XCircle className="w-4 h-4 text-rose-400" />
                          ) : (
                            <Clock className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-bold text-slate-100 truncate max-w-[260px]">
                              {log.detectedMerchant || log.subject}
                            </span>
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                                log.status === 'PROCESSED'
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : isPromo
                                  ? 'bg-amber-500/15 text-amber-300'
                                  : log.status === 'DUPLICATE'
                                  ? 'bg-amber-500/15 text-amber-300'
                                  : log.status === 'FAILED'
                                  ? 'bg-rose-500/15 text-rose-300'
                                  : 'bg-slate-700/60 text-slate-300'
                              }`}
                            >
                              {isPromo ? 'PROMO CAPTURADA' : log.status}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 truncate">
                            {log.fromAddress} • {new Date(log.receivedAt).toLocaleString()}
                          </p>
                          {log.matchedAccount && (
                            <p className="text-[11px] text-sky-300 mt-0.5 tabular-nums">
                              Cuenta: {log.matchedAccount.name}
                              {log.detectedLastFour ? ` (•••• ${log.detectedLastFour})` : ''}
                            </p>
                          )}
                          {log.errorMessage && (
                            <p className="text-[11px] text-amber-300 mt-0.5">{log.errorMessage}</p>
                          )}
                        </div>
                      </div>

                      {log.detectedAmount != null && (
                        <div className="text-right shrink-0">
                          <p
                            className={`text-xs font-bold tabular-nums ${
                              isPromo
                                ? 'text-amber-300'
                                : isIncome
                                ? 'text-emerald-400'
                                : 'text-rose-400'
                            }`}
                          >
                            {isPromo ? '~' : isIncome ? '+' : '-'}$
                            {Number(log.detectedAmount).toLocaleString('en-US', {
                              minimumFractionDigits: 2,
                            })}
                          </p>
                          <span className="text-[10px] text-slate-500">
                            {isPromo ? 'Ahorro est.' : log.detectedCurrency || ''}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: BANK EMAIL SIMULATOR */}
        {activeTab === 'simulate' && (
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400">
                Plantillas de prueba:
              </span>
              <button
                type="button"
                onClick={() => applySimTemplate('PURCHASE')}
                className="px-2.5 py-1 rounded-lg bg-[#162347] hover:bg-[#1D2D5A] border border-[#1E2B4D] text-xs font-semibold text-rose-300 cursor-pointer"
              >
                Consumo con Tarjeta
              </button>
              <button
                type="button"
                onClick={() => applySimTemplate('WITHDRAWAL')}
                className="px-2.5 py-1 rounded-lg bg-[#162347] hover:bg-[#1D2D5A] border border-[#1E2B4D] text-xs font-semibold text-amber-300 cursor-pointer"
              >
                Retiro Cuenta / Cajero
              </button>
              <button
                type="button"
                onClick={() => applySimTemplate('DEPOSIT')}
                className="px-2.5 py-1 rounded-lg bg-[#162347] hover:bg-[#1D2D5A] border border-[#1E2B4D] text-xs font-semibold text-emerald-300 cursor-pointer"
              >
                Depósito Recibido
              </button>
              <button
                type="button"
                onClick={() => applySimTemplate('PROMO')}
                className="px-2.5 py-1 rounded-lg bg-[#162347] hover:bg-[#1D2D5A] border border-amber-500/30 text-xs font-semibold text-amber-300 cursor-pointer"
              >
                Promo Cashback Bancario
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#0A1128] border border-[#1E2B4D] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-medium text-slate-400 uppercase mb-1">
                    Remitente (From)
                  </label>
                  <input
                    type="text"
                    value={simFrom}
                    onChange={(e) => setSimFrom(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#101A36] border border-[#1E2B4D] text-slate-100 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-slate-400 uppercase mb-1">
                    Asunto (Subject)
                  </label>
                  <input
                    type="text"
                    value={simSubject}
                    onChange={(e) => setSimSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#101A36] border border-[#1E2B4D] text-slate-100 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-medium text-slate-400 uppercase mb-1">
                  Contenido del Correo Bancario
                </label>
                <textarea
                  rows={4}
                  value={simBody}
                  onChange={(e) => setSimBody(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#101A36] border border-[#1E2B4D] text-slate-100 text-xs font-mono leading-relaxed"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSimulate(true)}
                  disabled={simLoading}
                  className="px-4 py-2 rounded-xl bg-[#162347] hover:bg-[#1D2D5A] border border-[#1E2B4D] text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Previsualizar Detección</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulate(false)}
                  disabled={simLoading}
                  className="flex-1 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-md"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {simLoading
                      ? 'Procesando...'
                      : 'Registrar Automáticamente Ahora'}
                  </span>
                </button>
              </div>
            </div>

            {simPreview && simPreview.kind === 'PROMOTION' && simPreview.parsedPromotion && (
              <div className="p-3.5 rounded-2xl bg-[#101A36] border border-amber-500/30 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Oportunidad Bancaria Detectada
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    Confianza: {Math.round((simPreview.parsedPromotion.confidence || 0) * 100)}%
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-100">
                  {simPreview.parsedPromotion.title}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {simPreview.opportunityProposal}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                  <div className="p-2 rounded-lg bg-[#0A1128] border border-[#1E2B4D]">
                    <span className="block text-[10px] text-slate-400">Beneficio</span>
                    <strong className="text-amber-300 tabular-nums">
                      {simPreview.parsedPromotion.benefitValue != null
                        ? `${simPreview.parsedPromotion.benefitValue}${simPreview.parsedPromotion.benefitUnit === 'PERCENT' ? '%' : simPreview.parsedPromotion.benefitUnit === 'MULTIPLIER' ? 'x' : ''}`
                        : ''}{' '}
                      {simPreview.parsedPromotion.promoType}
                    </strong>
                  </div>
                  <div className="p-2 rounded-lg bg-[#0A1128] border border-[#1E2B4D]">
                    <span className="block text-[10px] text-slate-400">Ahorro Estimado</span>
                    <strong className="text-emerald-400 tabular-nums">
                      {simPreview.estimatedSavings != null
                        ? `~$${Number(simPreview.estimatedSavings).toFixed(2)}`
                        : 'Según consumo'}
                    </strong>
                  </div>
                  <div className="p-2 rounded-lg bg-[#0A1128] border border-[#1E2B4D] col-span-2 sm:col-span-1">
                    <span className="block text-[10px] text-slate-400">Tarjeta Sugerida</span>
                    <strong className="text-sky-300 truncate block">
                      {simPreview.matchedAccount?.name || simPreview.parsedPromotion.cardHint || 'Participante'}
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {simPreview?.parsed && simPreview.kind !== 'PROMOTION' && (
              <div className="p-3.5 rounded-2xl bg-[#101A36] border border-emerald-500/30 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    Resultado del Parser Inteligente
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    Confianza: {Math.round((simPreview.parsed.confidence || 0) * 100)}%
                  </span>
                </div>

                {simPreview.parsed.isBankingTransaction ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    <div className="p-2 rounded-lg bg-[#0A1128] border border-[#1E2B4D]">
                      <span className="block text-[10px] text-slate-400">Tipo</span>
                      <strong
                        className={
                          simPreview.parsed.type === 'INCOME'
                            ? 'text-emerald-400'
                            : 'text-rose-400'
                        }
                      >
                        {simPreview.parsed.type === 'INCOME' ? 'INGRESO (+)' : 'GASTO (-)'}
                      </strong>
                    </div>
                    <div className="p-2 rounded-lg bg-[#0A1128] border border-[#1E2B4D]">
                      <span className="block text-[10px] text-slate-400">Monto</span>
                      <strong className="text-slate-100 tabular-nums">
                        ${Number(simPreview.parsed.amount).toFixed(2)}{' '}
                        {simPreview.parsed.currency || ''}
                      </strong>
                    </div>
                    <div className="p-2 rounded-lg bg-[#0A1128] border border-[#1E2B4D]">
                      <span className="block text-[10px] text-slate-400">Cuenta Asignada</span>
                      <strong className="text-sky-300 truncate block">
                        {simPreview.matchedAccount?.name || 'Sin cuenta'}
                      </strong>
                    </div>
                    <div className="p-2 rounded-lg bg-[#0A1128] border border-[#1E2B4D]">
                      <span className="block text-[10px] text-slate-400">Categoría</span>
                      <strong className="text-slate-200 truncate block">
                        {simPreview.matchedCategory?.name || 'General'}
                      </strong>
                    </div>
                  </div>
                ) : (
                  <p className="text-amber-300 text-xs">
                    Ignorado: {simPreview.parsed.ignoreReason}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
