import { useEffect, useState, type FormEvent } from 'react';
import {
  Alert,
  Button,
  Group,
  Modal,
  NumberInput,
  Stack,
  TextInput,
} from '@mantine/core';
import { useTranslation } from 'react-i18next';
import {
  ApiError,
  isSafeQuickLinkUrl,
  type QuickLinkMutationInput,
} from '../lib/api';
import type { QuickLink } from '../types/portal';

const MAX_TITLE_LENGTH = 128;
const MAX_URL_LENGTH = 2048;
const MIN_SORT_ORDER = 0;
const MAX_SORT_ORDER = 100;

export type QuickLinkDialogTarget =
  | { mode: 'create' }
  | { mode: 'edit'; quickLink: QuickLink };

interface QuickLinkDialogProps {
  target: QuickLinkDialogTarget | null;
  onClose: () => void;
  onSubmit: (input: QuickLinkMutationInput) => Promise<void>;
}

export function QuickLinkDialog({
  target,
  onClose,
  onSubmit,
}: QuickLinkDialogProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [titleEs, setTitleEs] = useState('');
  const [url, setUrl] = useState('');
  const [sortOrder, setSortOrder] = useState<string | number>(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (target) {
      if (target.mode === 'edit') {
        setTitle(target.quickLink.title);
        setTitleEs(target.quickLink.titleEs ?? '');
        setUrl(target.quickLink.url);
        setSortOrder(target.quickLink.sortOrder);
      } else {
        setTitle('');
        setTitleEs('');
        setUrl('');
        setSortOrder(0);
      }
      setErrorMessage('');
      setIsSaving(false);
    }
  }, [target]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!target || isSaving) return;

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMessage(t('quickLinkModal.errors.missingTitle'));
      return;
    }
    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setErrorMessage(t('quickLinkModal.errors.titleTooLong'));
      return;
    }

    const trimmedTitleEs = titleEs.trim();
    if (trimmedTitleEs.length > MAX_TITLE_LENGTH) {
      setErrorMessage(t('quickLinkModal.errors.titleEsTooLong'));
      return;
    }

    const trimmedUrl = url.trim();
    if (!isSafeQuickLinkUrl(trimmedUrl)) {
      setErrorMessage(t('quickLinkModal.errors.invalidUrl'));
      return;
    }

    const parsedOrder =
      typeof sortOrder === 'number'
        ? sortOrder
        : sortOrder.trim() === ''
          ? 0
          : Number(sortOrder);

    if (
      !Number.isInteger(parsedOrder) ||
      parsedOrder < MIN_SORT_ORDER ||
      parsedOrder > MAX_SORT_ORDER
    ) {
      setErrorMessage(t('quickLinkModal.errors.invalidSortOrder'));
      return;
    }

    setErrorMessage('');
    setIsSaving(true);
    try {
      await onSubmit({
        title: trimmedTitle,
        titleEs: trimmedTitleEs || null,
        url: trimmedUrl,
        sortOrder: parsedOrder,
      });
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 403) {
          setErrorMessage(t('quickLinkModal.errors.forbidden'));
        } else if (error.status === 400 && error.message.trim()) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage(t('quickLinkModal.errors.generic'));
        }
      } else {
        setErrorMessage(t('quickLinkModal.errors.generic'));
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      opened={Boolean(target)}
      onClose={() => {
        if (!isSaving) onClose();
      }}
      title={
        target?.mode === 'edit'
          ? t('quickLinkModal.editTitle')
          : t('quickLinkModal.createTitle')
      }
      centered
    >
      <form
        onSubmit={(event) => {
          void handleSubmit(event);
        }}
        noValidate
      >
        <Stack gap="md">
          {errorMessage ? (
            <Alert color="cardinalRed" variant="light" role="alert">
              {errorMessage}
            </Alert>
          ) : null}

          <TextInput
            label={t('quickLinkModal.titleLabel')}
            name="quickLinkTitle"
            placeholder={t('quickLinkModal.titlePlaceholder')}
            maxLength={MAX_TITLE_LENGTH}
            required
            data-autofocus
            disabled={isSaving}
            value={title}
            onChange={(event) => setTitle(event.currentTarget.value)}
          />

          <TextInput
            label={t('quickLinkModal.titleEsLabel')}
            description={t('quickLinkModal.titleEsHint')}
            name="quickLinkTitleEs"
            placeholder={t('quickLinkModal.titleEsPlaceholder')}
            maxLength={MAX_TITLE_LENGTH}
            disabled={isSaving}
            value={titleEs}
            onChange={(event) => setTitleEs(event.currentTarget.value)}
          />

          <TextInput
            label={t('quickLinkModal.urlLabel')}
            description={t('quickLinkModal.urlHint')}
            name="quickLinkUrl"
            placeholder={t('quickLinkModal.urlPlaceholder')}
            maxLength={MAX_URL_LENGTH}
            required
            disabled={isSaving}
            value={url}
            onChange={(event) => setUrl(event.currentTarget.value)}
          />

          <NumberInput
            label={t('quickLinkModal.sortOrderLabel')}
            description={t('quickLinkModal.sortOrderHint')}
            name="quickLinkSortOrder"
            min={MIN_SORT_ORDER}
            max={MAX_SORT_ORDER}
            allowDecimal={false}
            clampBehavior="strict"
            disabled={isSaving}
            value={sortOrder}
            onChange={setSortOrder}
          />

          <Group justify="flex-end" mt="xs">
            <Button
              type="button"
              variant="default"
              disabled={isSaving}
              onClick={onClose}
            >
              {t('quickLinkModal.cancel')}
            </Button>
            <Button type="submit" color="vincentianBlue" loading={isSaving}>
              {isSaving
                ? t('quickLinkModal.saving')
                : target?.mode === 'edit'
                  ? t('quickLinkModal.saveSubmit')
                  : t('quickLinkModal.createSubmit')}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
