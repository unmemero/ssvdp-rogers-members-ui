import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Anchor,
  Badge,
  Button,
  Card,
  Divider,
  Group,
  Loader,
  Modal,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  QuickLinkDialog,
  type QuickLinkDialogTarget,
} from '../components/QuickLinkDialog';
import { useAuth, useAuthenticatedUser } from '../context/AuthContext';
import {
  ApiError,
  createQuickLink,
  deleteQuickLink,
  fetchQuickLinks,
  updateQuickLink,
  type QuickLinkMutationInput,
} from '../lib/api';
import { canManageQuickLinks, getHighestRole } from '../lib/permissions';
import { SSVP_COLORS } from '../theme';
import type { QuickLink } from '../types/portal';

function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function HomePage() {
  const { t, i18n } = useTranslation();
  const { refreshSession } = useAuth();
  const user = useAuthenticatedUser();

  const [quickLinks, setQuickLinks] = useState<QuickLink[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [dialogTarget, setDialogTarget] = useState<QuickLinkDialogTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<QuickLink | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    document.title = t('home.pageTitle');
  }, [t, i18n.language]);

  const loadQuickLinks = useCallback(
    async (signal?: AbortSignal) => {
      setLoadState('loading');
      try {
        const items = await fetchQuickLinks(signal);
        if (signal?.aborted) return;
        setQuickLinks(items);
        setLoadState('ready');
      } catch (error) {
        if (isAbortError(error) || signal?.aborted) return;
        if (error instanceof ApiError && error.status === 401) {
          void refreshSession();
          return;
        }
        setLoadState('error');
      }
    },
    [refreshSession],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadQuickLinks(controller.signal);
    return () => controller.abort();
  }, [loadQuickLinks]);

  const displayName = user.displayName || user.name;
  const highestRoleLabel = t(`roles.${getHighestRole(user.roles)}`);
  const canManage = canManageQuickLinks(user.roles);

  const handleSaveQuickLink = async (input: QuickLinkMutationInput) => {
    if (!dialogTarget) return;

    try {
      if (dialogTarget.mode === 'create') {
        const created = await createQuickLink(input);
        setStatusMessage(t('home.statusCreated', { title: created.title }));
      } else {
        const updated = await updateQuickLink(dialogTarget.quickLink.id, input);
        setStatusMessage(t('home.statusUpdated', { title: updated.title }));
      }
      await loadQuickLinks();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        void refreshSession();
      }
      throw error;
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;

    setDeleteError('');
    setIsDeleting(true);
    try {
      await deleteQuickLink(deleteTarget.id);
      const removedTitle = deleteTarget.title;
      setDeleteTarget(null);
      setStatusMessage(t('home.statusDeleted', { title: removedTitle }));
      await loadQuickLinks();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        void refreshSession();
        return;
      }
      setDeleteError(t('deleteQuickLinkModal.error'));
    } finally {
      setIsDeleting(false);
    }
  };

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
          <Group justify="space-between" align="flex-start" wrap="wrap">
            <div>
              <Title
                id="quick-links-heading"
                order={2}
                size="h3"
                c={SSVP_COLORS.vincentianBlue}
              >
                {t('home.quickLinksHeading')}
              </Title>
              <Text size="sm" c="dimmed">
                {t('home.quickLinksSubtitle')}
              </Text>
            </div>

            {canManage ? (
              <Button
                type="button"
                color="vincentianBlue"
                onClick={() => setDialogTarget({ mode: 'create' })}
              >
                {t('home.addQuickLink')}
              </Button>
            ) : null}
          </Group>

          <div role="status" aria-live="polite">
            {statusMessage ? (
              <Alert color="trailheadGreen" variant="light">
                {statusMessage}
              </Alert>
            ) : null}
          </div>

          {loadState === 'loading' ? (
            <Group gap="sm" role="status" aria-live="polite" py="md">
              <Loader size="sm" color="vincentianBlue" />
              <Text size="sm" c={SSVP_COLORS.text}>
                {t('home.loadingQuickLinks')}
              </Text>
            </Group>
          ) : null}

          {loadState === 'error' ? (
            <Alert color="cardinalRed" variant="light" role="alert">
              <Group justify="space-between" align="center" wrap="wrap" gap="sm">
                <Text size="sm">{t('home.quickLinksLoadError')}</Text>
                <Button
                  type="button"
                  size="xs"
                  color="vincentianBlue"
                  onClick={() => {
                    void loadQuickLinks();
                  }}
                >
                  {t('home.retry')}
                </Button>
              </Group>
            </Alert>
          ) : null}

          {loadState === 'ready' && quickLinks.length === 0 ? (
            <Card withBorder padding="lg">
              <Text size="sm" c="dimmed">
                {t('home.emptyQuickLinks')}
              </Text>
            </Card>
          ) : null}

          {loadState === 'ready' && quickLinks.length > 0 ? (
            <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
              {quickLinks.map((item) => {
                const external = isExternalUrl(item.url);

                return (
                  <Card
                    key={item.id}
                    withBorder
                    shadow="xs"
                    padding="lg"
                    className="quicklink-card"
                  >
                    <Stack gap="sm" justify="space-between" h="100%">
                      <Group justify="space-between" align="flex-start" wrap="nowrap" gap="xs">
                        {external ? (
                          <Anchor
                            component="a"
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            underline="hover"
                            style={{ flex: 1, minWidth: 0 }}
                          >
                            <Text fw={700} c={SSVP_COLORS.civicDenim}>
                              {item.title}
                            </Text>
                            <Text size="xs" c="dimmed" mt={4} style={{ overflowWrap: 'anywhere' }}>
                              {item.url}
                            </Text>
                            <span className="visually-hidden"> {t('home.opensInNewTab')}</span>
                          </Anchor>
                        ) : (
                          <Anchor
                            component={Link}
                            to={item.url}
                            underline="hover"
                            style={{ flex: 1, minWidth: 0 }}
                          >
                            <Text fw={700} c={SSVP_COLORS.civicDenim}>
                              {item.title}
                            </Text>
                            <Text size="xs" c="dimmed" mt={4} style={{ overflowWrap: 'anywhere' }}>
                              {item.url}
                            </Text>
                          </Anchor>
                        )}

                        <Badge
                          color={external ? 'secondhandCyan' : 'vincentianBlue'}
                          variant="light"
                          size="sm"
                          style={{ flexShrink: 0 }}
                        >
                          {external ? t('home.badgeExternal') : t('home.badgePortal')}
                        </Badge>
                      </Group>

                      {canManage ? (
                        <>
                          <Divider />
                          <Group justify="space-between" align="center" gap="xs" wrap="wrap">
                            <Text size="xs" c="dimmed">
                              {t('home.sortOrderLabel', { order: item.sortOrder })}
                            </Text>
                            <Group gap="xs">
                              <Button
                                type="button"
                                size="xs"
                                variant="default"
                                aria-label={t('home.editAriaLabel', { title: item.title })}
                                onClick={() =>
                                  setDialogTarget({ mode: 'edit', quickLink: item })
                                }
                              >
                                {t('home.edit')}
                              </Button>
                              <Button
                                type="button"
                                size="xs"
                                variant="light"
                                color="cardinalRed"
                                aria-label={t('home.deleteAriaLabel', { title: item.title })}
                                onClick={() => {
                                  setDeleteError('');
                                  setDeleteTarget(item);
                                }}
                              >
                                {t('home.delete')}
                              </Button>
                            </Group>
                          </Group>
                        </>
                      ) : null}
                    </Stack>
                  </Card>
                );
              })}
            </SimpleGrid>
          ) : null}
        </Stack>
      </section>

      <QuickLinkDialog
        target={dialogTarget}
        onClose={() => setDialogTarget(null)}
        onSubmit={handleSaveQuickLink}
      />

      <Modal
        opened={Boolean(deleteTarget)}
        onClose={() => {
          if (!isDeleting) {
            setDeleteError('');
            setDeleteTarget(null);
          }
        }}
        title={t('deleteQuickLinkModal.title')}
        centered
      >
        <Stack gap="md">
          {deleteError ? (
            <Alert color="cardinalRed" variant="light" role="alert">
              {deleteError}
            </Alert>
          ) : null}

          <Text size="sm">
            {t('deleteQuickLinkModal.message', {
              title: deleteTarget?.title ?? '',
            })}
          </Text>

          <Group justify="flex-end">
            <Button
              type="button"
              variant="default"
              disabled={isDeleting}
              onClick={() => {
                setDeleteError('');
                setDeleteTarget(null);
              }}
            >
              {t('deleteQuickLinkModal.cancel')}
            </Button>
            <Button
              type="button"
              color="cardinalRed"
              loading={isDeleting}
              onClick={() => {
                void handleConfirmDelete();
              }}
            >
              {isDeleting
                ? t('deleteQuickLinkModal.deleting')
                : t('deleteQuickLinkModal.confirm')}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
