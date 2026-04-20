import * as React from 'react';
import { LoaderFunction, ActionFunction, redirect, json } from '@remix-run/node';
import { Form, useLoaderData, useActionData, useNavigation } from '@remix-run/react';
import { z } from 'zod';
import { getSessionTokenFromRequest } from '~/lib/auth/cookies';
import { getSessionByToken } from '~/lib/auth/session';
import { getUserById, updateAvatarUrl } from '~/lib/db/users';
import {
  validateAvatarFile,
  getPresignedUploadUrl,
  deleteOldAvatar,
  getAvatarUrl,
} from '~/lib/storage/s3';

/**
 * TASK-009: Avatar upload action with presigned URLs
 * Handles S3 upload, old avatar cleanup, and database updates
 */

const AvatarUploadSchema = z.object({
  mimeType: z.string().min(1, 'MIME type is required'),
  sizeInBytes: z.number().positive('File size must be greater than 0'),
  fileName: z.string().min(1, 'File name is required'),
});

type AvatarUploadInput = z.infer<typeof AvatarUploadSchema>;

export interface LoaderData {
  user: {
    id: string;
    email: string;
    name: string;
    avatar_url: string | null;
  };
}

export interface ActionData {
  error?: string;
  presignedUrl?: string;
  avatarUrl?: string;
  timestamp?: number;
}

export const meta = () => [
  { title: 'Profile — BlockEngine' },
  {
    name: 'description',
    content: 'Manage your BlockEngine profile',
  },
];

/**
 * Loader: Require authentication and return user profile
 */
export const loader: LoaderFunction = async ({ request }) => {
  // Check authentication
  const sessionToken = getSessionTokenFromRequest(request);
  if (!sessionToken) {
    return redirect('/auth/login');
  }

  const session = await getSessionByToken(sessionToken);
  if (!session) {
    return redirect('/auth/login');
  }

  // Get user profile
  const user = await getUserById(session.user_id);
  if (!user) {
    return redirect('/auth/login');
  }

  return json<LoaderData>({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar_url: user.avatar_url,
    },
  });
};

/**
 * Action: Handle avatar upload
 */
export const action: ActionFunction = async ({ request }) => {
  // Require authentication
  const sessionToken = getSessionTokenFromRequest(request);
  if (!sessionToken) {
    return json({ error: 'Not authenticated' }, { status: 401 });
  }

  const session = await getSessionByToken(sessionToken);
  if (!session) {
    return json({ error: 'Session invalid' }, { status: 401 });
  }

  if (request.method === 'POST') {
    try {
      const formData = await request.formData();
      const mimeType = formData.get('mimeType')?.toString() || '';
      const sizeInBytes = parseInt(formData.get('sizeInBytes')?.toString() || '0', 10);
      const fileName = formData.get('fileName')?.toString() || '';

      // Validate input
      const result = AvatarUploadSchema.safeParse({
        mimeType,
        sizeInBytes,
        fileName,
      });

      if (!result.success) {
        const firstError = result.error.errors[0];
        return json<ActionData>(
          { error: firstError.message },
          { status: 400 }
        );
      }

      // Validate file (size and type)
      const validation = validateAvatarFile(mimeType, sizeInBytes);
      if (!validation.valid) {
        return json<ActionData>(
          { error: validation.error },
          { status: 400 }
        );
      }

      // Get file extension
      const ext = fileName.split('.').pop()?.toLowerCase() || 'jpg';

      // Generate presigned URL
      const presignedUrl = await getPresignedUploadUrl(session.user_id, ext);

      // Return presigned URL and timestamp for client to use
      const timestamp = Date.now();
      return json<ActionData>(
        {
          presignedUrl,
          timestamp,
        },
        { status: 200 }
      );
    } catch (error) {
      console.error('Avatar presigned URL generation error:', error);
      const message = error instanceof Error ? error.message : 'Error generating upload URL';
      return json<ActionData>(
        { error: message },
        { status: 500 }
      );
    }
  }

  // PUT/PATCH: Handle completion of upload and database update
  if (request.method === 'PUT') {
    try {
      const data = await request.json();
      const { timestamp, fileExtension } = data;

      if (!timestamp || !fileExtension) {
        return json<ActionData>(
          { error: 'Missing upload metadata' },
          { status: 400 }
        );
      }

      // Get current user
      const user = await getUserById(session.user_id);
      if (!user) {
        return json({ error: 'User not found' }, { status: 404 });
      }

      // Delete old avatar if exists
      if (user.avatar_url) {
        await deleteOldAvatar(user.avatar_url);
      }

      // Construct new avatar URL
      const newAvatarUrl = getAvatarUrl(session.user_id, timestamp, fileExtension);

      // Update user profile
      const updatedUser = await updateAvatarUrl(session.user_id, newAvatarUrl);

      return json<ActionData>(
        { avatarUrl: updatedUser.avatar_url },
        { status: 200 }
      );
    } catch (error) {
      console.error('Avatar update error:', error);
      const message = error instanceof Error ? error.message : 'Error updating avatar';
      return json<ActionData>(
        { error: message },
        { status: 500 }
      );
    }
  }

  return json({ error: 'Method not allowed' }, { status: 405 });
};

/**
 * Profile Page Component
 */
function ProfilePage() {
  const { user } = useLoaderData<LoaderData>();
  const actionData = useActionData<ActionData>();
  const navigation = useNavigation();

  const isLoading = navigation.state === 'submitting';
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string>('');
  const [uploadProgress, setUploadProgress] = React.useState(0);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setPreviewUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    // Step 1: Get presigned URL from server
    const formData = new FormData();
    formData.append('mimeType', selectedFile.type);
    formData.append('sizeInBytes', selectedFile.size.toString());
    formData.append('fileName', selectedFile.name);

    const presignedResponse = await fetch('/user/profile', {
      method: 'POST',
      body: formData,
    });

    if (!presignedResponse.ok) {
      const error = await presignedResponse.json();
      console.error('Error getting presigned URL:', error);
      return;
    }

    const { presignedUrl, timestamp } = await presignedResponse.json();

    // Step 2: Upload file directly to S3
    const s3Response = await fetch(presignedUrl, {
      method: 'PUT',
      body: selectedFile,
      headers: {
        'Content-Type': selectedFile.type,
      },
    });

    if (!s3Response.ok) {
      console.error('Error uploading to S3');
      return;
    }

    // Step 3: Notify server of successful upload
    const updateResponse = await fetch('/user/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        timestamp,
        fileExtension: selectedFile.name.split('.').pop()?.toLowerCase() || 'jpg',
      }),
    });

    if (updateResponse.ok) {
      const result = await updateResponse.json();
      setSelectedFile(null);
      setPreviewUrl('');
      // User profile will update via loader data refresh
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 p-6">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-50 mb-6">
          Profile
        </h1>

        {actionData?.error && (
          <div className="bg-red-50 dark:bg-red-900 text-red-700 dark:text-red-200 p-3 rounded-lg mb-6">
            {actionData.error}
          </div>
        )}

        {/* User Info */}
        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg mb-6">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Email</p>
          <p className="text-slate-900 dark:text-slate-50 mb-4">{user.email}</p>

          <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Name</p>
          <p className="text-slate-900 dark:text-slate-50">{user.name}</p>
        </div>

        {/* Avatar Upload */}
        <div className="mb-6">
          <h2 className="text-lg font-medium text-slate-900 dark:text-slate-50 mb-4">
            Profile Picture
          </h2>

          {/* Current Avatar */}
          {user.avatar_url && (
            <img
              src={user.avatar_url}
              alt="Profile"
              className="w-24 h-24 rounded-full object-cover mb-4"
            />
          )}

          {/* File Input */}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileSelect}
            disabled={isLoading}
            className="block w-full mb-4"
          />

          {/* Preview */}
          {previewUrl && (
            <img
              src={previewUrl}
              alt="Preview"
              className="w-24 h-24 rounded-full object-cover mb-4"
            />
          )}

          {/* Upload Button */}
          <button
            type="button"
            onClick={handleUpload}
            disabled={!selectedFile || isLoading}
            className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Uploading...' : 'Upload Avatar'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
