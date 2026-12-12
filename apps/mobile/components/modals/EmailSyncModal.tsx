import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Linking,
  Switch,
} from 'react-native';
import { KeyboardAwareModal } from '@/components/KeyboardAwareModal';
import {
  Mail,
  X,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Pause,
  Play,
  Trash2,
  Eye,
  EyeOff,
  Radio,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  Send,
  Clock,
} from 'lucide-react-native';
import { fetchWithAuth } from '@/constants/Api';
import { useTheme, AppTheme } from '@/contexts/ThemeContext';

interface EmailSyncModalProps {
  visible: boolean;
  onClose: () => void;
  accounts: any[];
  onSynced?: () => void;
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
    label: 'Gmail / Workspace',
    imapHost: 'imap.gmail.com',
    imapPort: 993,
    imapSecure: true,
    domains: ['gmail.com', 'googlemail.com'],
    appPasswordGuideUrl: 'https://myaccount.google.com/apppasswords',
    steps: [
      'Activa la Verificación en 2 pasos en tu Cuenta de Google.',
      'Entra a Seguridad > Contraseñas de aplicaciones (App Passwords).',
      'Crea una contraseña llamada "HogarIQ" y copia los 16 caracteres.',
      'Asegúrate de tener IMAP habilitado en Configuración de Gmail.',
    ],
  },
  {
    id: 'OUTLOOK',
    label: 'Outlook / Hotmail',
    imapHost: 'outlook.office365.com',
    imapPort: 993,
    imapSecure: true,
    domains: ['outlook.com', 'hotmail.com', 'live.com', 'msn.com'],
    appPasswordGuideUrl: 'https://account.live.com/proofs/manage/additional',
    steps: [
      'Ingresa a Seguridad de tu cuenta Microsoft.',
      'Activa la verificación en dos pasos.',
      'En "Contraseñas de aplicación", genera una clave para HogarIQ.',
    ],
  },
  {
    id: 'ICLOUD',
    label: 'iCloud Mail',
    imapHost: 'imap.mail.me.com',
    imapPort: 993,
    imapSecure: true,
    domains: ['icloud.com', 'me.com', 'mac.com'],
    appPasswordGuideUrl: 'https://appleid.apple.com/account/manage',
    steps: [
      'Inicia sesión en appleid.apple.com.',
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
      'Selecciona "Generar contraseña de aplicación".',
    ],
  },
  {
    id: 'CUSTOM',
    label: 'Otro IMAP',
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
  visible,
  onClose,
  accounts,
  onSynced,
}: EmailSyncModalProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [activeTab, setActiveTab] = useState<'connect' | 'logs' | 'simulate'>('connect');
  const [presets, setPresets] = useState<ProviderPreset[]>(DEFAULT_PRESETS);
  const [connections, setConnections] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(false);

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

  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [simFrom, setSimFrom] = useState('notificaciones@banreservas.com');
  const [simSubject, setSimSubject] = useState('Notificación de Consumo Tarjeta *4521');
  const [simBody, setSimBody] = useState(
    'Estimado cliente, se ha realizado un consumo con su tarjeta de crédito terminada en 4521.\nComercio: SUPERMERCADO NACIONAL\nMonto: $64.50 USD',
  );
  const [simLoading, setSimLoading] = useState(false);
  const [simPreview, setSimPreview] = useState<any>(null);

  const adultAccounts = (accounts || []).filter((a) => !a.isChildAccount);
  const configuredBankAccounts = adultAccounts.filter((a) => a.lastFourDigits || a.institutionName);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [presetRes, connRes, logRes] = await Promise.all([
        fetchWithAuth('/api/email-sync/presets')
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        fetchWithAuth('/api/email-sync/connections')
          .then((r) => (r.ok ? r.json() : []))
          .catch(() => []),
        fetchWithAuth('/api/email-sync/logs')
          .then((r) => (r.ok ? r.json() : []))
          .catch(() => []),
      ]);
      if (presetRes?.presets?.length) setPresets(presetRes.presets);
      setConnections(Array.isArray(connRes) ? connRes : []);
      setLogs(Array.isArray(logRes) ? logRes : []);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    setFeedback(null);
    loadAll();
  }, [visible, loadAll]);

  useEffect(() => {
    if (adultAccounts.length > 0 && !defaultAccountId) {
      setDefaultAccountId(adultAccounts[0].id);
    }
  }, [adultAccounts, defaultAccountId]);

  const selectedPreset = presets.find((p) => p.id === providerPreset) || DEFAULT_PRESETS[0];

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
      const r = await fetchWithAuth('/api/email-sync/test-connection', {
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
      const res = await r.json();
      if (!r.ok) throw new Error(res.message || 'Error probando la conexión IMAP.');
      setFeedback({ type: 'ok', text: res.message || 'Conexión IMAP verificada correctamente.' });
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Error probando la conexión IMAP.' });
    } finally {
      setTesting(false);
    }
  };

  const handleCreateConnection = async () => {
    if (!emailAddress.trim() || !appPassword.trim()) {
      setFeedback({ type: 'err', text: 'Ingresa el correo y la contraseña de aplicación IMAP.' });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const r = await fetchWithAuth('/api/email-sync/connections', {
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
      const data = await r.json();
      if (!r.ok) throw new Error(data.message || 'No se pudo conectar el correo.');
      setAppPassword('');
      setFeedback({
        type: 'ok',
        text: 'Correo conectado. El listener IMAP en tiempo real ya está escuchando alertas bancarias.',
      });
      await loadAll();
      onSynced?.();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'No se pudo conectar el correo.' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleConnection = async (conn: any) => {
    try {
      const r = await fetchWithAuth(`/api/email-sync/connections/${conn.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !conn.isActive }),
      });
      if (!r.ok) throw new Error('Error cambiando el estado.');
      await loadAll();
      onSynced?.();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Error cambiando el estado.' });
    }
  };

  const handleDeleteConnection = (conn: any) => {
    Alert.alert('Desconectar Correo', `¿Desconectar ${conn.emailAddress}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Desconectar',
        style: 'destructive',
        onPress: async () => {
          try {
            const r = await fetchWithAuth(`/api/email-sync/connections/${conn.id}`, {
              method: 'DELETE',
            });
            if (!r.ok) throw new Error('Error desconectando el correo.');
            await loadAll();
            onSynced?.();
          } catch (err: any) {
            setFeedback({ type: 'err', text: err?.message || 'Error desconectando.' });
          }
        },
      },
    ]);
  };

  const handleSyncNow = async (conn: any) => {
    setSyncingId(conn.id);
    setFeedback(null);
    try {
      const r = await fetchWithAuth(`/api/email-sync/connections/${conn.id}/sync-now`, {
        method: 'POST',
        body: JSON.stringify({ lookbackHours: 24 }),
      });
      const res = await r.json();
      if (!r.ok) throw new Error(res.message || 'Error escaneando correos.');
      setFeedback({
        type: 'ok',
        text: `Escaneo 24h: ${res.scannedCount} leídos, ${res.processedCount} registrados, ${res.duplicateCount} duplicados omitidos.`,
      });
      await loadAll();
      if (res.processedCount > 0) onSynced?.();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Error escaneando correos recientes.' });
    } finally {
      setSyncingId(null);
    }
  };

  const applySimTemplate = (kind: 'PURCHASE' | 'WITHDRAWAL' | 'DEPOSIT') => {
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
      const r = await fetchWithAuth('/api/email-sync/simulate', {
        method: 'POST',
        body: JSON.stringify({
          fromAddress: simFrom,
          subject: simSubject,
          body: simBody,
          dryRun,
        }),
      });
      const res = await r.json();
      if (!r.ok) throw new Error(res.message || 'Error procesando el correo simulado.');
      setSimPreview(res);
      if (!dryRun) {
        setFeedback({
          type: 'ok',
          text: `Operación registrada automáticamente en "${res.matchedAccount?.name || 'Cuenta'}".`,
        });
        await loadAll();
        onSynced?.();
      }
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Error procesando el correo simulado.' });
    } finally {
      setSimLoading(false);
    }
  };

  return (
    <KeyboardAwareModal visible={visible} onRequestClose={onClose} overlayStyle={styles.overlay}>
      <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={[styles.iconBadge, { backgroundColor: theme.primaryMuted }]}>
                <Mail size={18} color={theme.primary} />
              </View>
              <View>
                <Text style={styles.title}>Sincronización Bancaria por Email</Text>
                <Text style={styles.subtitle}>Listener IMAP en tiempo real</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={theme.foregroundMuted} />
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View style={styles.tabBar}>
            {[
              { id: 'connect', label: `Conectar (${connections.length})` },
              { id: 'logs', label: `Historial (${logs.length})` },
              { id: 'simulate', label: 'Simulador' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id as any)}
                  style={[
                    styles.tabBtn,
                    active && { backgroundColor: theme.primaryMuted, borderColor: theme.primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      { color: active ? theme.primary : theme.foregroundMuted },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
            {feedback && (
              <View
                style={[
                  styles.feedbackBox,
                  {
                    backgroundColor: feedback.type === 'ok' ? theme.incomeBg : theme.expenseBg,
                    borderColor: feedback.type === 'ok' ? theme.income : theme.expense,
                  },
                ]}
              >
                {feedback.type === 'ok' ? (
                  <CheckCircle2 size={16} color={theme.income} />
                ) : (
                  <AlertTriangle size={16} color={theme.expense} />
                )}
                <Text
                  style={{
                    flex: 1,
                    fontSize: 12,
                    fontWeight: '600',
                    color: feedback.type === 'ok' ? theme.income : theme.expense,
                  }}
                >
                  {feedback.text}
                </Text>
              </View>
            )}

            {activeTab === 'connect' && (
              <View style={{ gap: 14 }}>
                {/* Conexiones Activas */}
                {connections.length > 0 && (
                  <View style={styles.card}>
                    <Text style={styles.cardTitle}>Bandejas Conectadas</Text>
                    {connections.map((conn) => (
                      <View key={conn.id} style={styles.connItem}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.connEmail}>{conn.emailAddress}</Text>
                          <Text style={styles.connMeta}>
                            {conn.providerPreset} • {conn.status || (conn.isActive ? 'CONNECTED' : 'PAUSED')}
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: 6 }}>
                          <TouchableOpacity
                            onPress={() => handleSyncNow(conn)}
                            disabled={syncingId === conn.id}
                            style={styles.smallIconBtn}
                          >
                            {syncingId === conn.id ? (
                              <ActivityIndicator size="small" color={theme.primary} />
                            ) : (
                              <RefreshCw size={15} color={theme.primary} />
                            )}
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => handleToggleConnection(conn)}
                            style={styles.smallIconBtn}
                          >
                            {conn.isActive ? (
                              <Pause size={15} color={theme.warning} />
                            ) : (
                              <Play size={15} color={theme.income} />
                            )}
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => handleDeleteConnection(conn)}
                            style={styles.smallIconBtn}
                          >
                            <Trash2 size={15} color={theme.expense} />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}
                  </View>
                )}

                {/* Nueva Conexión */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Conectar Nuevo Correo</Text>

                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      {presets.map((p) => {
                        const active = providerPreset === p.id;
                        return (
                          <TouchableOpacity
                            key={p.id}
                            onPress={() => handleProviderChange(p.id)}
                            style={[
                              styles.chip,
                              active && {
                                backgroundColor: theme.primaryMuted,
                                borderColor: theme.primary,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.chipText,
                                { color: active ? theme.primary : theme.foregroundMuted },
                              ]}
                            >
                              {p.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </ScrollView>

                  <Text style={styles.label}>Correo Electrónico</Text>
                  <TextInput
                    style={styles.input}
                    value={emailAddress}
                    onChangeText={handleEmailChange}
                    placeholder="ejemplo@gmail.com"
                    placeholderTextColor={theme.foregroundSubtle}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />

                  <Text style={styles.label}>Contraseña de Aplicación (App Password)</Text>
                  <View style={styles.passwordWrap}>
                    <TextInput
                      style={[styles.input, { flex: 1, borderWidth: 0 }]}
                      value={appPassword}
                      onChangeText={setAppPassword}
                      placeholder="xxxx xxxx xxxx xxxx"
                      placeholderTextColor={theme.foregroundSubtle}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={{ padding: 10 }}
                    >
                      {showPassword ? (
                        <EyeOff size={16} color={theme.foregroundMuted} />
                      ) : (
                        <Eye size={16} color={theme.foregroundMuted} />
                      )}
                    </TouchableOpacity>
                  </View>

                  {/* Guía rápida */}
                  <TouchableOpacity
                    onPress={() => setShowGuide(!showGuide)}
                    style={styles.collapseHeader}
                  >
                    <Text style={[styles.collapseText, { color: theme.info }]}>
                      ¿Cómo obtener tu App Password ({selectedPreset.label})?
                    </Text>
                    {showGuide ? (
                      <ChevronUp size={16} color={theme.info} />
                    ) : (
                      <ChevronDown size={16} color={theme.info} />
                    )}
                  </TouchableOpacity>

                  {showGuide && (
                    <View style={styles.guideBox}>
                      {selectedPreset.steps.map((s, idx) => (
                        <Text key={idx} style={styles.guideStep}>
                          {idx + 1}. {s}
                        </Text>
                      ))}
                      {!!selectedPreset.appPasswordGuideUrl && (
                        <TouchableOpacity
                          onPress={() => Linking.openURL(selectedPreset.appPasswordGuideUrl)}
                          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}
                        >
                          <ExternalLink size={13} color={theme.primary} />
                          <Text style={{ fontSize: 12, fontWeight: '700', color: theme.primary }}>
                            Abrir configuración de proveedor
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}

                  {/* Cuenta por defecto */}
                  {adultAccounts.length > 0 && (
                    <>
                      <Text style={styles.label}>Cuenta por Defecto</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          {adultAccounts.map((acc) => {
                            const active = defaultAccountId === acc.id;
                            return (
                              <TouchableOpacity
                                key={acc.id}
                                onPress={() => setDefaultAccountId(acc.id)}
                                style={[
                                  styles.chip,
                                  active && {
                                    backgroundColor: theme.primaryMuted,
                                    borderColor: theme.primary,
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.chipText,
                                    { color: active ? theme.primary : theme.foregroundMuted },
                                  ]}
                                >
                                  {acc.name}
                                </Text>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      </ScrollView>
                    </>
                  )}

                  {/* Opciones Avanzadas */}
                  <TouchableOpacity
                    onPress={() => setShowAdvanced(!showAdvanced)}
                    style={styles.collapseHeader}
                  >
                    <Text style={[styles.collapseText, { color: theme.foregroundMuted }]}>
                      Opciones Avanzadas IMAP
                    </Text>
                    {showAdvanced ? (
                      <ChevronUp size={16} color={theme.foregroundMuted} />
                    ) : (
                      <ChevronDown size={16} color={theme.foregroundMuted} />
                    )}
                  </TouchableOpacity>

                  {showAdvanced && (
                    <View style={{ gap: 8 }}>
                      <TextInput
                        style={styles.input}
                        value={imapHost}
                        onChangeText={setImapHost}
                        placeholder="imap.servidor.com"
                        placeholderTextColor={theme.foregroundSubtle}
                        autoCapitalize="none"
                      />
                      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                        <TextInput
                          style={[styles.input, { flex: 1 }]}
                          value={imapPort}
                          onChangeText={setImapPort}
                          placeholder="993"
                          keyboardType="numeric"
                        />
                        <TextInput
                          style={[styles.input, { flex: 1 }]}
                          value={mailboxFolder}
                          onChangeText={setMailboxFolder}
                          placeholder="INBOX"
                        />
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          <Text style={{ fontSize: 11, color: theme.foregroundMuted }}>SSL</Text>
                          <Switch value={imapSecure} onValueChange={setImapSecure} />
                        </View>
                      </View>
                      <TextInput
                        style={styles.input}
                        value={senderFilter}
                        onChangeText={setSenderFilter}
                        placeholder="Filtro remitentes (opcional, ej. banco.com)"
                        placeholderTextColor={theme.foregroundSubtle}
                        autoCapitalize="none"
                      />
                    </View>
                  )}

                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
                    <TouchableOpacity
                      onPress={handleTestConnection}
                      disabled={testing}
                      style={[styles.secondaryBtn, { flex: 1 }]}
                    >
                      {testing ? (
                        <ActivityIndicator size="small" color={theme.foreground} />
                      ) : (
                        <Radio size={15} color={theme.info} />
                      )}
                      <Text style={styles.secondaryBtnText}>Probar IMAP</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={handleCreateConnection}
                      disabled={saving}
                      style={[styles.primaryBtn, { flex: 1, backgroundColor: theme.primary }]}
                    >
                      {saving ? (
                        <ActivityIndicator size="small" color="#FFF" />
                      ) : (
                        <Text style={styles.primaryBtnText}>Conectar</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}

            {activeTab === 'logs' && (
              <View style={{ gap: 10 }}>
                {loadingData ? (
                  <ActivityIndicator color={theme.primary} />
                ) : logs.length === 0 ? (
                  <View style={styles.card}>
                    <Text style={{ color: theme.foregroundMuted, textAlign: 'center', fontSize: 13 }}>
                      Aún no hay correos procesados en el historial.
                    </Text>
                  </View>
                ) : (
                  logs.map((log, i) => (
                    <View key={log.id || i} style={styles.card}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={[styles.connEmail, { flex: 1 }]} numberOfLines={1}>
                          {log.subject || log.fromAddress || 'Alerta bancaria'}
                        </Text>
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: '700',
                            color:
                              log.status === 'PROCESSED'
                                ? theme.income
                                : log.status === 'ERROR'
                                ? theme.expense
                                : theme.foregroundMuted,
                          }}
                        >
                          {log.status}
                        </Text>
                      </View>
                      <Text style={styles.connMeta}>{log.fromAddress}</Text>
                      {log.createdAt && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          <Clock size={11} color={theme.foregroundSubtle} />
                          <Text style={{ fontSize: 11, color: theme.foregroundSubtle }}>
                            {new Date(log.createdAt).toLocaleString()}
                          </Text>
                        </View>
                      )}
                    </View>
                  ))
                )}
              </View>
            )}

            {activeTab === 'simulate' && (
              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <FlaskConical size={16} color={theme.primary} />
                  <Text style={styles.cardTitle}>Simulador de Alerta Bancaria</Text>
                </View>

                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {(['PURCHASE', 'WITHDRAWAL', 'DEPOSIT'] as const).map((kind) => (
                    <TouchableOpacity
                      key={kind}
                      onPress={() => applySimTemplate(kind)}
                      style={[styles.chip, { flex: 1, alignItems: 'center' }]}
                    >
                      <Text style={styles.chipText}>
                        {kind === 'PURCHASE' ? 'Compra' : kind === 'WITHDRAWAL' ? 'Retiro' : 'Depósito'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.label}>Remitente</Text>
                <TextInput style={styles.input} value={simFrom} onChangeText={setSimFrom} />

                <Text style={styles.label}>Asunto</Text>
                <TextInput style={styles.input} value={simSubject} onChangeText={setSimSubject} />

                <Text style={styles.label}>Cuerpo del Correo</Text>
                <TextInput
                  style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }]}
                  value={simBody}
                  onChangeText={setSimBody}
                  multiline
                />

                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TouchableOpacity
                    onPress={() => handleSimulate(true)}
                    disabled={simLoading}
                    style={[styles.secondaryBtn, { flex: 1 }]}
                  >
                    <Text style={styles.secondaryBtnText}>Previsualizar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleSimulate(false)}
                    disabled={simLoading}
                    style={[styles.primaryBtn, { flex: 1, backgroundColor: theme.primary }]}
                  >
                    {simLoading ? (
                      <ActivityIndicator size="small" color="#FFF" />
                    ) : (
                      <>
                        <Send size={14} color="#FFF" />
                        <Text style={styles.primaryBtnText}>Registrar</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>

                {simPreview && (
                  <View style={styles.guideBox}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: theme.foreground }}>
                      Resultado del Análisis:
                    </Text>
                    <Text style={styles.guideStep}>
                      Tipo: {simPreview.parsed?.type || '—'} • Monto: {simPreview.parsed?.amount || '—'}{' '}
                      {simPreview.parsed?.currency || ''}
                    </Text>
                    <Text style={styles.guideStep}>
                      Comercio/Desc: {simPreview.parsed?.merchant || simPreview.parsed?.description || '—'}
                    </Text>
                    <Text style={styles.guideStep}>
                      Cuenta detectada: {simPreview.matchedAccount?.name || 'Por defecto'}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </ScrollView>
      </View>
    </KeyboardAwareModal>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
    sheet: {
      backgroundColor: theme.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: '92%',
      borderTopWidth: 1,
      borderColor: theme.border,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    iconBadge: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 15, fontWeight: '800', color: theme.foreground },
    subtitle: { fontSize: 11, color: theme.foregroundMuted },
    closeBtn: { padding: 8, borderRadius: 10, backgroundColor: theme.surfaceElevated },
    tabBar: {
      flexDirection: 'row',
      gap: 8,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    tabBtn: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: 'center',
    },
    tabText: { fontSize: 12, fontWeight: '700' },
    body: { padding: 16, gap: 14, paddingBottom: 36 },
    feedbackBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
    },
    card: {
      backgroundColor: theme.background,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
      borderColor: theme.border,
      gap: 10,
    },
    cardTitle: { fontSize: 14, fontWeight: '700', color: theme.foreground },
    connItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 10,
      borderRadius: 12,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    connEmail: { fontSize: 13, fontWeight: '700', color: theme.foreground },
    connMeta: { fontSize: 11, color: theme.foregroundMuted },
    smallIconBtn: {
      padding: 8,
      borderRadius: 8,
      backgroundColor: theme.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.border,
    },
    chip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surface,
    },
    chipText: { fontSize: 12, fontWeight: '600', color: theme.foregroundMuted },
    label: { fontSize: 11, fontWeight: '700', color: theme.foregroundMuted, textTransform: 'uppercase' },
    input: {
      backgroundColor: theme.surface,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 13,
      color: theme.foreground,
    },
    passwordWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.border,
    },
    collapseHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
    collapseText: { fontSize: 12, fontWeight: '600' },
    guideBox: {
      padding: 12,
      borderRadius: 12,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      gap: 4,
    },
    guideStep: { fontSize: 12, color: theme.foregroundMuted, lineHeight: 17 },
    secondaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surface,
    },
    secondaryBtnText: { fontSize: 13, fontWeight: '700', color: theme.foreground },
    primaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 12,
      borderRadius: 12,
    },
    primaryBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  });
