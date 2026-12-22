import { supabase } from '../lib/supabase';
import {
  ALLOWED_IMAGE_TYPES,
  ALLOWED_VIDEO_TYPES,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
} from '../utils/constants';
import { sanitizeFileName } from '../utils/validators';

export function getPublicAvatarUrl(avatarPath) {
  if (!avatarPath) return null;
  const { data } = supabase.storage.from('profile-images').getPublicUrl(avatarPath);
  return data?.publicUrl || null;
}

export async function getSignedMediaUrl(bucketName, storagePath, expiresIn = 3600, options = {}) {
  if (!storagePath) return { url: null, error: 'Missing storage path' };
  const bucket = bucketName || 'athlete-media';
  if (bucket === 'profile-images') {
    const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
    return { url: data?.publicUrl || null, error: data?.publicUrl ? null : 'Could not build public URL' };
  }
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(storagePath, expiresIn, options);
  if (error) {
    console.error('[FIELDLOG] Signed URL error:', error);
    return { url: null, error: error.message || 'Could not generate signed URL' };
  }
  return { url: data?.signedUrl || null, error: null };
}

export async function downloadMediaFile(bucketName, storagePath, fileName) {
  const { url, error } = await getSignedMediaUrl(bucketName, storagePath, 300, {
    download: fileName || storagePath.split('/').pop() || 'fieldlog-media',
  });
  if (error || !url) {
    throw new Error(error || 'Download link unavailable');
  }
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName || storagePath.split('/').pop() || 'fieldlog-media';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function uploadProfileAvatar(userId, file) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Only JPG, PNG, and WebP images are allowed for profile photos.');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Profile photo must be 5 MB or smaller.');
  }

  const filePath = `${userId}/avatar-${Date.now()}-${sanitizeFileName(file.name)}`;
  const { error: uploadErr } = await supabase.storage
    .from('profile-images')
    .upload(filePath, file, { contentType: file.type, upsert: true });
  if (uploadErr) throw uploadErr;

  const { data, error: dbErr } = await supabase
    .from('profiles')
    .update({ avatar_path: filePath })
    .eq('id', userId)
    .select()
    .single();
  if (dbErr) throw dbErr;
  return data;
}

export async function uploadAthleteMedia({ userId, athleteId, file, mediaType, caption, isPublic = true }) {
  if (mediaType === 'image') {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error('Allowed image formats: JPG, PNG, WebP.');
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error('Images must be 5 MB or smaller.');
    }
  } else {
    if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
      throw new Error('Allowed video formats: MP4, WebM, MOV.');
    }
    if (file.size > MAX_VIDEO_BYTES) {
      throw new Error('Videos must be 50 MB or smaller.');
    }
  }

  const filePath = `${userId}/${mediaType}-${Date.now()}-${sanitizeFileName(file.name)}`;
  const { error: uploadErr } = await supabase.storage
    .from('athlete-media')
    .upload(filePath, file, { contentType: file.type, upsert: false });
  if (uploadErr) throw uploadErr;

  const { data, error: dbErr } = await supabase
    .from('media')
    .insert({
      athlete_id: athleteId,
      media_type: mediaType,
      bucket_name: 'athlete-media',
      storage_path: filePath,
      caption: caption?.trim() || null,
      mime_type: file.type,
      file_size_bytes: file.size,
      is_public: Boolean(isPublic),
      moderation_status: 'approved',
    })
    .select()
    .single();

  if (dbErr) {
    await supabase.storage.from('athlete-media').remove([filePath]);
    throw dbErr;
  }
  return data;
}

export async function updateMediaCaption(mediaId, caption) {
  const { data, error } = await supabase
    .from('media')
    .update({ caption: caption?.trim() || null })
    .eq('id', mediaId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function toggleMediaVisibility(mediaId, isPublic) {
  const { data, error } = await supabase
    .from('media')
    .update({ is_public: Boolean(isPublic) })
    .eq('id', mediaId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteAthleteMedia(mediaRow) {
  const { error: dbErr } = await supabase.from('media').delete().eq('id', mediaRow.id);
  if (dbErr) throw dbErr;
  await supabase.storage.from(mediaRow.bucket_name || 'athlete-media').remove([mediaRow.storage_path]);
}
