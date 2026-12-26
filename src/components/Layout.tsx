import { useEffect, useState } from 'react';
import {
  Alert,
  Anchor,
  Badge,
  Box,
  Burger,
  Button,
  Container,
  Divider,
  Drawer,
  Flex,
  Group,
  NavLink as MantineNavLink,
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
  useNavigate,
} from 'react-router-dom';
import { useAuth, useAuthenticatedUser } from '../context/AuthContext';
import { getHighestRole } from '../lib/permissions';
import { SSVP_COLORS } from '../theme';
import { LanguageToggle } from './LanguageToggle';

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
  const { t } = useTranslation();
  const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] =
    useDisclosure(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const user = useAuthenticatedUser();

  const displayName = user.displayName || user.name;
  const highestRole = getHighestRole(user.roles);

  useEffect(() => {
    closeDrawer();
  }, [location.pathname, closeDrawer]);

  const handleSignOut = async () => {
    setSignOutError(false);
    setIsSigningOut(true);
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch {
      setSignOutError(true);
    } finally {
      setIsSigningOut(false);
    }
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

                <Group gap="sm" wrap="nowrap" style={{ flexShrink: 0 }}>
                  <Group gap="xs" wrap="nowrap" visibleFrom="md">
                    <Box ta="right">
                      <Text size="xs" fw={700} c="white" lh={1.2}>
                        {displayName}
                      </Text>
                      <Group gap={4} justify="flex-end" mt={2}>
                        <Badge
                          size="xs"
                          variant="light"
                          color="gray"
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.18)',
                            color: '#FFFFFF',
                          }}
                        >
                          {t(`roles.${highestRole}`)}
                        </Badge>
                      </Group>
                    </Box>

                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      color="gray"
                      loading={isSigningOut}
                      onClick={() => {
                        void handleSignOut();
                      }}
                      style={{
                        color: '#FFFFFF',
                        borderColor: 'rgba(255, 255, 255, 0.7)',
                        fontWeight: 700,
                      }}
                    >
                      {isSigningOut ? t('auth.signingOut') : t('auth.signOut')}
                    </Button>
                  </Group>

                  <LanguageToggle variant="onBrand" />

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
          <Stack gap="md">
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

            <Divider />

            <Stack gap="xs">
              <Text size="xs" c="dimmed">
                {t('auth.signedInAsHeader')}
              </Text>
              <Text size="sm" fw={700} c={SSVP_COLORS.civicDenim}>
                {displayName}
              </Text>
              <Text size="xs" c="dimmed" style={{ overflowWrap: 'anywhere' }}>
                {user.email}
              </Text>
              <Group gap={4} wrap="wrap">
                <Badge size="xs" variant="light" color="vincentianBlue">
                  {t(`roles.${highestRole}`)}
                </Badge>
              </Group>
              <Button
                type="button"
                variant="outline"
                color="cardinalRed"
                size="sm"
                fullWidth
                mt="xs"
                loading={isSigningOut}
                onClick={() => {
                  void handleSignOut();
                }}
              >
                {isSigningOut ? t('auth.signingOut') : t('auth.signOut')}
              </Button>
            </Stack>
          </Stack>
        </Drawer>

        <Box component="main" style={{ flex: 1, width: '100%' }}>
          <Container size="lg" py="xl">
            {signOutError ? (
              <Alert color="cardinalRed" variant="light" role="alert" mb="md">
                {t('auth.errors.generic')}
              </Alert>
            ) : null}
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
