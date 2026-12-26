document.getElementById('leave').onclick = async () => {
  if (
    !confirm('Se déconnecter de Tatwin ? Vérifie que le film est enregistré.')
  )
    return;
  try {
    const r = await fetch('/api/portail', {
      method: 'POST',
      headers: { 'X-Tatwin': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ op: 'logout' }),
    });
    if (r.ok) {
      location.replace('/');
      return;
    }
  } catch {}
  alert('Impossible de se déconnecter.');
};
