interface Props {
  visual: boolean
  sound: boolean
  system: boolean
  onChange: (key: 'visual' | 'sound' | 'system', value: boolean) => void
}

export default function NotificationSettings({
  visual,
  sound,
  system,
  onChange
}: Props): React.ReactElement {
  const options = [
    { key: 'visual' as const, label: 'Visual highlights', value: visual },
    { key: 'sound' as const, label: 'Sound alerts', value: sound },
    { key: 'system' as const, label: 'System notifications', value: system }
  ]

  return (
    <div className="flex flex-col gap-3">
      <h4 className="text-sm font-medium text-zinc-300">Notifications</h4>
      {options.map((opt) => (
        <label key={opt.key} className="flex items-center gap-2 text-sm text-zinc-400">
          <input
            type="checkbox"
            checked={opt.value}
            onChange={(e) => onChange(opt.key, e.target.checked)}
            className="rounded border-zinc-600 bg-zinc-800"
          />
          {opt.label}
        </label>
      ))}
    </div>
  )
}
