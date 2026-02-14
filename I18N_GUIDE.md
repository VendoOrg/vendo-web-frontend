# Internationalization (i18n) Implementation Guide

## Overview

Vendo now supports full internationalization with three languages:
- **English (en)** - Default language
- **French (fr)** - Français
- **Arabic (ar)** - العربية (with RTL support)

## How It Works

### 1. **Language Detection & Loading**
- On initial page load, the system checks:
  1. User's language preference stored in cookies (`vendo_language`)
  2. Browser's preferred language (from `navigator.language`)
  3. Falls back to English if neither is available

### 2. **Cookie-Based Persistence**
- Language preference is saved to a cookie (`vendo_language`) that persists for 365 days
- Cookie is automatically set when user changes language
- Automatically loaded on page refresh and subsequent visits

### 3. **RTL (Right-to-Left) Support**
- Arabic automatically triggers RTL layout
- HTML `dir` attribute is updated to "rtl" for Arabic
- All components respect RTL direction

## File Structure

```
/public/locales/
  ├── en.json          # English translations
  ├── fr.json          # French translations
  └── ar.json          # Arabic translations

/lib/
  ├── i18n.ts          # Core i18n utilities
  └── language-context.tsx  # Language provider and hook

/components/
  └── language-selector.tsx  # Language switcher component
```

## Usage Guide

### Using Translations in Components

```tsx
'use client'

import { useLanguage } from '@/lib/language-context'

export function MyComponent() {
  const { t, language, setLanguage, isRTL } = useLanguage()

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'}>
      <h1>{t('home.title')}</h1>
      <p>{t('home.subtitle')}</p>
    </div>
  )
}
```

### Translation Key Structure

Translation keys are dot-separated paths:
- `home.title` → `translations.home.title`
- `navigation.marketplace` → `translations.navigation.marketplace`
- `auth.login.email` → `translations.auth.login.email`

### The `useLanguage` Hook

```tsx
const { 
  language,      // Current language ('en', 'fr', 'ar')
  translations,  // Full translations object
  setLanguage,   // Function to change language
  t,             // Translation function: t('key.path') → translated string
  isRTL          // Boolean: true if current language is RTL
} = useLanguage()
```

### Language Selector Component

The `LanguageSelector` component is a ready-to-use dropdown:

```tsx
import { LanguageSelector } from '@/components/language-selector'

export function Header() {
  return (
    <nav>
      <LanguageSelector />
    </nav>
  )
}
```

## Adding New Translations

### 1. Add to all translation files
Add your key to `/public/locales/en.json`, `/public/locales/fr.json`, and `/public/locales/ar.json`:

```json
{
  "mySection": {
    "myKey": "English text here"
  }
}
```

### 2. Use in component
```tsx
const { t } = useLanguage()
<button>{t('mySection.myKey')}</button>
```

## RTL Layout Tips

### Conditional Classes
```tsx
<div className={isRTL ? 'text-right' : 'text-left'}>
```

### Flexbox Direction
```tsx
<div className={isRTL ? 'flex-row-reverse' : 'flex-row'}>
```

### Spacing Direction
```tsx
// For padding/margin in specific direction:
// When RTL: use 'pe-' (padding-end) for right side
// When LTR: use 'ps-' (padding-start) for left side
```

### Using Logical Properties
Tailwind supports logical properties for auto RTL handling:
- `ps-` (start) = left in LTR, right in RTL
- `pe-` (end) = right in LTR, left in RTL
- `ms-` (start margin)
- `me-` (end margin)

## Cookie Management

The system automatically manages cookies:

```tsx
// Cookies are set to 365 days automatically
// when language is changed via setLanguage()

// Manual cookie operations (if needed):
import { LANGUAGE_COOKIE } from '@/lib/i18n'

// Get cookie value:
const getCookie = (name: string) => {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop()?.split(';').shift()
  return null
}

// Set cookie value:
const setCookie = (name: string, value: string, days: number) => {
  const date = new Date()
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000)
  document.cookie = `${name}=${value};expires=${date.toUTCString()};path=/`
}
```

## Best Practices

1. **Always use translation keys, never hardcode text** - Makes it easier to maintain
2. **Keep keys organized hierarchically** - Group related translations together
3. **Test all languages** - Especially check RTL layouts for Arabic
4. **Handle missing translations gracefully** - The `t()` function returns the key path if translation is missing
5. **Use the `isRTL` flag for layout decisions** - Don't hardcode direction assumptions

## Common Translation Keys

### Navigation
- `navigation.home` - Home
- `navigation.marketplace` - Marketplace
- `navigation.myListings` - My Listings
- `navigation.login` - Login
- `navigation.signup` - Sign Up
- `navigation.logout` - Logout

### Common Actions
- `common.loading` - Loading...
- `common.error` - Error
- `common.success` - Success

### Forms
- `create.errors.selectPlatform` - Please select a platform
- `checkout.errors.selectPayment` - Please select a payment method
- `auth.signup.passwordMismatch` - Passwords do not match

## Current Language Support

### Available Translations by Section

- **Common** - Basic UI terms
- **Navigation** - Navigation links
- **Home** - Homepage content
- **Auth** - Login and signup forms
- **Marketplace** - Listing browsing
- **Listing** - Listing details
- **Create** - Listing creation form
- **MyListings** - User's listings dashboard
- **Checkout** - Payment and auction bidding

## Troubleshooting

### Language not persisting
- Check browser's cookie settings
- Verify cookie isn't being blocked
- Check Application tab in DevTools → Cookies

### RTL not working
- Ensure `dir` attribute is set on parent element
- Check that `isRTL` is true for Arabic
- Verify translations are loading for 'ar' language

### Missing translations
- Check translation file has correct key path
- Verify key spelling matches exactly
- Check JSON syntax in translation files

## Future Enhancements

Potential improvements:
- [ ] Add more languages (Spanish, German, etc.)
- [ ] Implement lazy loading for translation files
- [ ] Add translation management UI
- [ ] Support for pluralization rules
- [ ] Translation key validation on build
- [ ] Analytics for language preferences
