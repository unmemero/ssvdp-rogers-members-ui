import { useEffect } from 'react';
import { Badge, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { SSVP_COLORS } from '../theme';

type PlaceholderSection =
  | 'calendar'
  | 'specialEvents'
  | 'meetingMinutes'
  | 'documents'
  | 'trainings';

interface PlaceholderPageProps {
  section: PlaceholderSection;
  badgeColor?: string;
}

export function PlaceholderPage({
  section,
  badgeColor = 'vincentianBlue',
}: PlaceholderPageProps) {
  const { t, i18n } = useTranslation();

  useEffect(() => {
    document.title = t(`placeholders.${section}.pageTitle`);
  }, [section, t, i18n.language]);

  return (
    <Stack gap="lg">
      <Title id="main-heading" tabIndex={-1} order={1} c={SSVP_COLORS.civicDenim}>
        {t(`placeholders.${section}.heading`)}
      </Title>

      <Paper withBorder p="xl" maw={640} shadow="xs">
        <Group justify="space-between" mb="xs">
          <Title order={2} size="h4" c={SSVP_COLORS.vincentianBlue}>
            {t('placeholders.comingSoon')}
          </Title>
          <Badge color={badgeColor} variant="light">
            {t('placeholders.badge')}
          </Badge>
        </Group>
        <Text c={SSVP_COLORS.text}>
          {t(`placeholders.${section}.description`)}
        </Text>
      </Paper>
    </Stack>
  );
}
