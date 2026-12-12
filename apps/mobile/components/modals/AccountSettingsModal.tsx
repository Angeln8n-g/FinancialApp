import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  Share,
  Platform,
} from 'react-native';
import { KeyboardAwareModal } from '@/components/KeyboardAwareModal';
import { useRouter } from 'expo-router';
import {
  X,
  Palette,
  Download,
  Trash2,
  ShieldCheck,
  LogOut,
  Server,
  Check,
  AlertTriangle,
  User as UserIcon,
} from 'lucide-react-native';
import { useTheme, ThemeId, AppTheme } from '@/contexts/ThemeContext';
import {
  fetchWithAuth,
  getApiUrl,
  setApiUrl,
  setAuthToken,
  setUser,
  setHousehold,
  getUser,
  getHousehold,
} from '@/constants/Api';

interface AccountSettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function AccountSettingsModal({ visible, onClose }: AccountSettingsModalProps) {
  const router = useRouter();
  const { theme, themeId, themes, setTheme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const user = getUser();
  const household = getHousehold();

  const [exporting, setExporting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [apiUrlInput, setApiUrlInput] = useState(getApiUrl());
  const [savingUrl, setSavingUrl] = useState(false);

  const handleExportData = async () => {
    setExporting(true);
    try {
      const res = await fetchWithAuth('/api/auth/export-data');
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'No se pudieron exportar tus datos.');

      const jsonStr = JSON.stringify(data, null, 2);
      const dateStr = new Date().toISOString().split('T')[0];

      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `hogariq-datos-financieros-${dateStr}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        await Share.share({
          title: `Respaldo HogarIQ (${dateStr})`,
          message: jsonStr,
        });
      }
      Alert.alert('Respaldo Generado', 'Tus datos financieros fueron exportados en formato JSON.');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Error al exportar datos.');
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!passwordConfirm.trim()) {
      Alert.alert('Contraseña Requerida', 'Ingresa tu contraseña actual para confirmar la eliminación.');
      return;
    }

    setDeleting(true);
    try {
      const res = await fetchWithAuth('/api/auth/account', {
        method: 'DELETE',
        body: JSON.stringify({ passwordConfirm }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'No se pudo eliminar la cuenta.');

      setAuthToken(null);
      setUser(null);
      setHousehold(null);
      onClose();
      Alert.alert('Cuenta Eliminada', 'Tu cuenta y registros personales han sido eliminados permanentemente.');
      router.replace('/login' as any);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Error al eliminar la cuenta.');
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveApiUrl = () => {
    let clean = apiUrlInput.trim();
    if (!clean) return;
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
      clean = `https://${clean}`;
    }
    setSavingUrl(true);
    setApiUrl(clean);
    setTimeout(() => {
      setSavingUrl(false);
      Alert.alert('Servidor Actualizado', `Se usará ${clean} para las próximas peticiones.`);
    }, 200);
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setHousehold(null);
    onClose();
    router.replace('/login' as any);
  };

  return (
    <KeyboardAwareModal visible={visible} onRequestClose={onClose} overlayStyle={styles.overlay}>
      <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={[styles.avatar, { backgroundColor: theme.primaryMuted }]}>
                <UserIcon size={18} color={theme.primary} />
              </View>
              <View>
                <Text style={styles.title}>{user?.fullName || 'Mi Cuenta'}</Text>
                <Text style={styles.subtitle}>
                  {user?.email || ''} {household?.name ? `• ${household.name}` : ''}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={theme.foregroundMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
            {/* Selector de Temas */}
            <View style={styles.section}>
              <View style={styles.sectionTitleRow}>
                <Palette size={16} color={theme.primary} />
                <Text style={styles.sectionTitle}>Apariencia (5 Universos Visuales)</Text>
              </View>
              <View style={{ gap: 8 }}>
                {themes.map((t) => {
                  const active = t.id === themeId;
                  return (
                    <TouchableOpacity
                      key={t.id}
                      onPress={() => setTheme(t.id as ThemeId)}
                      style={[
                        styles.themeRow,
                        active && { borderColor: theme.primary, backgroundColor: theme.primaryMuted },
                      ]}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <View
                          style={[
                            styles.swatch,
                            { backgroundColor: t.background, borderColor: t.primary },
                          ]}
                        >
                          <View style={[styles.swatchDot, { backgroundColor: t.primary }]} />
                        </View>
                        <View>
                          <Text style={styles.themeName}>{t.name}</Text>
                          <Text style={styles.themeMeta}>
                            {t.isLight ? 'Modo Claro Ejecutivo' : 'Modo Oscuro'}
                          </Text>
                        </View>
                      </View>
                      {active && <Check size={18} color={theme.primary} />}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Privacidad & GDPR */}
            <View style={styles.section}>
              <View style={styles.sectionTitleRow}>
                <ShieldCheck size={16} color={theme.income} />
                <Text style={styles.sectionTitle}>Privacidad y Soberanía de Datos</Text>
              </View>

              <TouchableOpacity
                onPress={handleExportData}
                disabled={exporting}
                style={styles.actionBtn}
              >
                {exporting ? (
                  <ActivityIndicator size="small" color={theme.primary} />
                ) : (
                  <Download size={16} color={theme.primary} />
                )}
                <Text style={styles.actionBtnText}>
                  {exporting ? 'Exportando JSON...' : 'Exportar Mis Datos (JSON GDPR)'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  onClose();
                  router.push('/privacy' as any);
                }}
                style={styles.actionBtn}
              >
                <ShieldCheck size={16} color={theme.info} />
                <Text style={styles.actionBtnText}>Ver Políticas de Privacidad</Text>
              </TouchableOpacity>
            </View>

            {/* Servidor API */}
            <View style={styles.section}>
              <View style={styles.sectionTitleRow}>
                <Server size={16} color={theme.info} />
                <Text style={styles.sectionTitle}>Servidor API Backend</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={apiUrlInput}
                  onChangeText={setApiUrlInput}
                  placeholder="https://api-hogariq.kasino21.com"
                  placeholderTextColor={theme.foregroundSubtle}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  onPress={handleSaveApiUrl}
                  disabled={savingUrl}
                  style={[styles.saveSmallBtn, { backgroundColor: theme.primary }]}
                >
                  <Text style={styles.saveSmallBtnText}>Guardar</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Zona de Peligro */}
            <View style={[styles.section, { borderColor: theme.expense }]}>
              <View style={styles.sectionTitleRow}>
                <AlertTriangle size={16} color={theme.expense} />
                <Text style={[styles.sectionTitle, { color: theme.expense }]}>
                  Zona de Peligro (Derecho al Olvido)
                </Text>
              </View>

              {!showDeleteConfirm ? (
                <TouchableOpacity
                  onPress={() => setShowDeleteConfirm(true)}
                  style={[styles.dangerBtn, { backgroundColor: theme.expenseBg }]}
                >
                  <Trash2 size={16} color={theme.expense} />
                  <Text style={[styles.dangerBtnText, { color: theme.expense }]}>
                    Eliminar Mi Cuenta Permanentemente
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={{ gap: 10 }}>
                  <Text style={{ fontSize: 12, color: theme.foregroundMuted, lineHeight: 17 }}>
                    Esta acción purga tu cuenta y no se puede deshacer. Ingresa tu contraseña para confirmar:
                  </Text>
                  <TextInput
                    style={[styles.input, { borderColor: theme.expense }]}
                    value={passwordConfirm}
                    onChangeText={setPasswordConfirm}
                    placeholder="Tu contraseña actual"
                    placeholderTextColor={theme.foregroundSubtle}
                    secureTextEntry
                  />
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity
                      onPress={() => {
                        setShowDeleteConfirm(false);
                        setPasswordConfirm('');
                      }}
                      style={[styles.actionBtn, { flex: 1, justifyContent: 'center' }]}
                    >
                      <Text style={styles.actionBtnText}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleDeleteAccount}
                      disabled={deleting}
                      style={[
                        styles.dangerBtn,
                        { flex: 1, justifyContent: 'center', backgroundColor: theme.expense },
                      ]}
                    >
                      {deleting ? (
                        <ActivityIndicator size="small" color="#FFF" />
                      ) : (
                        <Text style={[styles.dangerBtnText, { color: '#FFF' }]}>Confirmar Baja</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {/* Cerrar Sesión */}
            <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
              <LogOut size={16} color={theme.foreground} />
              <Text style={styles.logoutBtnText}>Cerrar Sesión</Text>
            </TouchableOpacity>
          </ScrollView>
      </View>
    </KeyboardAwareModal>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.65)',
      justifyContent: 'flex-end',
    },
    sheet: {
      backgroundColor: theme.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: '90%',
      borderTopWidth: 1,
      borderColor: theme.border,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 18,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    avatar: {
      width: 38,
      height: 38,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: { fontSize: 16, fontWeight: '800', color: theme.foreground },
    subtitle: { fontSize: 12, color: theme.foregroundMuted },
    closeBtn: {
      padding: 8,
      borderRadius: 10,
      backgroundColor: theme.surfaceElevated,
    },
    body: { padding: 16, gap: 14, paddingBottom: 34 },
    section: {
      backgroundColor: theme.background,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
      borderColor: theme.border,
      gap: 10,
    },
    sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    sectionTitle: { fontSize: 13, fontWeight: '700', color: theme.foreground },
    themeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surface,
    },
    swatch: {
      width: 28,
      height: 28,
      borderRadius: 8,
      borderWidth: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    swatchDot: { width: 10, height: 10, borderRadius: 5 },
    themeName: { fontSize: 13, fontWeight: '700', color: theme.foreground },
    themeMeta: { fontSize: 11, color: theme.foregroundMuted },
    actionBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: 12,
      borderRadius: 12,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    actionBtnText: { fontSize: 13, fontWeight: '600', color: theme.foreground },
    input: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 13,
      color: theme.foreground,
    },
    saveSmallBtn: {
      paddingHorizontal: 14,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    saveSmallBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
    dangerBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 12,
      borderRadius: 12,
    },
    dangerBtnText: { fontSize: 13, fontWeight: '700' },
    logoutBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      padding: 14,
      borderRadius: 14,
      backgroundColor: theme.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.border,
    },
    logoutBtnText: { fontSize: 14, fontWeight: '700', color: theme.foreground },
  });
