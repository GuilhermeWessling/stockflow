import {
  Bell,
  Building2,
  CreditCard,
  Globe,
  Shield,
  UserCircle2,
  Zap,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, Input, Select } from '../components/ui/Field'
import { LoadingState } from '../components/ui/States'
import { useToast } from '../components/providers/ToastProvider'
import { useAuthUser } from '../hooks/useAuthUser'
import { useUserSettings } from '../hooks/useUserSettings'
import {
  defaultSettings,
  saveUserSettings,
  type CurrencyCode,
  type LanguagePreference,
  type ThemePreference,
  type UnitType,
  type UserSettings,
} from '../services/settings'
import { useI18n } from '../components/providers/I18nProvider'

type SettingsSection =
  | 'profile'
  | 'company'
  | 'notifications'
  | 'security'
  | 'billing'
  | 'integrations'

type SectionItem = {
  id: SettingsSection
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const copyMap = {
  pt: {
    title: 'Configurações',
    description: 'Gerencie as preferências do sistema e da sua conta',
    profile: 'Perfil do Usuário',
    company: 'Dados da Empresa',
    notifications: 'Notificações',
    security: 'Segurança',
    billing: 'Plano e Cobrança',
    integrations: 'Integrações',
    changePhoto: 'Alterar Foto',
    firstName: 'Nome',
    lastName: 'Sobrenome',
    email: 'E-mail',
    phone: 'Telefone',
    role: 'Cargo',
    companyName: 'Nome da Empresa',
    companyEmail: 'E-mail Corporativo',
    theme: 'Tema',
    language: 'Idioma',
    currency: 'Moeda Padrão',
    unit: 'Unidade Padrão',
    system: 'Seguir sistema',
    light: 'Claro',
    dark: 'Escuro',
    save: 'Salvar Alterações',
    saving: 'Salvando...',
    cancel: 'Cancelar',
    discarded: 'Alterações descartadas.',
    success: 'Configurações salvas com sucesso.',
    error: 'Erro ao salvar configurações.',
    accountAuth: 'Conta autenticada',
    passwordMgmt: 'Gestão de senha',
    passwordInfo: 'A troca de senha deve ser feita pelo fluxo de autenticação do Firebase.',
    availableIntegrations: 'Integrações disponíveis',
    integrationsInfo: 'Esta seção pode centralizar conectores, ERP, e-commerce e gateways.',
    currentPlan: 'Plano atual',
    billingInfo: 'Estrutura preparada para futura integração com billing.',
    status: 'Status',
    statusInfo: 'Use esta seção para centralizar informações de assinatura e cobrança.',
    notificationsInfo: 'Notificações podem ser expandidas nesta próxima fase.',
  },
  en: {
    title: 'Settings',
    description: 'Manage system and account preferences',
    profile: 'User Profile',
    company: 'Company Data',
    notifications: 'Notifications',
    security: 'Security',
    billing: 'Plan and Billing',
    integrations: 'Integrations',
    changePhoto: 'Change Photo',
    firstName: 'First Name',
    lastName: 'Last Name',
    email: 'Email',
    phone: 'Phone',
    role: 'Role',
    companyName: 'Company Name',
    companyEmail: 'Corporate Email',
    theme: 'Theme',
    language: 'Language',
    currency: 'Default Currency',
    unit: 'Default Unit',
    system: 'Follow system',
    light: 'Light',
    dark: 'Dark',
    save: 'Save Changes',
    saving: 'Saving...',
    cancel: 'Cancel',
    discarded: 'Changes discarded.',
    success: 'Settings saved successfully.',
    error: 'Error saving settings.',
    accountAuth: 'Authenticated account',
    passwordMgmt: 'Password management',
    passwordInfo: 'Password changes must be done through the Firebase authentication flow.',
    availableIntegrations: 'Available integrations',
    integrationsInfo: 'This section can centralize connectors, ERP, e-commerce, and gateways.',
    currentPlan: 'Current plan',
    billingInfo: 'Structure prepared for future billing integration.',
    status: 'Status',
    statusInfo: 'Use this section to centralize subscription and billing information.',
    notificationsInfo: 'Notifications can be expanded in the next phase.',
  },
  fr: {
    title: 'Paramètres',
    description: 'Gérez les préférences du système et du compte',
    profile: "Profil de l'utilisateur",
    company: "Données de l'entreprise",
    notifications: 'Notifications',
    security: 'Sécurité',
    billing: 'Plan et Facturation',
    integrations: 'Intégrations',
    changePhoto: 'Changer la photo',
    firstName: 'Prénom',
    lastName: 'Nom',
    email: 'E-mail',
    phone: 'Téléphone',
    role: 'Rôle',
    companyName: "Nom de l'entreprise",
    companyEmail: 'E-mail professionnel',
    theme: 'Thème',
    language: 'Langue',
    currency: 'Devise par défaut',
    unit: 'Unité par défaut',
    system: 'Suivre le système',
    light: 'Clair',
    dark: 'Sombre',
    save: 'Enregistrer',
    saving: 'Enregistrement...',
    cancel: 'Annuler',
    discarded: 'Modifications annulées.',
    success: 'Paramètres enregistrés avec succès.',
    error: "Erreur lors de l'enregistrement.",
    accountAuth: 'Compte authentifié',
    passwordMgmt: 'Gestion du mot de passe',
    passwordInfo: "Le changement de mot de passe doit passer par le flux d'authentification Firebase.",
    availableIntegrations: 'Intégrations disponibles',
    integrationsInfo: 'Cette section peut centraliser les connecteurs, ERP, e-commerce et passerelles.',
    currentPlan: 'Plan actuel',
    billingInfo: 'Structure préparée pour une future intégration de facturation.',
    status: 'Statut',
    statusInfo: "Utilisez cette section pour centraliser les informations d'abonnement et de facturation.",
    notificationsInfo: 'Les notifications peuvent être étendues dans la prochaine phase.',
  },
  es: {
    title: 'Configuración',
    description: 'Gestiona las preferencias del sistema y de la cuenta',
    profile: 'Perfil del Usuario',
    company: 'Datos de la Empresa',
    notifications: 'Notificaciones',
    security: 'Seguridad',
    billing: 'Plan y Cobranza',
    integrations: 'Integraciones',
    changePhoto: 'Cambiar Foto',
    firstName: 'Nombre',
    lastName: 'Apellido',
    email: 'Correo',
    phone: 'Teléfono',
    role: 'Cargo',
    companyName: 'Nombre de la Empresa',
    companyEmail: 'Correo Corporativo',
    theme: 'Tema',
    language: 'Idioma',
    currency: 'Moneda Predeterminada',
    unit: 'Unidad Predeterminada',
    system: 'Seguir sistema',
    light: 'Claro',
    dark: 'Oscuro',
    save: 'Guardar Cambios',
    saving: 'Guardando...',
    cancel: 'Cancelar',
    discarded: 'Cambios descartados.',
    success: 'Configuración guardada con éxito.',
    error: 'Error al guardar configuración.',
    accountAuth: 'Cuenta autenticada',
    passwordMgmt: 'Gestión de contraseña',
    passwordInfo: 'El cambio de contraseña debe hacerse por el flujo de Firebase.',
    availableIntegrations: 'Integraciones disponibles',
    integrationsInfo: 'Esta sección puede centralizar conectores, ERP, e-commerce y gateways.',
    currentPlan: 'Plan actual',
    billingInfo: 'Estructura preparada para futura integración de billing.',
    status: 'Estado',
    statusInfo: 'Usa esta sección para centralizar información de suscripción y cobro.',
    notificationsInfo: 'Las notificaciones pueden ampliarse en la próxima fase.',
  },
} as const

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-200 py-5 last:border-b-0 dark:border-slate-800">
      <div>
        <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-11 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  )
}

function getInitials(firstName: string, lastName: string) {
  const first = firstName.trim().charAt(0).toUpperCase()
  const last = lastName.trim().charAt(0).toUpperCase()
  return `${first || 'U'}${last || ''}`.trim()
}

export default function Settings() {
  const { locale } = useI18n()
  const copy = copyMap[locale]

  const sections: SectionItem[] = [
    { id: 'profile', label: copy.profile, icon: UserCircle2 },
    { id: 'company', label: copy.company, icon: Building2 },
    { id: 'notifications', label: copy.notifications, icon: Bell },
    { id: 'security', label: copy.security, icon: Shield },
    { id: 'billing', label: copy.billing, icon: CreditCard },
    { id: 'integrations', label: copy.integrations, icon: Zap },
  ]

  const { user } = useAuthUser()
  const { settings, loading } = useUserSettings(user?.uid)
  const { showToast } = useToast()

  const [activeSection, setActiveSection] = useState<SettingsSection>('profile')
  const [form, setForm] = useState<UserSettings>(defaultSettings)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const authDisplayName = user?.displayName?.trim() || ''
    const authEmail = user?.email?.trim() || ''

    const [firstNameFromAuth, ...restName] = authDisplayName.split(' ')
    const lastNameFromAuth = restName.join(' ').trim()

    setForm({
      ...settings,
      firstName:
        settings.firstName && settings.firstName !== defaultSettings.firstName
          ? settings.firstName
          : firstNameFromAuth || settings.firstName,
      lastName:
        settings.lastName && settings.lastName !== defaultSettings.lastName
          ? settings.lastName
          : lastNameFromAuth || settings.lastName,
      userEmail: settings.userEmail || authEmail,
    })
  }, [settings, user])

  const userInitials = useMemo(
    () => getInitials(form.firstName, form.lastName),
    [form.firstName, form.lastName],
  )

  if (loading) {
    return <LoadingState message={`${copy.title}...`} />
  }

  async function handleSave() {
    if (!user) return

    setSaving(true)

    try {
      await saveUserSettings(user.uid, {
        ...form,
        userEmail: form.userEmail || user.email || '',
      })

      showToast({
        kind: 'success',
        title: copy.success,
      })
    } catch {
      showToast({
        kind: 'error',
        title: copy.error,
      })
    } finally {
      setSaving(false)
    }
  }

  function handleCancel() {
    setForm(settings)

    showToast({
      kind: 'info',
      title: copy.discarded,
    })
  }

  function updateField<K extends keyof UserSettings>(
    field: K,
    value: UserSettings[K],
  ) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  return (
    <div className="min-h-full space-y-6 bg-slate-50 p-6 dark:bg-slate-950">
      <div>
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {copy.title}
        </h1>
        <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
          {copy.description}
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <Card className="p-3">
          <div className="space-y-2">
            {sections.map((section) => {
              const Icon = section.icon
              const active = activeSection === section.id

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors ${
                    active
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-base font-medium">{section.label}</span>
                </button>
              )
            })}
          </div>
        </Card>

        <div className="space-y-6">
          {activeSection === 'profile' && (
            <Card>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {copy.profile}
              </h2>

              <div className="mt-6 flex items-center gap-4">
                <div className="flex h-[74px] w-[74px] items-center justify-center rounded-full bg-blue-600 text-3xl font-semibold text-white">
                  {userInitials}
                </div>

                <Button variant="secondary" type="button">
                  {copy.changePhoto}
                </Button>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <Field label={copy.firstName}>
                  <Input
                    value={form.firstName}
                    onChange={(event) => updateField('firstName', event.target.value)}
                    className="h-12 rounded-xl"
                  />
                </Field>

                <Field label={copy.lastName}>
                  <Input
                    value={form.lastName}
                    onChange={(event) => updateField('lastName', event.target.value)}
                    className="h-12 rounded-xl"
                  />
                </Field>

                <div className="md:col-span-2">
                  <Field label={copy.email}>
                    <Input
                      type="email"
                      value={form.userEmail}
                      onChange={(event) => updateField('userEmail', event.target.value)}
                      className="h-12 rounded-xl"
                    />
                  </Field>
                </div>

                <div className="md:col-span-2">
                  <Field label={copy.phone}>
                    <Input
                      value={form.userPhone}
                      onChange={(event) => updateField('userPhone', event.target.value)}
                      className="h-12 rounded-xl"
                    />
                  </Field>
                </div>

                <div className="md:col-span-2">
                  <Field label={copy.role}>
                    <Input
                      value={form.userRole}
                      onChange={(event) => updateField('userRole', event.target.value)}
                      className="h-12 rounded-xl"
                    />
                  </Field>
                </div>
              </div>
            </Card>
          )}

          {activeSection === 'company' && (
            <Card>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {copy.company}
              </h2>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <Field label={copy.companyName}>
                    <Input
                      value={form.companyName}
                      onChange={(event) => updateField('companyName', event.target.value)}
                      className="h-12 rounded-xl"
                    />
                  </Field>
                </div>

                <Field label={copy.companyEmail}>
                  <Input
                    type="email"
                    value={form.companyEmail}
                    onChange={(event) => updateField('companyEmail', event.target.value)}
                    className="h-12 rounded-xl"
                  />
                </Field>
              </div>
            </Card>
          )}

          {activeSection === 'notifications' && (
            <Card>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {copy.notifications}
              </h2>

              <div className="mt-6">
                <ToggleRow
                  title={copy.notifications}
                  description={copy.notificationsInfo}
                  checked={true}
                  onChange={() => {}}
                />
              </div>
            </Card>
          )}

          {activeSection === 'security' && (
            <Card>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {copy.security}
              </h2>

              <div className="mt-6 space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {copy.accountAuth}
                  </p>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {user?.email || '—'}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {copy.passwordMgmt}
                  </p>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {copy.passwordInfo}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {activeSection === 'billing' && (
            <Card>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {copy.billing}
              </h2>

              <div className="mt-6 space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {copy.currentPlan}
                  </p>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {copy.billingInfo}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {copy.status}
                  </p>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {copy.statusInfo}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {activeSection === 'integrations' && (
            <Card>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {copy.integrations}
              </h2>

              <div className="mt-6 space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {copy.availableIntegrations}
                  </p>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {copy.integrationsInfo}
                  </p>
                </div>
              </div>
            </Card>
          )}

          <Card>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {copy.theme}
            </h2>

            <div className="mt-6 grid gap-4 md:grid-cols-4">
              <Field label={copy.theme}>
                <Select
                  value={form.themePreference}
                  onChange={(event) =>
                    updateField('themePreference', event.target.value as ThemePreference)
                  }
                  className="h-12 rounded-xl"
                >
                  <option value="system">{copy.system}</option>
                  <option value="light">{copy.light}</option>
                  <option value="dark">{copy.dark}</option>
                </Select>
              </Field>

              <Field label={copy.language}>
                <Select
                  value={form.languagePreference}
                  onChange={(event) =>
                    updateField('languagePreference', event.target.value as LanguagePreference)
                  }
                  className="h-12 rounded-xl"
                >
                  <option value="pt">Português</option>
                  <option value="en">English</option>
                  <option value="fr">Français</option>
                  <option value="es">Español</option>
                </Select>
              </Field>

              <Field label={copy.currency}>
                <Select
                  value={form.defaultCurrency}
                  onChange={(event) =>
                    updateField('defaultCurrency', event.target.value as CurrencyCode)
                  }
                  className="h-12 rounded-xl"
                >
                  <option value="BRL">BRL</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </Select>
              </Field>

              <Field label={copy.unit}>
                <Select
                  value={form.defaultUnit}
                  onChange={(event) =>
                    updateField('defaultUnit', event.target.value as UnitType)
                  }
                  className="h-12 rounded-xl"
                >
                  <option value="unidade">Unidade</option>
                  <option value="caixa">Caixa</option>
                  <option value="pacote">Pacote</option>
                  <option value="kg">Kg</option>
                  <option value="litro">Litro</option>
                </Select>
              </Field>
            </div>
          </Card>

          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={handleCancel}>
              {copy.cancel}
            </Button>

            <Button onClick={() => void handleSave()} disabled={saving}>
              {saving ? copy.saving : copy.save}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}