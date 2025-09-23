import { NotificationProvider, NotificationSystem } from '@/components/NotificationProvider'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <NotificationProvider>
      {children}
      <NotificationSystem />
    </NotificationProvider>
  )
}