export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function isValidUrl(url) {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeFileName(fileName) {
  return String(fileName || 'file')
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

export function calculateProfileCompletion(profile, athleteProfile, sports, achievements, media) {
  const checks = [
    Boolean(profile?.full_name),
    Boolean(profile?.city && profile?.state),
    Boolean(athleteProfile?.bio && athleteProfile.bio.trim().length >= 20),
    Boolean(athleteProfile?.age_group),
    Boolean(athleteProfile?.experience_years !== null && athleteProfile?.experience_years !== undefined),
    Boolean(profile?.avatar_path),
    Array.isArray(sports) && sports.length > 0,
    Array.isArray(achievements) && achievements.length > 0,
    Array.isArray(media) && media.length > 0,
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
}
