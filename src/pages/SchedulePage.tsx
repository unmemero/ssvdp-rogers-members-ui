import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Group,
  Paper,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { CreateSheetDialog } from '../components/CreateSheetDialog';
import {
  SignupDialog,
  type SignupDialogTarget,
} from '../components/SignupDialog';
import { useAuthenticatedUser } from '../context/AuthContext';
import { INITIAL_SIGNUP_SHEETS } from '../data/mockSchedule';
import {
  canCreateSignupSheet,
  canEditOthersSignup,
  canEditSignup,
  getHighestRole,
} from '../lib/permissions';
import { SSVP_COLORS } from '../theme';
import type { SignupSheet } from '../types/portal';

export function SchedulePage() {
  const { t, i18n } = useTranslation();
  const user = useAuthenticatedUser();
  const displayName = user.displayName || user.name;
  const [sheets, setSheets] = useState<SignupSheet[]>(INITIAL_SIGNUP_SHEETS);
  const [selectedSheetId, setSelectedSheetId] = useState<string>(
    INITIAL_SIGNUP_SHEETS[0].id,
  );
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false);
  const [signupDialogTarget, setSignupDialogTarget] =
    useState<SignupDialogTarget | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    document.title = t('schedule.pageTitle');
  }, [t, i18n.language]);

  const canCreateSheet = canCreateSignupSheet(user.roles);
  const canManageOthers = canEditOthersSignup(user.roles);

  const selectedSheet = useMemo(
    () => sheets.find((sheet) => sheet.id === selectedSheetId) ?? sheets[0],
    [sheets, selectedSheetId],
  );

  const handleCreateSheet = (newSheet: SignupSheet) => {
    setSheets((prev) => [newSheet, ...prev]);
    setSelectedSheetId(newSheet.id);
    setStatusMessage(t('schedule.statusCreatedSheet', { title: newSheet.title }));
  };

  const handleSaveSignup = (payload: {
    mode: 'create' | 'edit';
    slotId: string;
    entryId?: string;
    memberId: string;
    memberName: string;
    note: string;
  }) => {
    setSheets((prev) =>
      prev.map((sheet) => {
        if (sheet.id !== selectedSheet.id) return sheet;

        return {
          ...sheet,
          slots: sheet.slots.map((slot) => {
            if (slot.id !== payload.slotId) return slot;

            if (payload.mode === 'edit' && payload.entryId) {
              return {
                ...slot,
                signups: slot.signups.map((entry) =>
                  entry.id === payload.entryId
                    ? {
                        ...entry,
                        memberName: payload.memberName,
                        note: payload.note,
                      }
                    : entry,
                ),
              };
            }

            if (slot.signups.length >= slot.capacity) {
              return slot;
            }

            return {
              ...slot,
              signups: [
                ...slot.signups,
                {
                  id: `signup-${Date.now()}`,
                  memberId: payload.memberId,
                  memberName: payload.memberName,
                  note: payload.note,
                  signedUpAt: new Date().toISOString().slice(0, 10),
                },
              ],
            };
          }),
        };
      }),
    );

    setStatusMessage(
      payload.mode === 'edit'
        ? t('schedule.statusUpdatedSignup', { name: payload.memberName })
        : t('schedule.statusSignedUp', { name: payload.memberName }),
    );
  };

  const handleRemoveSignup = (
    slotId: string,
    entryId: string,
    memberName: string,
  ) => {
    setSheets((prev) =>
      prev.map((sheet) => {
        if (sheet.id !== selectedSheet.id) return sheet;
        return {
          ...sheet,
          slots: sheet.slots.map((slot) =>
            slot.id === slotId
              ? {
                  ...slot,
                  signups: slot.signups.filter((entry) => entry.id !== entryId),
                }
              : slot,
          ),
        };
      }),
    );
    setStatusMessage(t('schedule.statusRemovedSignup', { name: memberName }));
  };

  const highestRoleLabel = t(`roles.${getHighestRole(user.roles)}`);
  const creatorLabel = `${displayName} (${highestRoleLabel})`;

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-start" wrap="wrap">
        <div>
          <Title
            id="main-heading"
            tabIndex={-1}
            order={1}
            c={SSVP_COLORS.civicDenim}
            mb={4}
          >
            {t('schedule.heading')}
          </Title>
          <Text c={SSVP_COLORS.text}>{t('schedule.subtitle')}</Text>
        </div>

        {canCreateSheet ? (
          <Button
            type="button"
            color="vincentianBlue"
            onClick={() => setIsCreateSheetOpen(true)}
          >
            {t('schedule.createSheetButton')}
          </Button>
        ) : null}
      </Group>

      <Alert color="vincentianBlue" variant="light">
        <strong>{t('schedule.permissionsPrefix', { roles: highestRoleLabel })}</strong>{' '}
        {canCreateSheet
          ? t('schedule.canCreateSheet')
          : t('schedule.cannotCreateSheet')}{' '}
        {canManageOthers
          ? t('schedule.canManageOthers')
          : t('schedule.canManageSelfOnly')}
      </Alert>

      <div role="status" aria-live="polite">
        {statusMessage ? (
          <Alert color="trailheadGreen" variant="light">
            {statusMessage}
          </Alert>
        ) : null}
      </div>

      <Group
        component="nav"
        aria-label={t('schedule.sheetsNavLabel')}
        gap="sm"
        wrap="wrap"
      >
        {sheets.map((sheet) => {
          const isSelected = sheet.id === selectedSheet.id;
          return (
            <Button
              key={sheet.id}
              type="button"
              variant={isSelected ? 'filled' : 'default'}
              color={isSelected ? 'vincentianBlue' : undefined}
              aria-pressed={isSelected}
              onClick={() => setSelectedSheetId(sheet.id)}
            >
              {sheet.title}
            </Button>
          );
        })}
      </Group>

      {selectedSheet ? (
        <Card withBorder shadow="xs" padding="lg">
          <Stack gap="md">
            <div>
              <Title order={2} size="h3" c={SSVP_COLORS.vincentianBlue}>
                {selectedSheet.title}
              </Title>
              {selectedSheet.description ? (
                <Text size="sm" c={SSVP_COLORS.text} mt={4}>
                  {selectedSheet.description}
                </Text>
              ) : null}
              <Text size="xs" c="dimmed" mt={4}>
                {t('schedule.createdBy', { author: selectedSheet.createdBy })}
              </Text>
            </div>

            <Table.ScrollContainer minWidth={720}>
              <Table
                striped
                highlightOnHover
                withTableBorder
                captionSide="top"
                verticalSpacing="sm"
              >
                <Table.Caption>
                  {t('schedule.tableCaption', { title: selectedSheet.title })}
                </Table.Caption>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th scope="col">{t('schedule.colDateTime')}</Table.Th>
                    <Table.Th scope="col">{t('schedule.colTask')}</Table.Th>
                    <Table.Th scope="col">{t('schedule.colSpots')}</Table.Th>
                    <Table.Th scope="col">{t('schedule.colSignedUp')}</Table.Th>
                    <Table.Th scope="col">{t('schedule.colActions')}</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {selectedSheet.slots.map((slot) => {
                    const filledCount = slot.signups.length;
                    const isFull = filledCount >= slot.capacity;
                    const currentUserSignedUp = slot.signups.some(
                      (entry) => entry.memberId === user.memberId,
                    );

                    return (
                      <Table.Tr key={slot.id}>
                        <Table.Th scope="row" fw={600}>
                          <div>{slot.date}</div>
                          <Text size="xs" c="dimmed" fw={400}>
                            {slot.timeLabel}
                          </Text>
                        </Table.Th>
                        <Table.Td>{slot.task}</Table.Td>
                        <Table.Td>
                          <Badge
                            color={isFull ? 'gray' : 'vincentianBlue'}
                            variant="light"
                          >
                            {t('schedule.spotsFilled', {
                              filled: filledCount,
                              capacity: slot.capacity,
                            })}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          {slot.signups.length === 0 ? (
                            <Text size="sm" c="dimmed" fs="italic">
                              {t('schedule.openNoSignups')}
                            </Text>
                          ) : (
                            <Stack
                              component="ul"
                              gap="xs"
                              m={0}
                              p={0}
                              style={{ listStyle: 'none' }}
                            >
                              {slot.signups.map((entry) => {
                                const allowedToEdit = canEditSignup(
                                  user.roles,
                                  user.memberId,
                                  entry.memberId,
                                );

                                return (
                                  <Paper
                                    key={entry.id}
                                    component="li"
                                    withBorder
                                    p="xs"
                                    bg="var(--bg)"
                                  >
                                    <Group
                                      justify="space-between"
                                      align="center"
                                      gap="xs"
                                      wrap="wrap"
                                    >
                                      <div>
                                        <Text size="sm" fw={600}>
                                          {entry.memberName}
                                        </Text>
                                        {entry.note ? (
                                          <Text size="xs" c="dimmed">
                                            {entry.note}
                                          </Text>
                                        ) : null}
                                      </div>

                                      {allowedToEdit ? (
                                        <Group gap="xs">
                                          <Button
                                            type="button"
                                            size="xs"
                                            variant="default"
                                            aria-label={t('schedule.editAriaLabel', {
                                              memberName: entry.memberName,
                                              task: slot.task,
                                            })}
                                            onClick={() =>
                                              setSignupDialogTarget({
                                                mode: 'edit',
                                                slot,
                                                entry,
                                                defaultMemberId: entry.memberId,
                                                defaultMemberName:
                                                  entry.memberName,
                                              })
                                            }
                                          >
                                            {t('schedule.edit')}
                                          </Button>
                                          <Button
                                            type="button"
                                            size="xs"
                                            variant="light"
                                            color="cardinalRed"
                                            aria-label={t('schedule.removeAriaLabel', {
                                              memberName: entry.memberName,
                                              task: slot.task,
                                            })}
                                            onClick={() =>
                                              handleRemoveSignup(
                                                slot.id,
                                                entry.id,
                                                entry.memberName,
                                              )
                                            }
                                          >
                                            {t('schedule.remove')}
                                          </Button>
                                        </Group>
                                      ) : null}
                                    </Group>
                                  </Paper>
                                );
                              })}
                            </Stack>
                          )}
                        </Table.Td>
                        <Table.Td>
                          <Group gap="xs" wrap="wrap">
                            {!isFull && !currentUserSignedUp ? (
                              <Button
                                type="button"
                                size="xs"
                                color="callToAidOrange"
                                style={{
                                  backgroundColor:
                                    SSVP_COLORS.callToAidOrangeAccessible,
                                }}
                                aria-label={t('schedule.signUpAriaLabel', {
                                  task: slot.task,
                                  date: slot.date,
                                })}
                                onClick={() =>
                                  setSignupDialogTarget({
                                    mode: 'create',
                                    slot,
                                    defaultMemberId: user.memberId,
                                    defaultMemberName: displayName,
                                  })
                                }
                              >
                                {t('schedule.signUp')}
                              </Button>
                            ) : null}

                            {!isFull && canManageOthers ? (
                              <Button
                                type="button"
                                size="xs"
                                variant="outline"
                                color="vincentianBlue"
                                aria-label={t('schedule.addMemberAriaLabel', {
                                  task: slot.task,
                                  date: slot.date,
                                })}
                                onClick={() =>
                                  setSignupDialogTarget({
                                    mode: 'create',
                                    slot,
                                    defaultMemberId: user.memberId,
                                    defaultMemberName: '',
                                  })
                                }
                              >
                                {t('schedule.addMember')}
                              </Button>
                            ) : null}

                            {isFull ? (
                              <Text size="sm" c="dimmed" fs="italic">
                                {t('schedule.slotFull')}
                              </Text>
                            ) : null}
                          </Group>
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </Stack>
        </Card>
      ) : null}

      <CreateSheetDialog
        isOpen={isCreateSheetOpen}
        createdBy={creatorLabel}
        onClose={() => setIsCreateSheetOpen(false)}
        onCreate={handleCreateSheet}
      />

      <SignupDialog
        target={signupDialogTarget}
        canEditMemberName={canManageOthers}
        onClose={() => setSignupDialogTarget(null)}
        onSave={handleSaveSignup}
      />
    </Stack>
  );
}
