import { useEffect, useState, type FormEvent } from 'react';
import {
  Alert,
  Button,
  Group,
  Modal,
  Stack,
  Text,
  Textarea,
  TextInput,
} from '@mantine/core';
import { useTranslation } from 'react-i18next';
import type { ScheduleSlot, SignupEntry } from '../types/portal';

export interface SignupDialogTarget {
  mode: 'create' | 'edit';
  slot: ScheduleSlot;
  entry?: SignupEntry;
  defaultMemberId: string;
  defaultMemberName: string;
}

interface SignupDialogProps {
  target: SignupDialogTarget | null;
  canEditMemberName: boolean;
  onClose: () => void;
  onSave: (payload: {
    mode: 'create' | 'edit';
    slotId: string;
    entryId?: string;
    memberId: string;
    memberName: string;
    note: string;
  }) => void;
}

export function SignupDialog({
  target,
  canEditMemberName,
  onClose,
  onSave,
}: SignupDialogProps) {
  const { t } = useTranslation();
  const [memberName, setMemberName] = useState('');
  const [note, setNote] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (target) {
      setMemberName(
        target.mode === 'edit' && target.entry
          ? target.entry.memberName
          : target.defaultMemberName,
      );
      setNote(target.mode === 'edit' && target.entry ? target.entry.note : '');
      setErrorMessage('');
    }
  }, [target]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!target) return;

    const trimmedName = memberName.trim();
    if (!trimmedName) {
      setErrorMessage(t('signupModal.errorMissingMemberName'));
      return;
    }

    const memberId =
      target.mode === 'edit' && target.entry
        ? target.entry.memberId
        : trimmedName === target.defaultMemberName
          ? target.defaultMemberId
          : `custom-${trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

    onSave({
      mode: target.mode,
      slotId: target.slot.id,
      entryId: target.entry?.id,
      memberId,
      memberName: trimmedName,
      note: note.trim(),
    });
    onClose();
  };

  return (
    <Modal
      opened={Boolean(target)}
      onClose={onClose}
      title={
        target?.mode === 'edit'
          ? t('signupModal.editTitle')
          : t('signupModal.createTitle')
      }
      centered
    >
      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          {target ? (
            <Text size="sm" c="dimmed">
              <strong>{target.slot.task}</strong> — {target.slot.date} (
              {target.slot.timeLabel})
            </Text>
          ) : null}

          {errorMessage ? (
            <Alert color="cardinalRed" variant="light" role="alert">
              {errorMessage}
            </Alert>
          ) : null}

          <TextInput
            label={t('signupModal.memberNameLabel')}
            name="memberName"
            required
            readOnly={!canEditMemberName}
            data-autofocus={canEditMemberName || undefined}
            description={
              !canEditMemberName ? t('signupModal.memberNameReadOnlyHint') : undefined
            }
            value={memberName}
            onChange={(e) => setMemberName(e.currentTarget.value)}
          />

          <Textarea
            label={t('signupModal.notesLabel')}
            name="signupNote"
            rows={2}
            data-autofocus={!canEditMemberName || undefined}
            placeholder={t('signupModal.notesPlaceholder')}
            value={note}
            onChange={(e) => setNote(e.currentTarget.value)}
          />

          <Group justify="flex-end" mt="xs">
            <Button type="button" variant="default" onClick={onClose}>
              {t('signupModal.cancel')}
            </Button>
            <Button
              type="submit"
              style={{
                backgroundColor:
                  target?.mode === 'create' ? '#B84E17' : undefined,
              }}
              color={target?.mode === 'edit' ? 'vincentianBlue' : 'callToAidOrange'}
            >
              {target?.mode === 'edit'
                ? t('signupModal.saveChanges')
                : t('signupModal.confirmSignup')}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
