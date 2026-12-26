import { useEffect, useState, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Container,
  Divider,
  Flex,
  Group,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useTranslation } from 'react-i18next';
import {
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { LanguageToggle } from '../components/LanguageToggle';
import { useAuth } from '../context/AuthContext';
import { ApiError, sanitizeRedirectPath } from '../lib/api';
import { SSVP_COLORS } from '../theme';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_PATTERN = /^\d{6}$/;

type AuthErrorKey =
  | 'auth.errors.invalidEmail'
  | 'auth.errors.invalidOtpFormat'
  | 'auth.errors.invalidOtp'
  | 'auth.errors.forbidden'
  | 'auth.errors.rateLimited'
  | 'auth.errors.oauthCancelled'
  | 'auth.errors.oauthFailed'
  | 'auth.errors.sessionCookieBlocked'
  | 'auth.errors.generic';

function mapOAuthErrorCode(errorParam: string): AuthErrorKey {
  switch (errorParam.toLowerCase()) {
    case 'access_denied':
      return 'auth.errors.oauthCancelled';
    case 'unable_to_create_user':
    case 'forbidden':
    case 'unauthorized':
    case 'signup_disabled':
    case 'email_not_found':
      return 'auth.errors.forbidden';
    default:
      return 'auth.errors.oauthFailed';
  }
}

function mapApiErrorToKey(error: unknown, fallback: AuthErrorKey): AuthErrorKey {
  if (error instanceof ApiError) {
    if (error.status === 403) return 'auth.errors.forbidden';
    if (error.status === 429) return 'auth.errors.rateLimited';
    if (error.status === 400 || error.status === 401) return fallback;
  }
  return 'auth.errors.generic';
}

function GoogleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function LoginPage() {
  const { t, i18n } = useTranslation();
  const { status, startGoogleSignIn, requestEmailOtp, verifyEmailOtp } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const locationState = location.state as { from?: string } | null;
  const safeFrom = sanitizeRedirectPath(locationState?.from);

  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);
  const [codeSentNotice, setCodeSentNotice] = useState(false);

  useEffect(() => {
    document.title = t('auth.loginPageTitle');
  }, [t, i18n.language]);

  useEffect(() => {
    const errorParam = searchParams.get('error');
    if (errorParam) {
      setErrorKey(mapOAuthErrorCode(errorParam));
      const next = new URLSearchParams(searchParams);
      next.delete('error');
      next.delete('error_description');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  if (status === 'authenticated') {
    return <Navigate to={safeFrom} replace />;
  }

  const handleGoogleSignIn = async () => {
    setErrorKey(null);
    setCodeSentNotice(false);
    setIsGoogleLoading(true);
    try {
      await startGoogleSignIn(safeFrom);
    } catch (error) {
      setErrorKey(mapApiErrorToKey(error, 'auth.errors.oauthFailed'));
      setIsGoogleLoading(false);
    }
  };

  const handleSendCode = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setErrorKey('auth.errors.invalidEmail');
      return;
    }

    setErrorKey(null);
    setIsSendingCode(true);
    try {
      await requestEmailOtp(normalizedEmail);
      setEmail(normalizedEmail);
      setStep('otp');
      setOtp('');
      setCodeSentNotice(true);
    } catch (error) {
      setErrorKey(mapApiErrorToKey(error, 'auth.errors.generic'));
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleVerifyCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanedOtp = otp.replace(/\s+/g, '');
    if (!OTP_PATTERN.test(cleanedOtp)) {
      setErrorKey('auth.errors.invalidOtpFormat');
      return;
    }

    setErrorKey(null);
    setIsVerifyingCode(true);
    try {
      const member = await verifyEmailOtp(email, cleanedOtp);
      if (!member) {
        setErrorKey('auth.errors.sessionCookieBlocked');
        return;
      }
      navigate(safeFrom, { replace: true });
    } catch (error) {
      setErrorKey(mapApiErrorToKey(error, 'auth.errors.invalidOtp'));
    } finally {
      setIsVerifyingCode(false);
    }
  };

  const handleChangeEmail = () => {
    setStep('email');
    setOtp('');
    setErrorKey(null);
    setCodeSentNotice(false);
  };

  return (
    <Box
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100dvh',
        backgroundColor: 'var(--bg)',
      }}
    >
      <Box
        component="header"
        py="sm"
        style={{
          backgroundColor: SSVP_COLORS.vincentianBlue,
          color: '#FFFFFF',
          borderBottom: `3px solid ${SSVP_COLORS.civicDenim}`,
        }}
      >
        <Container size="lg">
          <Flex align="center" justify="space-between" gap="md">
            <Group gap="sm" wrap="nowrap">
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
            </Group>

            <LanguageToggle variant="onBrand" />
          </Flex>
        </Container>
      </Box>

      <Box
        component="main"
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        py="xl"
      >
        <Container size="xs" w="100%">
          <Card withBorder shadow="sm" padding="xl" radius="md">
            <Stack gap="md">
              <div>
                <Title
                  id="main-heading"
                  order={1}
                  size="h2"
                  c={SSVP_COLORS.civicDenim}
                  mb={4}
                >
                  {t('auth.heading')}
                </Title>
                <Text size="sm" c={SSVP_COLORS.text}>
                  {t('auth.subtitle')}
                </Text>
              </div>

              {errorKey ? (
                <Alert color="cardinalRed" variant="light" role="alert">
                  {t(errorKey)}
                </Alert>
              ) : null}

              <div role="status" aria-live="polite">
                {codeSentNotice && step === 'otp' ? (
                  <Alert color="trailheadGreen" variant="light">
                    {t('auth.codeSentNotice', { email })}
                  </Alert>
                ) : null}
              </div>

              <Button
                type="button"
                variant="default"
                size="md"
                fullWidth
                leftSection={<GoogleIcon />}
                loading={isGoogleLoading}
                disabled={isSendingCode || isVerifyingCode}
                onClick={() => {
                  void handleGoogleSignIn();
                }}
              >
                {isGoogleLoading
                  ? t('auth.redirectingToGoogle')
                  : t('auth.continueWithGoogle')}
              </Button>

              <Divider label={t('auth.orDivider')} labelPosition="center" />

              {step === 'email' ? (
                <form onSubmit={handleSendCode} noValidate>
                  <Stack gap="md">
                    <TextInput
                      label={t('auth.emailLabel')}
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder={t('auth.emailPlaceholder')}
                      required
                      disabled={isGoogleLoading || isSendingCode}
                      value={email}
                      onChange={(event) => setEmail(event.currentTarget.value)}
                    />
                    <Button
                      type="submit"
                      color="vincentianBlue"
                      size="md"
                      fullWidth
                      loading={isSendingCode}
                      disabled={isGoogleLoading}
                    >
                      {isSendingCode
                        ? t('auth.sendingCode')
                        : t('auth.sendCodeButton')}
                    </Button>
                  </Stack>
                </form>
              ) : (
                <form onSubmit={handleVerifyCode} noValidate>
                  <Stack gap="md">
                    <TextInput
                      label={t('auth.otpLabel')}
                      description={t('auth.otpHint')}
                      type="text"
                      name="otp"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      placeholder={t('auth.otpPlaceholder')}
                      required
                      data-autofocus
                      disabled={isGoogleLoading || isVerifyingCode}
                      value={otp}
                      onChange={(event) =>
                        setOtp(event.currentTarget.value.replace(/\D/g, '').slice(0, 6))
                      }
                    />
                    <Button
                      type="submit"
                      color="vincentianBlue"
                      size="md"
                      fullWidth
                      loading={isVerifyingCode}
                      disabled={isGoogleLoading || isSendingCode}
                    >
                      {isVerifyingCode
                        ? t('auth.verifyingCode')
                        : t('auth.verifyCodeButton')}
                    </Button>
                    <Group justify="space-between" gap="xs">
                      <Button
                        type="button"
                        variant="subtle"
                        color="vincentianBlue"
                        size="xs"
                        loading={isSendingCode}
                        disabled={isVerifyingCode || isGoogleLoading}
                        onClick={() => {
                          void handleSendCode();
                        }}
                      >
                        {t('auth.resendCode')}
                      </Button>
                      <Button
                        type="button"
                        variant="subtle"
                        color="gray"
                        size="xs"
                        disabled={isVerifyingCode || isSendingCode || isGoogleLoading}
                        onClick={handleChangeEmail}
                      >
                        {t('auth.changeEmail')}
                      </Button>
                    </Group>
                  </Stack>
                </form>
              )}

              <Text size="xs" c="dimmed" ta="center" mt="xs">
                {t('auth.restrictedNotice')}
              </Text>
            </Stack>
          </Card>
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
  );
}
