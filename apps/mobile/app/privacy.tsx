import React from 'react';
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
  ShieldCheck,
  Lock,
  Trash2,
  EyeOff,
  ArrowLeft,
  Download,
  UserCheck,
  Server,
} from 'lucide-react-native';
import Logo from '@/components/Logo';
import { useTheme } from '@/contexts/ThemeContext';

export default function PrivacyPolicyScreen() {
  const router = useRouter();
  const { theme } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: theme.surface, borderBottomColor: theme.border },
        ]}
      >
        <Logo size="sm" showText={true} />
        <TouchableOpacity
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
          ]}
        >
          <ArrowLeft size={16} color={theme.foreground} />
          <Text style={[styles.backText, { color: theme.foreground }]}>Volver</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.hero, { borderBottomColor: theme.border }]}>
          <View
            style={[
              styles.badge,
              { backgroundColor: theme.incomeBg, borderColor: theme.income },
            ]}
          >
            <ShieldCheck size={16} color={theme.income} />
            <Text style={[styles.badgeText, { color: theme.income }]}>
              Soberanía de Datos & Privacidad Garantizada
            </Text>
          </View>
          <Text style={[styles.title, { color: theme.foreground }]}>
            Políticas de Privacidad y Protección de Datos
          </Text>
          <Text style={[styles.subtitle, { color: theme.foregroundMuted }]}>
            En HogarIQ, la gestión financiera familiar se rige por un principio absoluto: tus datos financieros te pertenecen exclusivamente a ti y a tu familia.
          </Text>
          <Text style={[styles.dateNote, { color: theme.foregroundSubtle }]}>
            Última actualización: Noviembre 2026 • Vigencia versión 2.0+
          </Text>
        </View>

        <View style={styles.pillars}>
          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={[styles.iconBox, { backgroundColor: theme.incomeBg }]}>
              <EyeOff size={18} color={theme.income} />
            </View>
            <Text style={[styles.cardTitle, { color: theme.foreground }]}>
              Cero Comercialización
            </Text>
            <Text style={[styles.cardDesc, { color: theme.foregroundMuted }]}>
              No vendemos, no monetizamos ni compartimos tus números o compras con anunciantes ni burós de crédito.
            </Text>
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={[styles.iconBox, { backgroundColor: theme.warningBg }]}>
              <Lock size={18} color={theme.warning} />
            </View>
            <Text style={[styles.cardTitle, { color: theme.foreground }]}>
              Cifrado de Alto Nivel
            </Text>
            <Text style={[styles.cardDesc, { color: theme.foregroundMuted }]}>
              Contraseñas protegidas mediante algoritmos criptográficos seguros (PBKDF2/SHA-512) y tráfico cifrado TLS.
            </Text>
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={[styles.iconBox, { backgroundColor: theme.expenseBg }]}>
              <Trash2 size={18} color={theme.expense} />
            </View>
            <Text style={[styles.cardTitle, { color: theme.foreground }]}>
              Derecho al Olvido
            </Text>
            <Text style={[styles.cardDesc, { color: theme.foregroundMuted }]}>
              Puedes exportar tu historial en JSON o purgar tu cuenta y registros financieros definitivamente cuando desees.
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.section,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Server size={18} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.foreground }]}>
              1. Datos Recopilados y Uso Exclusivo
            </Text>
          </View>
          <Text style={[styles.sectionBody, { color: theme.foregroundMuted }]}>
            Almacenamos únicamente la información necesaria para operar tu hogar financiero: cuentas, transacciones, presupuestos, metas, deudas, suscripciones y roles familiares. El procesamiento de recibos OCR, sincronización IMAP o Quick Entry NLP se ejecuta exclusivamente para registrar tus movimientos.
          </Text>
        </View>

        <View
          style={[
            styles.section,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.sectionHeader}>
            <UserCheck size={18} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.foreground }]}>
              2. Cuentas de Niños y Control Parental
            </Text>
          </View>
          <Text style={[styles.sectionBody, { color: theme.foregroundMuted }]}>
            Las cuentas dependientes (`DEPENDENT`) están vinculadas directamente al correo del padre o tutor administrador, quien supervisa límites de gasto, aprobaciones, mesadas y misiones de ahorro dentro del hogar privado.
          </Text>
        </View>

        <View
          style={[
            styles.section,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Download size={18} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.foreground }]}>
              3. Portabilidad y Eliminación (GDPR)
            </Text>
          </View>
          <Text style={[styles.sectionBody, { color: theme.foregroundMuted }]}>
            Desde la sección "Mi Cuenta & Privacidad" dentro de la app puedes descargar un respaldo completo en formato JSON de tus datos personales y financieros, o ejecutar la eliminación permanente de tu cuenta con confirmación de contraseña.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  backText: { fontSize: 12, fontWeight: '700' },
  content: { padding: 16, gap: 16, paddingBottom: 40 },
  hero: { alignItems: 'center', gap: 10, paddingBottom: 16, borderBottomWidth: 1 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  badgeText: { fontSize: 11, fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  subtitle: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  dateNote: { fontSize: 11, fontWeight: '600' },
  pillars: { gap: 12 },
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 14, fontWeight: '700' },
  cardDesc: { fontSize: 12, lineHeight: 18 },
  section: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 14, fontWeight: '700' },
  sectionBody: { fontSize: 12, lineHeight: 19 },
});
