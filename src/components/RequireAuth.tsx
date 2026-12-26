import {
  Alert,
  Box,
  Button,
  Card,
  Container,
  Loader,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SSVP_COLORS } from '../theme';

export function RequireAuth() {
  const { t } = useTranslation();
  const { status, refreshSession } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <Box
        role="status"
        aria-live="polite"
        style={{
          minHeight: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--bg)',
        }}
      >
        <Stack align="center" gap="sm">
          <Loader color="vincentianBlue" size="lg" />
          <Text size="sm" c={SSVP_COLORS.text}>
            {t('auth.checkingSession')}
          </Text>
        </Stack>
      </Box>
    );
  }

  if (status === 'error') {
    return (
      <Box
        style={{
          minHeight: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--bg)',
        }}
      >
        <Container size="xs" w="100%">
          <Card withBorder shadow="sm" padding="xl">
            <Stack gap="md">
              <Title order={1} size="h3" c={SSVP_COLORS.civicDenim}>
                {t('auth.connectionErrorTitle')}
              </Title>
              <Alert color="cardinalRed" variant="light" role="alert">
                {t('auth.connectionErrorMessage')}
              </Alert>
              <Button
                type="button"
                color="vincentianBlue"
                onClick={() => {
                  void refreshSession();
                }}
              >
                {t('auth.retryButton')}
              </Button>
            </Stack>
          </Card>
        </Container>
      </Box>
    );
  }

  if (status === 'unauthenticated') {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  return <Outlet />;
}
