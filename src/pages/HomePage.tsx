import { useEffect } from 'react';
import { Badge, Card, Code, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import quickLinksData from '../data/quicklinks.json';
import { useAuthenticatedUser } from '../context/AuthContext';
import { getHighestRole } from '../lib/permissions';
import { SSVP_COLORS } from '../theme';
import type { QuickLink } from '../types/portal';

const quickLinks: QuickLink[] = quickLinksData;

function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

export function HomePage() {
  const { t, i18n } = useTranslation();
  const user = useAuthenticatedUser();

  useEffect(() => {
    document.title = t('home.pageTitle');
  }, [t, i18n.language]);

  const displayName = user.displayName || user.name;
  const highestRoleLabel = t(`roles.${getHighestRole(user.roles)}`);

  return (
    <Stack gap="xl">
      <div>
        <Title
          id="main-heading"
          tabIndex={-1}
          order={1}
          c={SSVP_COLORS.civicDenim}
          mb={4}
        >
          {t('home.heading')}
        </Title>
        <Text c={SSVP_COLORS.text}>
          <Trans
            i18nKey="home.signedInAs"
            values={{ name: displayName, roles: highestRoleLabel }}
            components={{ strong: <strong /> }}
          />
          {` `}
        </Text>
      </div>

      <section aria-labelledby="quick-links-heading">
        <Stack gap="md">
          <div>
            <Title id="quick-links-heading" order={2} size="h3" c={SSVP_COLORS.vincentianBlue}>
              {t('home.quickLinksHeading')}
            </Title>
            <Text size="sm" c="dimmed">
              {t('home.quickLinksConfigHint', { file: '' })}
              <Code>src/data/quicklinks.json</Code>
            </Text>
          </div>

          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
            {quickLinks.map((item) => {
              const external = isExternalUrl(item.url);

              if (external) {
                return (
                  <Card
                    key={`${item.title}-${item.url}`}
                    component="a"
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    withBorder
                    shadow="xs"
                    padding="lg"
                    className="quicklink-card"
                  >
                    <Stack gap="xs" justify="space-between" h="100%">
                      <Group justify="space-between" align="flex-start" wrap="nowrap">
                        <Text fw={700} c={SSVP_COLORS.civicDenim}>
                          {item.title}
                        </Text>
                        <Badge color="secondhandCyan" variant="light" size="sm">
                          {t('home.badgeExternal')}
                        </Badge>
                      </Group>
                      <Text size="xs" c="dimmed" style={{ overflowWrap: 'anywhere' }}>
                        {item.url}
                      </Text>
                      <span className="visually-hidden"> {t('home.opensInNewTab')}</span>
                    </Stack>
                  </Card>
                );
              }

              return (
                <Card
                  key={`${item.title}-${item.url}`}
                  component={Link}
                  to={item.url}
                  withBorder
                  shadow="xs"
                  padding="lg"
                  className="quicklink-card"
                >
                  <Stack gap="xs" justify="space-between" h="100%">
                    <Group justify="space-between" align="flex-start" wrap="nowrap">
                      <Text fw={700} c={SSVP_COLORS.civicDenim}>
                        {item.title}
                      </Text>
                      <Badge color="vincentianBlue" variant="light" size="sm">
                        {t('home.badgePortal')}
                      </Badge>
                    </Group>
                    <Text size="xs" c="dimmed" style={{ overflowWrap: 'anywhere' }}>
                      {item.url}
                    </Text>
                  </Stack>
                </Card>
              );
            })}
          </SimpleGrid>
        </Stack>
      </section>
    </Stack>
  );
}
