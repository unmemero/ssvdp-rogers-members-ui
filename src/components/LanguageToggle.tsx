import { Button, Group } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import {
  normalizeLanguage,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from '../i18n';
import { SSVP_COLORS } from '../theme';

interface LanguageToggleProps {
  variant?: 'onBrand' | 'onLight';
}

export function LanguageToggle({ variant = 'onBrand' }: LanguageToggleProps) {
  const { t, i18n } = useTranslation();
  const currentLang = normalizeLanguage(i18n.language);

  const handleLanguageChange = (lng: SupportedLanguage) => {
    void i18n.changeLanguage(lng);
  };

  return (
    <Group
      role="group"
      aria-label={t('brand.languageSelectorLabel')}
      gap={4}
      wrap="nowrap"
    >
      {SUPPORTED_LANGUAGES.map((lng) => {
        const active = currentLang === lng;
        if (variant === 'onLight') {
          return (
            <Button
              key={lng}
              type="button"
              size="xs"
              variant={active ? 'filled' : 'outline'}
              color="vincentianBlue"
              aria-pressed={active}
              onClick={() => handleLanguageChange(lng)}
              style={{ fontWeight: 700 }}
            >
              {lng.toUpperCase()}
            </Button>
          );
        }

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
  );
}
