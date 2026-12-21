import { useEffect, useState, type FormEvent } from 'react';
import {
  Alert,
  Button,
  Group,
  Modal,
  NumberInput,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  TextInput,
} from '@mantine/core';
import { useTranslation } from 'react-i18next';
import type { ScheduleSlot, SignupSheet } from '../types/portal';

interface DraftSlot {
  key: string;
  date: string;
  timeLabel: string;
  task: string;
  capacity: number;
}

interface CreateSheetDialogProps {
  isOpen: boolean;
  createdBy: string;
  onClose: () => void;
  onCreate: (sheet: SignupSheet) => void;
}

function makeEmptySlot(index: number): DraftSlot {
  return {
    key: `draft-${Date.now()}-${index}`,
    date: '',
    timeLabel: '',
    task: '',
    capacity: 2,
  };
}

export function CreateSheetDialog({
  isOpen,
  createdBy,
  onClose,
  onCreate,
}: CreateSheetDialogProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [slots, setSlots] = useState<DraftSlot[]>(() => [makeEmptySlot(0)]);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setDescription('');
      setSlots([makeEmptySlot(0)]);
      setErrorMessage('');
    }
  }, [isOpen]);

  const handleSlotChange = <K extends keyof DraftSlot>(
    key: string,
    field: K,
    value: DraftSlot[K],
  ) => {
    setSlots((prev) =>
      prev.map((slot) => (slot.key === key ? { ...slot, [field]: value } : slot)),
    );
  };

  const handleAddSlot = () => {
    setSlots((prev) => [...prev, makeEmptySlot(prev.length)]);
  };

  const handleRemoveSlot = (key: string) => {
    setSlots((prev) => (prev.length > 1 ? prev.filter((s) => s.key !== key) : prev));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMessage(t('createSheetModal.errorMissingTitle'));
      return;
    }

    const validSlots: ScheduleSlot[] = [];
    for (let i = 0; i < slots.length; i += 1) {
      const s = slots[i];
      if (!s.date.trim() || !s.timeLabel.trim() || !s.task.trim()) {
        setErrorMessage(
          t('createSheetModal.errorMissingSlotFields', { index: i + 1 }),
        );
        return;
      }
      validSlots.push({
        id: `slot-${Date.now()}-${i}`,
        date: s.date.trim(),
        timeLabel: s.timeLabel.trim(),
        task: s.task.trim(),
        capacity: Math.max(1, Number(s.capacity) || 1),
        signups: [],
      });
    }

    onCreate({
      id: `sheet-${Date.now()}`,
      title: trimmedTitle,
      description: description.trim(),
      createdBy,
      slots: validSlots,
    });
    onClose();
  };

  return (
    <Modal
      opened={isOpen}
      onClose={onClose}
      title={t('createSheetModal.title')}
      size="lg"
      centered
    >
      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          {errorMessage ? (
            <Alert color="cardinalRed" variant="light" role="alert">
              {errorMessage}
            </Alert>
          ) : null}

          <TextInput
            label={t('createSheetModal.sheetTitleLabel')}
            name="sheetTitle"
            required
            data-autofocus
            value={title}
            onChange={(e) => setTitle(e.currentTarget.value)}
          />

          <Textarea
            label={t('createSheetModal.descriptionLabel')}
            name="sheetDescription"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.currentTarget.value)}
          />

          <Stack gap="sm">
            <Text fw={700} size="sm">
              {t('createSheetModal.slotsHeading')}
            </Text>

            {slots.map((slot, index) => (
              <Paper key={slot.key} withBorder p="md" bg="var(--bg)">
                <Group justify="space-between" mb="xs">
                  <Text fw={600} size="sm">
                    {t('createSheetModal.slotNumber', { index: index + 1 })}
                  </Text>
                  {slots.length > 1 ? (
                    <Button
                      type="button"
                      size="xs"
                      variant="light"
                      color="cardinalRed"
                      onClick={() => handleRemoveSlot(slot.key)}
                    >
                      {t('createSheetModal.removeSlot', { index: index + 1 })}
                    </Button>
                  ) : null}
                </Group>

                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
                  <TextInput
                    label={t('createSheetModal.dateLabel')}
                    name={`slotDate-${index}`}
                    type="date"
                    required
                    value={slot.date}
                    onChange={(e) =>
                      handleSlotChange(slot.key, 'date', e.currentTarget.value)
                    }
                  />

                  <TextInput
                    label={t('createSheetModal.timeLabel')}
                    name={`slotTime-${index}`}
                    required
                    placeholder={t('createSheetModal.timePlaceholder')}
                    value={slot.timeLabel}
                    onChange={(e) =>
                      handleSlotChange(slot.key, 'timeLabel', e.currentTarget.value)
                    }
                  />

                  <TextInput
                    label={t('createSheetModal.taskLabel')}
                    name={`slotTask-${index}`}
                    required
                    placeholder={t('createSheetModal.taskPlaceholder')}
                    value={slot.task}
                    onChange={(e) =>
                      handleSlotChange(slot.key, 'task', e.currentTarget.value)
                    }
                  />

                  <NumberInput
                    label={t('createSheetModal.spotsLabel')}
                    name={`slotCapacity-${index}`}
                    min={1}
                    max={50}
                    required
                    value={slot.capacity}
                    onChange={(value) =>
                      handleSlotChange(
                        slot.key,
                        'capacity',
                        Math.max(1, Number(value) || 1),
                      )
                    }
                  />
                </SimpleGrid>
              </Paper>
            ))}

            <div>
              <Button
                type="button"
                variant="outline"
                color="vincentianBlue"
                size="xs"
                onClick={handleAddSlot}
              >
                {t('createSheetModal.addAnotherSlot')}
              </Button>
            </div>
          </Stack>

          <Group justify="flex-end" mt="xs">
            <Button type="button" variant="default" onClick={onClose}>
              {t('createSheetModal.cancel')}
            </Button>
            <Button type="submit" color="vincentianBlue">
              {t('createSheetModal.submit')}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
