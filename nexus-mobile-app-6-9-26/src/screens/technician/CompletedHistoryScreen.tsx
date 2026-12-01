import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CheckCircle2, Edit3, MapPin, Calendar } from 'lucide-react-native';
import { staffApi } from '../../api/staffApi';
import { Job, TechStackParamList } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, Input, JobCardSkeleton, EmptyState, ErrorView } from '../../components/common';
import { formatDate } from '../../utils/formatters';

interface CompletedHistoryScreenProps {
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

export const CompletedHistoryScreen: React.FC<CompletedHistoryScreenProps> = ({
  onMenuPress,
  onNotificationPress,
  onProfilePress,
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<TechStackParamList>>();
  const [completedJobs, setCompletedJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const loadHistory = useCallback(async () => {
    setError(null);
    try {
      const data = await staffApi.getMyJobs();
      const completedOnly = (data || []).filter((j) => {
        const stage = (j.section || '').trim().toLowerCase();
        return (
          stage === 'completed jobs' ||
          stage === 'completed quotes' ||
          stage === 'invoiced' ||
          stage === 'invoice'
        );
      });
      setCompletedJobs(completedOnly);
    } catch (err: any) {
      setError(err.message || 'Failed to load completed jobs.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const onRefresh = () => {
    setRefreshing(true);
    loadHistory();
  };

  const filtered = completedJobs.filter((j) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      j.jobNumber.toLowerCase().includes(q) ||
      j.title.toLowerCase().includes(q) ||
      (j.tenantName && j.tenantName.toLowerCase().includes(q)) ||
      (j.address && j.address.toLowerCase().includes(q))
    );
  });

  return (
    <View style={styles.container}>
      <Header
        title="Completed History"
        subtitle={`${completedJobs.length} completed work order${completedJobs.length === 1 ? '' : 's'}`}
        showNotificationBell
        showMenuToggle={!!onMenuPress}
        onMenuTogglePress={onMenuPress}
        onNotificationPress={onNotificationPress}
        onProfilePress={onProfilePress}
      />

      <View style={styles.content}>
        <Input
          placeholder="Search completed jobs..."
          value={search}
          onChangeText={setSearch}
          isSearch
          containerStyle={styles.searchContainer}
        />

        {loading ? (
          <View style={styles.listContainer}>
            <JobCardSkeleton />
            <JobCardSkeleton />
          </View>
        ) : error ? (
          <ErrorView message={error} onRetry={loadHistory} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.jobBadge}>
                    <CheckCircle2 size={14} color={colors.success} />
                    <Text style={styles.jobNumber}>{item.jobNumber}</Text>
                  </View>
                  <Text style={styles.completedTag}>COMPLETED</Text>
                </View>

                <Text style={styles.title}>{item.title}</Text>

                {item.tenantName ? (
                  <Text style={styles.residentText}>Resident: {item.tenantName}</Text>
                ) : null}

                {item.address ? (
                  <View style={styles.addressRow}>
                    <MapPin size={13} color={colors.textMuted} style={{ marginRight: 4 }} />
                    <Text style={styles.addressText} numberOfLines={1}>
                      {item.address}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.cardFooter}>
                  <View style={styles.dateRow}>
                    <Calendar size={13} color={colors.textMuted} style={{ marginRight: 4 }} />
                    <Text style={styles.dateText}>
                      Completed: {item.scheduledDate ? formatDate(item.scheduledDate) : 'Done'}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.editEvidenceBtn}
                    onPress={() =>
                      navigation.navigate('EditEvidence', {
                        jobId: item.id,
                        jobTitle: item.title,
                      })
                    }
                    activeOpacity={0.7}
                  >
                    <Edit3 size={14} color={colors.accent} />
                    <Text style={styles.editEvidenceText}>Edit Evidence</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
            contentContainerStyle={styles.listContainer}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            }
            ListEmptyComponent={
              <EmptyState
                title="No Completed Jobs Yet"
                message={
                  search
                    ? 'No completed jobs match your search.'
                    : 'Work orders you complete will appear here along with photo proofs and material records.'
                }
                actionTitle="Refresh"
                onAction={loadHistory}
              />
            }
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingTop: spacing.md,
  },
  searchContainer: {
    paddingHorizontal: spacing.base,
    marginBottom: spacing.xs,
  },
  listContainer: {
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.xxl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...spacing.shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  jobBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  jobNumber: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  completedTag: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.purpleDark,
    backgroundColor: colors.purpleLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: spacing.borderRadius.full,
  },
  title: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginVertical: spacing.xs,
  },
  residentText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  addressText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceHighlight,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  editEvidenceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.accentLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: spacing.borderRadius.sm,
  },
  editEvidenceText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.accentDark,
  },
});
