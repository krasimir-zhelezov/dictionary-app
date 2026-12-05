import Ionicons from '@expo/vector-icons/Ionicons';
import { Children, ComponentProps, Fragment, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import { haptic } from '@/lib/platform';
import { type, useColors } from '@/lib/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Inset grouped section, like Settings.app. */
export function Section({
  header,
  footer,
  children,
  style,
}: {
  header?: string;
  footer?: string;
  children: ReactNode;
  style?: ViewStyle;
}) {
  const c = useColors();
  const items = Children.toArray(children).filter(Boolean);
  return (
    <View style={[styles.section, style]}>
      {header ? <Text style={[styles.sectionHeader, { color: c.secondaryLabel }]}>{header.toUpperCase()}</Text> : null}
      <View style={[styles.sectionBody, { backgroundColor: c.card }]}>
        {items.map((child, i) => (
          <Fragment key={i}>
            {i > 0 ? <Separator inset={16} /> : null}
            {child}
          </Fragment>
        ))}
      </View>
      {footer ? <Text style={[styles.sectionFooter, { color: c.secondaryLabel }]}>{footer}</Text> : null}
    </View>
  );
}

export function Separator({ inset = 0 }: { inset?: number }) {
  const c = useColors();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.separator, marginLeft: inset }} />;
}

export function Row({
  title,
  subtitle,
  value,
  icon,
  iconColor,
  checked,
  chevron,
  accessory,
  destructive,
  tinted,
  onPress,
  disabled,
}: {
  title: string;
  subtitle?: string;
  value?: string;
  icon?: IconName;
  iconColor?: string;
  checked?: boolean;
  chevron?: boolean;
  accessory?: ReactNode;
  destructive?: boolean;
  tinted?: boolean;
  onPress?: () => void;
  disabled?: boolean;
}) {
  const c = useColors();
  const titleColor = destructive ? c.red : tinted ? c.tint : c.label;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: c.fill }, disabled && { opacity: 0.4 }]}
    >
      {icon ? (
        <View style={[styles.rowIcon, { backgroundColor: iconColor ?? c.tint }]}>
          <Ionicons name={icon} size={17} color="#fff" />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={[type.body, { color: titleColor }]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={[type.subhead, { color: c.secondaryLabel, marginTop: 2 }]} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? <Text style={[type.body, { color: c.secondaryLabel, marginLeft: 8 }]}>{value}</Text> : null}
      {checked ? <Ionicons name="checkmark" size={22} color={c.tint} style={{ marginLeft: 8 }} /> : null}
      {accessory ? <View style={{ marginLeft: 8 }}>{accessory}</View> : null}
      {chevron ? <Ionicons name="chevron-forward" size={18} color={c.tertiaryLabel} style={{ marginLeft: 6 }} /> : null}
    </Pressable>
  );
}

export function Pill({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: active ? c.tint : c.fill },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Text style={[type.footnote, { fontWeight: '600', color: active ? c.onTint : c.label }]}>{label}</Text>
    </Pressable>
  );
}

export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const c = useColors();
  return (
    <View style={[styles.segmented, { backgroundColor: c.fill }]}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            onPress={() => {
              if (!selected) haptic.tap();
              onChange(o.value);
            }}
            style={[styles.segment, selected && [styles.segmentSelected, { backgroundColor: c.segment }]]}
          >
            <Text style={[type.footnote, { color: c.label, fontWeight: selected ? '600' : '500' }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  disabled,
  icon,
  variant = 'filled',
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: IconName;
  variant?: 'filled' | 'tinted';
}) {
  const c = useColors();
  const filled = variant === 'filled';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: filled ? c.tint : c.fill },
        pressed && { opacity: 0.75 },
        disabled && { opacity: 0.35 },
      ]}
    >
      {icon ? <Ionicons name={icon} size={19} color={filled ? c.onTint : c.tint} style={{ marginRight: 6 }} /> : null}
      <Text style={[type.headline, { color: filled ? c.onTint : c.tint }]}>{title}</Text>
    </Pressable>
  );
}

export function HeaderButton({
  title,
  icon,
  onPress,
  bold,
  disabled,
}: {
  title?: string;
  icon?: IconName;
  onPress: () => void;
  bold?: boolean;
  disabled?: boolean;
}) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={10}
      style={({ pressed }) => [styles.headerButton, (pressed || disabled) && { opacity: disabled ? 0.35 : 0.5 }]}
    >
      {icon ? <Ionicons name={icon} size={26} color={c.tint} /> : null}
      {title ? <Text style={[type.body, { color: c.tint, fontWeight: bold ? '600' : '400' }]}>{title}</Text> : null}
    </Pressable>
  );
}

export function EmptyState({
  icon,
  title,
  message,
  action,
}: {
  icon: IconName;
  title: string;
  message: string;
  action?: ReactNode;
}) {
  const c = useColors();
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={56} color={c.tertiaryLabel} />
      <Text style={[type.title2, { color: c.label, marginTop: 14, textAlign: 'center' }]}>{title}</Text>
      <Text style={[type.body, { color: c.secondaryLabel, marginTop: 6, textAlign: 'center' }]}>{message}</Text>
      {action ? <View style={{ marginTop: 22, alignSelf: 'stretch' }}>{action}</View> : null}
    </View>
  );
}

/** In-content search field (used on web, where the native header search bar is unavailable). */
export function SearchField({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (t: string) => void;
  placeholder: string;
}) {
  const c = useColors();
  return (
    <View style={[styles.search, { backgroundColor: c.fill }]}>
      <Ionicons name="search" size={17} color={c.secondaryLabel} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={c.secondaryLabel}
        style={[type.body, styles.searchInput, { color: c.label }]}
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="while-editing"
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={8}>
          <Ionicons name="close-circle" size={17} color={c.secondaryLabel} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginHorizontal: 16, marginBottom: 28 },
  sectionHeader: { ...type.footnote, marginLeft: 16, marginBottom: 7 },
  sectionFooter: { ...type.footnote, marginHorizontal: 16, marginTop: 7 },
  sectionBody: { borderRadius: 12, overflow: 'hidden', borderCurve: 'continuous' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 11, minHeight: 44 },
  rowIcon: { width: 29, height: 29, borderRadius: 7, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  pill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999 },
  segmented: { flexDirection: 'row', borderRadius: 9, padding: 2 },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 7, borderRadius: 7 },
  segmentSelected: {
    boxShadow: '0px 3px 8px rgba(0,0,0,0.12), 0px 3px 1px rgba(0,0,0,0.04)',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderRadius: 14,
    borderCurve: 'continuous',
  },
  headerButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
  empty: { alignItems: 'center', paddingHorizontal: 40, paddingTop: 80 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 8,
    height: 36,
    borderRadius: 10,
    gap: 6,
  },
  searchInput: { flex: 1, paddingVertical: 0, outlineStyle: 'none' } as object,
});
