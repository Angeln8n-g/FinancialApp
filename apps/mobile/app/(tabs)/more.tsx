import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Gem,
  Users,
  BarChart3,
  Mail,
  FileSpreadsheet,
  Send,
  UserCog,
  ChevronRight,
  Palette,
  ShieldCheck,
} from 'lucide-react-native';
import { useTheme, AppTheme } from '@/contexts/ThemeContext';
import { fetchWithAuth } from '@/constants/Api';
import EmailSyncModal from '@/components/modals/EmailSyncModal';
import ImportModal from '@/components/modals/ImportModal';
import TelegramBotModal from '@/components/modals/TelegramBotModal';
import AccountSettingsModal from '@/components/modals/AccountSettingsModal';

export default function MoreMenuScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [accounts, setAccounts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [showEmailSync, setShowEmailSync] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showTelegram, setShowTelegram] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const loadRefs = async () => {
    try {
      const [accRes, catRes] = await Promise.all([
        fetchWithAuth('/api/accounts').then((r) => (r.ok ? r.json() : [])).catch(() => []),
        fetchWithAuth('/api/categories').then((r) => (r.ok ? r.json() : [])).catch(() => []),
      ]);
      setAccounts(Array.isArray(accRes) ? accRes : []);
      setCategories(Array.isArray(catRes) ? catRes : []);
    } catch {}
  };

  useEffect(() => {
    loadRefs();
  }, []);

  const navItems = [
    {
      title: 'Patrimonio y Activos',
      subtitle: 'Valor neto, liquidez, bienes e inversiones',
      icon: Gem,
      color: theme.primary,
      onPress: () => router.push('/(tabs)/patrimony'),
    },
    {
      title: 'Familia y Splitwise',
      subtitle: 'Miembros, gastos compartidos, control parental y mesadas',
      icon: Users,
      color: theme.info,
      onPress: () => router.push('/(tabs)/family'),
    },
    {
      title: 'Reportes y Simulador',
      subtitle: 'Proyección 30/60d, salud financiera, CSV y PDF',
      icon: BarChart3,
      color: theme.income,
      onPress: () => router.push('/(tabs)/reports'),
    },
  ];

  const toolItems = [
    {
      title: 'Sincronización Bancaria por Email',
      subtitle: 'Listener IMAP en tiempo real para alertas bancarias',
      icon: Mail,
      color: theme.primary,
      onPress: () => setShowEmailSync(true),
    },
    {
      title: 'Importar Estado de Cuenta (CSV)',
      subtitle: 'Carga masiva con auto-categorización y anti-duplicados',
      icon: FileSpreadsheet,
      color: theme.income,
      onPress: () => setShowImport(true),
    },
    {
      title: 'Bot de Telegram',
      subtitle: 'Registra gastos rápidos desde Telegram',
      icon: Send,
      color: theme.info,
      onPress: () => setShowTelegram(true),
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Explorar y Herramientas</Text>
        <Text style={styles.pageSub}>Módulos avanzados, automatización y cuenta</Text>

        <Text style={styles.sectionLabel}>Módulos Financieros</Text>
        <View style={styles.cardGroup}>
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={idx}
                onPress={item.onPress}
                style={[styles.row, idx < navItems.length - 1 && styles.rowBorder]}
              >
                <View style={[styles.iconBox, { backgroundColor: `${item.color}18` }]}>
                  <Icon size={20} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>{item.title}</Text>
                  <Text style={styles.rowSub}>{item.subtitle}</Text>
                </View>
                <ChevronRight size={18} color={theme.foregroundSubtle} />
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionLabel}>Captura Automática</Text>
        <View style={styles.cardGroup}>
          {toolItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={idx}
                onPress={item.onPress}
                style={[styles.row, idx < toolItems.length - 1 && styles.rowBorder]}
              >
                <View style={[styles.iconBox, { backgroundColor: `${item.color}18` }]}>
                  <Icon size={20} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>{item.title}</Text>
                  <Text style={styles.rowSub}>{item.subtitle}</Text>
                </View>
                <ChevronRight size={18} color={theme.foregroundSubtle} />
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionLabel}>Cuenta, Tema y Privacidad</Text>
        <View style={styles.cardGroup}>
          <TouchableOpacity onPress={() => setShowSettings(true)} style={[styles.row, styles.rowBorder]}>
            <View style={[styles.iconBox, { backgroundColor: theme.primaryMuted }]}>
              <Palette size={20} color={theme.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Mi Cuenta, Temas (5) y GDPR</Text>
              <Text style={styles.rowSub}>
                Tema actual: {theme.name} • Exportar JSON o baja
              </Text>
            </View>
            <ChevronRight size={18} color={theme.foregroundSubtle} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/privacy' as any)}
            style={styles.row}
          >
            <View style={[styles.iconBox, { backgroundColor: theme.incomeBg }]}>
              <ShieldCheck size={20} color={theme.income} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Políticas de Privacidad</Text>
              <Text style={styles.rowSub}>Soberanía de datos y seguridad familiar</Text>
            </View>
            <ChevronRight size={18} color={theme.foregroundSubtle} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      <EmailSyncModal
        visible={showEmailSync}
        onClose={() => setShowEmailSync(false)}
        accounts={accounts}
        onSynced={loadRefs}
      />

      <ImportModal
        visible={showImport}
        onClose={() => setShowImport(false)}
        accounts={accounts}
        categories={categories}
        onImportComplete={loadRefs}
      />

      <TelegramBotModal
        visible={showTelegram}
        onClose={() => setShowTelegram(false)}
      />

      <AccountSettingsModal
        visible={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </SafeAreaView>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    content: { padding: 16, gap: 12, paddingBottom: 40 },
    pageTitle: { fontSize: 22, fontWeight: '800', color: theme.foreground },
    pageSub: { fontSize: 13, color: theme.foregroundMuted, marginBottom: 6 },
    sectionLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.foregroundSubtle,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginTop: 6,
    },
    cardGroup: {
      backgroundColor: theme.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: theme.border,
      overflow: 'hidden',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 14,
    },
    rowBorder: {
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    iconBox: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rowTitle: { fontSize: 14, fontWeight: '700', color: theme.foreground },
    rowSub: { fontSize: 12, color: theme.foregroundMuted, marginTop: 2 },
  });
