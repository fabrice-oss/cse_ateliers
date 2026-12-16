'use client';
export function TrainerAccess({ remembered, keyValue, remember, busy, onKey, onRemember, onForget }: {
  remembered: boolean; keyValue: string; remember: boolean; busy: boolean;
  onKey: (value: string) => void; onRemember: (value: boolean) => void; onForget: () => void;
}) {
  if (remembered) return <div className="quiz-notice"><p>Accès formateur mémorisé sur cet appareil.</p><button className="button" type="button" disabled={busy} onClick={onForget}>Oublier cet appareil</button></div>;
  return <><label className="quiz-field">Clé formateur<input type="password" autoComplete="current-password" value={keyValue} onChange={e => onKey(e.target.value)} required /></label><label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', margin: '1rem 0' }}><input type="checkbox" checked={remember} onChange={e => onRemember(e.target.checked)} style={{ width: '1.2rem', height: '1.2rem' }} />Mémoriser cet appareil pendant 90 jours</label><p className="quiz-small">Vous pourrez lancer les quatre quiz sans ressaisir la clé dans ce navigateur.</p></>;
}
