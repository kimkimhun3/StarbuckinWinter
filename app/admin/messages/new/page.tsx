'use client'

import { useAuth } from '@/lib/auth-context'
import { apiClient } from '@/lib/api-client'
import { useRouter } from 'next/navigation'
import GalleryEntryForm, {
  GalleryEntryFormValues,
} from '@/components/admin/GalleryEntryForm'

export default function NewRandomMessagePage() {
  const { token } = useAuth()
  const router = useRouter()

  const handleSubmit = async (values: GalleryEntryFormValues) => {
    if (token) {
      apiClient.setToken(token)
    }
    await apiClient.createRandomMessage(values)
    router.push('/admin/messages')
  }

  return (
    <GalleryEntryForm
      heading="New Message"
      subheading="Add a place with a photo, a short description, gallery images and an optional memo"
      cancelHref="/admin/messages"
      submitLabel="Create"
      titleLabel="Place / Title"
      titlePlaceholder="e.g., Mt. Takao summit"
      memoLabel="Memo (the message — optional)"
      memoPlaceholder="What the hiker wrote in the notebook. Leave empty if none yet."
      initialValues={{
        title: '',
        description: '',
        coverImage: '',
        memo: '',
        images: [],
        published: true,
      }}
      onSubmit={handleSubmit}
    />
  )
}
