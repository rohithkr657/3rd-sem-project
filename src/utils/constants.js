export const APP_NAME = 'FIELDLOG';
export const APP_TAGLINE = 'Your Sport Talent Deserves an Opportunity.';

export const ROLES = {
  ATHLETE: 'athlete',
  COACH: 'coach',
  SCOUT: 'scout',
  ADMIN: 'admin',
};

export const AGE_GROUPS = ['U-14', 'U-17', 'U-19', 'U-21', 'U-23', 'Senior', 'Masters'];

export const SKILL_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'elite', label: 'Elite' },
];

export const ACHIEVEMENT_LEVELS = [
  'School/College',
  'Local',
  'District',
  'State',
  'National',
  'International',
];

export const INQUIRY_CATEGORIES = [
  { value: 'general', label: 'General Inquiry' },
  { value: 'contact', label: 'Contact Support' },
  { value: 'athlete_support', label: 'Athlete Profile Help' },
  { value: 'verification', label: 'Verification Process' },
  { value: 'coach_scout', label: 'Coach / Scout Access' },
  { value: 'partnership', label: 'Community Partnership' },
];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim',
  'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal', 'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Puducherry', 'Chandigarh',
];

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
