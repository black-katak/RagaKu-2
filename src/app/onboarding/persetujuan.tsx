import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { PillButton } from '@/components/ui/pill-button';
import { goBack, Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const ITEMS: { icon: ComponentProps<typeof Ionicons>['name']; label: string; text: string }[] = [
  { icon: 'list', label: 'Yang disimpan', text: 'tujuan, umur, jawaban kesehatan, data tubuh, latihan' },
  { icon: 'phone-portrait-outline', label: 'Di mana', text: 'di ponselmu, dan di akunmu kalau kamu daftar' },
  { icon: 'trash-outline', label: 'Cara menghapus', text: 'Profil, Akun dan data, Hapus semua data' },
];

/** Penjelasan data sebelum pertanyaan pertama. Tanpa persetujuan, kembali ke Welcome. */
export default function PersetujuanScreen() {
  const theme = useTheme();

  return (
    <Screen title="SEBELUM KITA MULAI" backTo="/onboarding">
      <View style={[styles.list, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
        {ITEMS.map((item, i) => (
          <View key={item.label} style={[styles.item, i > 0 && { borderTopWidth: 1, borderColor: theme.border }]}>
            <View style={[styles.icon, { backgroundColor: theme.backgroundSelected }]}>
              <Ionicons name={item.icon} size={18} color={theme.primary} />
            </View>
            <ThemedText type="small" style={styles.text}>
              <ThemedText type="smallBold">{item.label}:</ThemedText> {item.text}
            </ThemedText>
          </View>
        ))}
      </View>
      <View style={styles.law}>
        <Ionicons name="shield-checkmark-outline" size={14} color={theme.primary} />
        <ThemedText type="small" themeColor="textSecondary" style={styles.text}>
          Data kesehatan dilindungi UU No. 27 Tahun 2022.
        </ThemedText>
      </View>

      <View style={styles.spacer} />

      <PillButton label="Setuju dan lanjut" onPress={() => router.push('/onboarding/tujuan')} />
      <PillButton label="Tidak setuju" variant="outline" onPress={() => goBack('/onboarding')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { borderWidth: 1, borderRadius: 16 },
  item: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three },
  icon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  law: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  spacer: { flex: 1, minHeight: Spacing.four },
});
