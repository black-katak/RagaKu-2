import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useOnboarding, type Equipment } from '@/components/onboarding/onboarding-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { OnboardingHeader } from '@/components/ui/onboarding-header';
import { PillButton } from '@/components/ui/pill-button';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Home Gym equipment sub-items map onto the existing flat Equipment[] model.
const HOME_GYM_EQUIPMENT: { value: Equipment; label: string }[] = [
  { value: 'dumbbell', label: 'Dumbbell' },
  { value: 'resistance-band', label: 'Resistance band' },
  { value: 'pull-up-bar', label: 'Pull-up bar' },
  { value: 'kettlebell', label: 'Kettlebell' },
  { value: 'matras', label: 'Matras' },
];
const HOME_GYM_VALUES = HOME_GYM_EQUIPMENT.map((item) => item.value);

// Four visual categories. Each maps to a distinct, non-overlapping equipment set so the
// active category can be derived straight from data.equipment -- no separate UI-only state.
type Category = 'full-gym' | 'home-gym' | 'bodyweight' | 'kardio';

const CATEGORY_EQUIPMENT: Record<Category, Equipment[]> = {
  'full-gym': ['barbell', 'dumbbell', 'bench', 'cable-machine'],
  'home-gym': ['dumbbell'],
  bodyweight: ['bodyweight'],
  kardio: ['cardio-machine'],
};

const CATEGORY_LABELS: Record<Category, string> = {
  'full-gym': 'Gym lengkap',
  'home-gym': 'Alat rumahan',
  bodyweight: 'Tanpa alat',
  kardio: 'Kardio',
};

function detectCategory(equipment: Equipment[]): Category {
  if (equipment.includes('barbell') || equipment.includes('bench') || equipment.includes('cable-machine')) {
    return 'full-gym';
  }
  if (equipment.includes('cardio-machine')) return 'kardio';
  if (equipment.some((item) => HOME_GYM_VALUES.includes(item))) return 'home-gym';
  return 'bodyweight';
}

export default function EquipmentStep() {
  const theme = useTheme();
  const { data, update, toggleInList } = useOnboarding();
  const [otherNote, setOtherNote] = useState(data.otherEquipmentNote ?? '');

  const activeCategory = detectCategory(data.equipment);
  const homeGymItems = data.equipment.filter((item) => HOME_GYM_VALUES.includes(item));

  const selectCategory = (category: Category) => update({ equipment: CATEGORY_EQUIPMENT[category] });

  const statusLabel =
    activeCategory === 'home-gym'
      ? `Alat rumahan (${homeGymItems.length} alat)`
      : `${CATEGORY_LABELS[activeCategory]} (${data.equipment.length} alat)`;

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
          <OnboardingHeader
            step={3}
            totalSteps={4}
            title="ALAT YANG KAMU PUNYA"
            description="Program dipilih dari alat yang benar-benar tersedia."
          />

          {/* Category A: Full Gym (single-select) */}
          <Pressable
            onPress={() => selectCategory('full-gym')}
            accessibilityRole="button"
            accessibilityState={{ selected: activeCategory === 'full-gym' }}
            style={({ pressed }) => pressed && styles.cardPressed}>
            <Card selected={activeCategory === 'full-gym'} style={styles.categorySection}>
              <ThemedText type="smallBold" style={styles.categoryTitle}>
                Gym lengkap
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Barbell, dumbbell, mesin kabel, bench
              </ThemedText>
            </Card>
          </Pressable>

          {/* Category B: Alat Rumahan / Home Gym (single-select category + multi-select items) */}
          <Pressable
            onPress={() => selectCategory('home-gym')}
            accessibilityRole="button"
            accessibilityState={{ selected: activeCategory === 'home-gym' }}
            style={({ pressed }) => pressed && styles.cardPressed}>
            <Card selected={activeCategory === 'home-gym'} style={styles.categorySection}>
              <ThemedText type="smallBold" style={styles.categoryTitle}>
                Alat rumahan
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Centang yang kamu punya, atau tulis sendiri.
              </ThemedText>

              {activeCategory === 'home-gym' ? (
                <View style={styles.chipRow}>
                  {HOME_GYM_EQUIPMENT.map((option) => (
                    <Chip
                      key={option.value}
                      label={option.label}
                      bold={false}
                      selected={data.equipment.includes(option.value)}
                      onPress={() => toggleInList('equipment', option.value)}
                    />
                  ))}
                </View>
              ) : null}
            </Card>
          </Pressable>

          <Card style={styles.section}>
            <ThemedText type="smallBold" style={styles.sectionLabel}>
              Alat lain (opsional)
            </ThemedText>
            <TextInput
              value={otherNote}
              onChangeText={(text) => {
                setOtherNote(text);
                update({ otherEquipmentNote: text });
              }}
              placeholder="Contoh: bangku lipat, TRX"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.otherInput,
                { borderColor: theme.border, color: theme.text, backgroundColor: theme.background },
              ]}
            />
          </Card>

          {/* Category C: Tanpa Alat / Bodyweight (single-select) */}
          <Pressable
            onPress={() => selectCategory('bodyweight')}
            accessibilityRole="button"
            accessibilityState={{ selected: activeCategory === 'bodyweight' }}
            style={({ pressed }) => pressed && styles.cardPressed}>
            <Card selected={activeCategory === 'bodyweight'} style={styles.categorySection}>
              <ThemedText type="smallBold" style={styles.categoryTitle}>
                Tanpa alat
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Hanya badan sendiri dan matras
              </ThemedText>
            </Card>
          </Pressable>

          {/* Category D: Kardio (single-select) */}
          <Pressable
            onPress={() => selectCategory('kardio')}
            accessibilityRole="button"
            accessibilityState={{ selected: activeCategory === 'kardio' }}
            style={({ pressed }) => pressed && styles.cardPressed}>
            <Card selected={activeCategory === 'kardio'} style={styles.categorySection}>
              <ThemedText type="smallBold" style={styles.categoryTitle}>
                Kardio
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Treadmill, sepeda statis, tali skipping
              </ThemedText>
            </Card>
          </Pressable>

          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: theme.primary }]} />
            <ThemedText type="smallBold" themeColor="textSecondary">
              Terpilih: <ThemedText type="smallBold">{statusLabel}</ThemedText>
            </ThemedText>
          </View>

          <PillButton
            label="Lanjut"
            disabled={data.equipment.length === 0}
            onPress={() => router.push('/onboarding/activities')}
          />
        </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  // Jangan tambah alignItems: 'center' di sini -- baca catatan MaxContentWidth di constants/theme.ts.
  safeArea: { flex: 1 },
  scrollContent: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.six,
    gap: Spacing.three,
  },
  categorySection: {
    gap: Spacing.two,
  },
  cardPressed: {
    opacity: 0.8,
  },
  categoryTitle: {
    fontSize: 20,
    lineHeight: 24,
  },
  section: {
    gap: Spacing.two,
  },
  sectionLabel: {
    letterSpacing: 0.4,
  },
  otherInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: Spacing.three,
    fontSize: 15,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    alignItems: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'center',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
