import { useEffect } from 'react';
import {
  Anchor,
  Badge,
  Box,
  Burger,
  Button,
  Checkbox,
  Container,
  Drawer,
  Flex,
  Group,
  NavLink as MantineNavLink,
  Paper,
  Select,
  Stack,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useTranslation } from 'react-i18next';
import {
  Link,
  NavLink as RouterNavLink,
  Outlet,
  useLocation,
} from 'react-router-dom';
import { useMockAuth } from '../context/MockAuthContext';
import {
  normalizeLanguage,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from '../i18n';
import { SSVP_COLORS } from '../theme';
import { ALL_ROLES } from '../types/portal';

const NAV_ITEMS = [
  { to: '/', labelKey: 'nav.home' },
  { to: '/schedule', labelKey: 'nav.schedule' },
  { to: '/calendar', labelKey: 'nav.calendar' },
  { to: '/special-events', labelKey: 'nav.specialEvents' },
  { to: '/meeting-minutes', labelKey: 'nav.meetingMinutes' },
  { to: '/documents', labelKey: 'nav.documents' },
  { to: '/trainings', labelKey: 'nav.trainings' },
] as const;

export function Layout() {
  const { t, i18n } = useTranslation();
  const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] =
    useDisclosure(false);
  const location = useLocation();
  const { currentUser, activeRoles, availableUsers, selectUser, toggleRole } =
    useMockAuth();

  const currentLang = normalizeLanguage(i18n.language);

  useEffect(() => {
    closeDrawer();
  }, [location.pathname, closeDrawer]);

  const handleLanguageChange = (lng: SupportedLanguage) => {
    void i18n.changeLanguage(lng);
  };

  return (
    <>
      <a href="#main-heading" className="skip-link visually-hidden">
        {t('brand.skipToMain')}
      </a>

      <Box
        style={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100dvh',
        }}
      >
        <Box component="header">
          <Box
            py="sm"
            style={{
              backgroundColor: SSVP_COLORS.vincentianBlue,
              color: '#FFFFFF',
            }}
          >
            <Container size="lg">
              <Flex align="center" justify="space-between" gap="md">
                <Anchor
                  component={Link}
                  to="/"
                  underline="never"
                  c="white"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}
                >
                  <img
                    src="/society-of-st-vincent-de-paul.svg"
                    alt=""
                    width={48}
                    height={48}
                    style={{ flexShrink: 0, display: 'block' }}
                  />
                  <Box>
                    <Text
                      fw={700}
                      fz={{ base: 'md', sm: 'lg' }}
                      lh={1.25}
                      c="white"
                      style={{
                        fontFamily:
                          "'Century Gothic', 'Avenir Next', 'Montserrat', sans-serif",
                      }}
                    >
                      {t('brand.title')}
                    </Text>
                    <Text size="sm" c="gray.2" fw={500}>
                      {t('brand.subtitle')}
                    </Text>
                  </Box>
                </Anchor>

                <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
                  <Group
                    role="group"
                    aria-label={t('brand.languageSelectorLabel')}
                    gap={4}
                    wrap="nowrap"
                  >
                    {SUPPORTED_LANGUAGES.map((lng) => {
                      const active = currentLang === lng;
                      return (
                        <Button
                          key={lng}
                          type="button"
                          size="xs"
                          variant={active ? 'white' : 'outline'}
                          color={active ? 'civicDenim' : 'gray'}
                          aria-pressed={active}
                          onClick={() => handleLanguageChange(lng)}
                          style={{
                            color: active ? SSVP_COLORS.civicDenim : '#FFFFFF',
                            borderColor: 'rgba(255, 255, 255, 0.7)',
                            fontWeight: 700,
                          }}
                        >
                          {lng.toUpperCase()}
                        </Button>
                      );
                    })}
                  </Group>

                  <Burger
                    opened={drawerOpened}
                    onClick={toggleDrawer}
                    hiddenFrom="md"
                    size="sm"
                    color="white"
                    aria-label={t('brand.toggleMenu')}
                  />
                </Group>
              </Flex>
            </Container>
          </Box>

          <Box
            visibleFrom="md"
            style={{
              backgroundColor: SSVP_COLORS.collarBlue,
              borderBottom: `3px solid ${SSVP_COLORS.civicDenim}`,
            }}
          >
            <Container size="lg">
              <Group
                component="nav"
                aria-label={t('nav.primaryLabel')}
                gap={4}
                wrap="wrap"
                py={4}
              >
                {NAV_ITEMS.map((item) => (
                  <RouterNavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className="header-nav-link"
                  >
                    {t(item.labelKey)}
                  </RouterNavLink>
                ))}
              </Group>
            </Container>
          </Box>
        </Box>

        <Drawer
          opened={drawerOpened}
          onClose={closeDrawer}
          title={t('brand.drawerTitle')}
          padding="md"
          size="xs"
          hiddenFrom="md"
        >
          <Stack component="nav" aria-label={t('nav.mobilePrimaryLabel')} gap={4}>
            {NAV_ITEMS.map((item) => (
              <MantineNavLink
                key={item.to}
                component={RouterNavLink}
                to={item.to}
                end={item.to === '/'}
                label={t(item.labelKey)}
                color="vincentianBlue"
                fw={600}
              />
            ))}
          </Stack>
        </Drawer>

        <Box
          component="aside"
          aria-label={t('preview.ariaLabel')}
          style={{
            backgroundColor: '#EDF2F7',
            borderBottom: `1px solid ${SSVP_COLORS.border}`,
          }}
          py="xs"
        >
          <Container size="lg">
            <Paper bg="transparent" p={0}>
              <Group gap="md" align="center" wrap="wrap">
                <Badge color="civicDenim" variant="filled" size="sm">
                  {t('preview.badge')}
                </Badge>

                <Group gap="xs" align="center">
                  <Text
                    component="label"
                    htmlFor="preview-member-select"
                    size="sm"
                    fw={600}
                    c={SSVP_COLORS.textDark}
                  >
                    {t('preview.memberLabel')}
                  </Text>
                  <Select
                    id="preview-member-select"
                    size="xs"
                    w={170}
                    allowDeselect={false}
                    value={currentUser.id}
                    onChange={(value) => {
                      if (value) selectUser(value);
                    }}
                    data={availableUsers.map((user) => ({
                      value: user.id,
                      label: user.name,
                    }))}
                  />
                </Group>

                <Box component="fieldset" m={0} p={0} style={{ border: 0 }}>
                  <Group gap="sm" align="center" wrap="wrap">
                    <Text
                      component="legend"
                      size="sm"
                      fw={600}
                      c={SSVP_COLORS.textDark}
                      mr="xs"
                    >
                      {t('preview.activeRolesLabel')}
                    </Text>
                    {ALL_ROLES.map((role) => (
                      <Checkbox
                        key={role}
                        size="xs"
                        color="vincentianBlue"
                        label={t(`roles.${role}`)}
                        checked={activeRoles.includes(role)}
                        onChange={() => toggleRole(role)}
                      />
                    ))}
                  </Group>
                </Box>
              </Group>
            </Paper>
          </Container>
        </Box>

        <Box component="main" style={{ flex: 1, width: '100%' }}>
          <Container size="lg" py="xl">
            <Outlet />
          </Container>
        </Box>

        <Box
          component="footer"
          py="md"
          style={{
            backgroundColor: SSVP_COLORS.civicDenim,
            color: '#FFFFFF',
          }}
        >
          <Container size="lg">
            <Text size="sm" c="gray.2">
              {t('brand.footer')}
            </Text>
          </Container>
        </Box>
      </Box>
    </>
  );
}
